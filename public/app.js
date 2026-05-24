const slotSelect = document.getElementById('slot');
const bookForm = document.getElementById('book-form');
const bookResult = document.getElementById('book-result');
const walkinForm = document.getElementById('walkin-form');
const walkinResult = document.getElementById('walkin-result');
const statusWalkins = document.getElementById('status-walkins');
const statusPrebooks = document.getElementById('status-prebooks');
const statusWait = document.getElementById('status-wait');

async function loadSlots() {
  const response = await fetch('/api/slots');
  const data = await response.json();
  slotSelect.innerHTML = '';

  const availableSlots = data.slots.filter((slot) => slot.available);
  if (availableSlots.length === 0) {
    slotSelect.innerHTML = '<option value="">No slots available</option>';
    return;
  }

  availableSlots.forEach((slot) => {
    const option = document.createElement('option');
    option.value = slot.slot;
    option.textContent = `${slot.date} ${slot.time} (${slot.capacity} spots left)`;
    slotSelect.appendChild(option);
  });
}

async function loadStatus() {
  const response = await fetch('/api/status');
  const data = await response.json();
  statusWalkins.textContent = data.currentWalkins;
  statusPrebooks.textContent = data.currentPrebooks;
  statusWait.textContent = data.estimatedWaitMinutes;
}

bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  bookResult.textContent = 'Booking appointment...';

  const formData = new FormData(bookForm);
  const payload = {
    name: formData.get('name'),
    slot: formData.get('slot'),
  };

  const response = await fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    bookResult.textContent = data.error || 'Unable to book appointment.';
    return;
  }

  bookResult.innerHTML = `Booked! Your appointment ID is <strong>${data.appointment.id}</strong>.`;
  if (data.qrDataUrl) {
    const img = document.createElement('img');
    img.src = data.qrDataUrl;
    img.alt = 'Booking QR Code';
    img.className = 'qr-code';
    bookResult.appendChild(img);
  }
  loadStatus();
  loadSlots();
});

walkinForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  walkinResult.textContent = 'Joining walk-in queue...';

  const formData = new FormData(walkinForm);
  const payload = { name: formData.get('name') };

  const response = await fetch('/api/walkin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    walkinResult.textContent = data.error || 'Unable to join the queue.';
    return;
  }

  walkinResult.innerHTML = `You are registered as walk-in #<strong>${data.appointment.id}</strong>.<br>Estimated wait: <strong>${data.estimateMinutes}</strong> minutes.<br>Customers ahead: <strong>${data.numbersAhead}</strong>.`;
  loadStatus();
});

window.addEventListener('load', () => {
  loadSlots();
  loadStatus();
  setInterval(loadStatus, 20000);
});
