const express = require('express');
const path = require('path');
const cors = require('cors');
const QRCode = require('qrcode');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const SLOT_INTERVAL_MINUTES = 30;
const DAILY_START_HOUR = 9;
const DAILY_END_HOUR = 17;
const SLOT_CAPACITY = 4;
const AVERAGE_SERVICE_MINUTES = 15;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function getNextDays(count) {
  const days = [];
  const now = new Date();
  for (let i = 0; i < count; i += 1) {
    const date = new Date(now);
    date.setDate(date.getDate() + i);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    days.push(`${yyyy}-${mm}-${dd}`);
  }
  return days;
}

function formatTime(date) {
  return date.toTimeString().slice(0, 5);
}

async function getAvailableSlots() {
  const slots = [];
  const days = getNextDays(7);
  for (const day of days) {
    for (let hour = DAILY_START_HOUR; hour < DAILY_END_HOUR; hour += 1) {
      for (let minute = 0; minute < 60; minute += SLOT_INTERVAL_MINUTES) {
        const slot = `${day} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        const count = await db.getSlotCount(slot);
        slots.push({
          slot,
          date: day,
          time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
          capacity: SLOT_CAPACITY - count,
          available: count < SLOT_CAPACITY,
        });
      }
    }
  }
  return slots;
}

app.get('/api/slots', async (req, res) => {
  try {
    const slots = await getAvailableSlots();
    res.json({ slots });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load slots.' });
  }
});

app.post('/api/book', async (req, res) => {
  const { name, slot } = req.body;
  if (!name || !slot) {
    return res.status(400).json({ error: 'Name and slot are required.' });
  }

  try {
    const count = await db.getSlotCount(slot);
    if (count >= SLOT_CAPACITY) {
      return res.status(400).json({ error: 'Selected slot is full. Please choose another time.' });
    }

    const appointment = await db.createAppointment({ name, type: 'prebook', scheduled_time: slot });
    const qrPayload = `appointment:${appointment.id}`;
    const qrDataUrl = await QRCode.toDataURL(qrPayload);

    return res.json({ appointment, qrDataUrl });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to create appointment.' });
  }
});

app.post('/api/walkin', async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required.' });
  }

  try {
    const queuePosition = await db.getWalkinPosition();
    const appointment = await db.createAppointment({ name, type: 'walkin' });
    const estimateMinutes = queuePosition * AVERAGE_SERVICE_MINUTES;
    const numbersAhead = queuePosition;

    return res.json({
      appointment,
      estimateMinutes,
      numbersAhead,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Unable to register walk-in.' });
  }
});

app.get('/api/status', async (req, res) => {
  try {
    const walkins = await db.getPendingWalkins();
    const prebooks = await db.getPendingPrebooks();
    const queueEstimate = walkins.length * AVERAGE_SERVICE_MINUTES;
    res.json({
      currentWalkins: walkins.length,
      currentPrebooks: prebooks.length,
      estimatedWaitMinutes: queueEstimate,
      nextWalkinInMinutes: AVERAGE_SERVICE_MINUTES,
    });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load status.' });
  }
});

app.get('/api/appointments', async (req, res) => {
  try {
    const appointments = await db.getAllAppointments();
    res.json({ appointments });
  } catch (error) {
    res.status(500).json({ error: 'Unable to list appointments.' });
  }
});

app.listen(PORT, () => {
  console.log(`Clinic queue app running on http://localhost:${PORT}`);
});
