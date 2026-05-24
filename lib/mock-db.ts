import { promises as fs } from 'fs';
import path from 'path';

type Service = { id: string; name: string; duration: number; department: string };
type Doctor = { id: string; name: string; specialty: string };
type AppointmentStatus = 'pending' | 'checked_in' | 'in_service' | 'completed' | 'skipped' | 'cancelled';
type AppointmentType = 'appointment' | 'walkin';

type User = {
  id: string;
  email: string;
  password: string;
  name: string;
  phone?: string;
  createdAt: string;
};

type Appointment = {
  id: string;
  appointmentId: string;
  queueNumber: string;
  patientName: string;
  userId?: string;
  email?: string;
  phone?: string;
  serviceId: string;
  doctorId?: string;
  serviceName: string;
  doctorName?: string;
  scheduledAt?: string;
  type: AppointmentType;
  status: AppointmentStatus;
  createdAt: string;
};

type Settings = {
  slotCapacity: number;
  slotInterval: number;
  clinicOpenHour: number;
  clinicCloseHour: number;
  averageMinutes: number;
};

type ClinicState = {
  services: Service[];
  doctors: Doctor[];
  appointments: Appointment[];
  users: User[];
  settings: Settings;
  queueCounter: number;
  appointmentCounter: number;
};

const stateFile = path.join(process.cwd(), 'data', 'clinic-state.json');

async function loadState(): Promise<ClinicState> {
  const raw = await fs.readFile(stateFile, 'utf-8');
  return JSON.parse(raw) as ClinicState;
}

async function saveState(state: ClinicState) {
  await fs.writeFile(stateFile, JSON.stringify(state, null, 2), 'utf-8');
}

function formatQueueNumber(counter: number) {
  return `A${100 + counter}`;
}

function formatAppointmentId(counter: number) {
  return `CF-${String(counter).padStart(4, '0')}`;
}

function getSortedQueue(appointments: Appointment[]) {
  const now = new Date();

  const appointmentsQueue = appointments.filter((item) => item.type === 'appointment' && ['pending', 'checked_in', 'in_service'].includes(item.status));
  const walkinsQueue = appointments.filter((item) => item.type === 'walkin' && ['pending', 'checked_in', 'in_service'].includes(item.status));

  const orderedAppointments = appointmentsQueue.sort((a, b) => {
    if (!a.scheduledAt || !b.scheduledAt) return 0;
    const aDate = new Date(a.scheduledAt).getTime();
    const bDate = new Date(b.scheduledAt).getTime();
    const aLate = aDate < now.getTime() - 600000; // 10 minutes late
    const bLate = bDate < now.getTime() - 600000;
    if (aLate !== bLate) return aLate ? 1 : -1;
    return aDate - bDate;
  });

  const orderedWalkins = walkinsQueue.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return [...orderedAppointments, ...orderedWalkins];
}

export async function getOptions() {
  const state = await loadState();
  return { services: state.services, doctors: state.doctors };
}

export async function getSlots() {
  const state = await loadState();
  const slots: { label: string; value: string }[] = [];
  const now = new Date();
  const days = [...Array(7).keys()].map((offset) => {
    const date = new Date(now);
    date.setDate(date.getDate() + offset);
    date.setHours(0, 0, 0, 0);
    return date;
  });

  for (const day of days) {
    for (let hour = state.settings.clinicOpenHour; hour < state.settings.clinicCloseHour; hour += 1) {
      for (let minute = 0; minute < 60; minute += state.settings.slotInterval) {
        const slotTime = new Date(day);
        slotTime.setHours(hour, minute, 0, 0);
        const value = slotTime.toISOString();
        const label = `${slotTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${slotTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
        const booked = state.appointments.filter((item) => item.scheduledAt === value && item.type === 'appointment' && item.status !== 'cancelled').length;
        if (booked < state.settings.slotCapacity) {
          slots.push({ label, value });
        }
      }
    }
  }

  return slots.slice(0, 60);
}

export async function bookAppointment(payload: {
  patientName: string;
  email: string;
  phone: string;
  serviceId: string;
  doctorId: string;
  date: string;
  slot: string;
}) {
  const state = await loadState();
  const service = state.services.find((item) => item.id === payload.serviceId);
  const doctor = state.doctors.find((item) => item.id === payload.doctorId);

  if (!service || !doctor) {
    throw new Error('Invalid doctor or service selection.');
  }

  const existing = state.appointments.find((item) => item.email === payload.email && item.scheduledAt === payload.slot && item.status !== 'cancelled');
  if (existing) {
    throw new Error('A booking already exists for this patient at the selected time.');
  }

  const appointment: Appointment = {
    id: String(Date.now()),
    appointmentId: formatAppointmentId(state.appointmentCounter),
    queueNumber: formatQueueNumber(state.queueCounter),
    patientName: payload.patientName,
    email: payload.email,
    phone: payload.phone,
    serviceId: payload.serviceId,
    doctorId: payload.doctorId,
    serviceName: service.name,
    doctorName: doctor.name,
    scheduledAt: payload.slot,
    type: 'appointment',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  state.appointments.push(appointment);
  state.queueCounter += 1;
  state.appointmentCounter += 1;
  await saveState(state);

  return {
    appointmentId: appointment.appointmentId,
    queueNumber: appointment.queueNumber,
    serviceName: appointment.serviceName,
    slotLabel: new Date(payload.slot).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
    qrCode: appointment.appointmentId
  };
}

export async function registerWalkin(payload: { patientName: string; serviceId: string }) {
  const state = await loadState();
  const service = state.services.find((item) => item.id === payload.serviceId);
  if (!service) {
    throw new Error('Invalid service selection.');
  }

  const appointment: Appointment = {
    id: String(Date.now()),
    appointmentId: formatAppointmentId(state.appointmentCounter),
    queueNumber: formatQueueNumber(state.queueCounter),
    patientName: payload.patientName,
    serviceId: payload.serviceId,
    serviceName: service.name,
    type: 'walkin',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  state.appointments.push(appointment);
  state.queueCounter += 1;
  state.appointmentCounter += 1;
  await saveState(state);

  const queue = getSortedQueue(state.appointments);
  const aheadCount = queue.findIndex((item) => item.id === appointment.id);
  const estimateMinutes = aheadCount * state.settings.averageMinutes;

  return {
    queueNumber: appointment.queueNumber,
    aheadCount,
    estimateMinutes
  };
}

export async function getQueueStatus() {
  const state = await loadState();
  const queue = getSortedQueue(state.appointments);
  const filtered = queue.filter((item) => item.status !== 'completed' && item.status !== 'skipped' && item.status !== 'cancelled');
  const nextServing = filtered[0]?.queueNumber ?? 'Waiting';
  const totalWaiting = filtered.length;
  return {
    totalWaiting,
    nextServing,
    estimateMinutes: totalWaiting * state.settings.averageMinutes,
    queue: filtered.map((item) => ({ id: item.id, queueNumber: item.queueNumber, patientName: item.patientName, status: item.status, type: item.type, serviceName: item.serviceName, scheduledAt: item.scheduledAt }))
  };
}

export async function performQueueAction(payload: { action: string; id?: string }) {
  const state = await loadState();
  const queue = getSortedQueue(state.appointments);
  const inService = state.appointments.find((item) => item.status === 'in_service');

  if (payload.action === 'next') {
    if (inService) {
      inService.status = 'completed';
    }
    const nextPatient = queue.find((item) => item.status === 'pending' || item.status === 'checked_in');
    if (nextPatient) {
      const appointment = state.appointments.find((item) => item.id === nextPatient.id);
      if (appointment) appointment.status = 'in_service';
    }
  }

  if (payload.action === 'skip') {
    const nextPatient = queue.find((item) => item.status === 'pending' || item.status === 'checked_in');
    if (nextPatient) {
      const appointment = state.appointments.find((item) => item.id === nextPatient.id);
      if (appointment) appointment.status = 'skipped';
    }
  }

  if (payload.action === 'complete' && inService) {
    inService.status = 'completed';
  }

  if (payload.action === 'cancel' && payload.id) {
    const appointment = state.appointments.find((item) => item.id === payload.id);
    if (appointment) appointment.status = 'cancelled';
  }

  await saveState(state);
  return getQueueStatus();
}

export async function getAdminData() {
  const state = await loadState();
  const appointments = [...state.appointments]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((item) => ({
      id: item.id,
      patientName: item.patientName,
      serviceName: item.serviceName,
      doctorName: item.doctorName ?? 'TBD',
      queueNumber: item.queueNumber,
      type: item.type,
      status: item.status,
      scheduledAt: item.scheduledAt,
      createdAt: item.createdAt
    }));

  const totalPatients = state.appointments.filter((item) => item.status !== 'cancelled').length;
  const completedPatients = state.appointments.filter((item) => item.status === 'completed').length;
  const waitSum = state.appointments.filter((item) => item.status !== 'cancelled').length * state.settings.averageMinutes;
  const appointmentCount = state.appointments.filter((item) => item.type === 'appointment').length;
  const appointmentShare = totalPatients ? Math.round((appointmentCount / totalPatients) * 100) : 0;

  return {
    appointments,
    analytics: {
      totalPatients,
      averageWait: totalPatients ? Math.round(waitSum / totalPatients) : state.settings.averageMinutes,
      busiestHour: '10AM',
      appointmentShare
    }
  };
}

export async function checkinPatient(code: string) {
  const state = await loadState();
  const appointment = state.appointments.find((item) => item.appointmentId === code);
  if (!appointment) {
    throw new Error('Invalid QR code.');
  }
  appointment.status = 'checked_in';
  await saveState(state);
  return appointment;
}

export async function registerUser(payload: { email: string; password: string; name: string; phone?: string }) {
  const state = await loadState();
  const existing = state.users.find((item) => item.email === payload.email);
  if (existing) {
    throw new Error('Email already registered.');
  }

  const user: User = {
    id: String(Date.now()),
    email: payload.email,
    password: payload.password,
    name: payload.name,
    phone: payload.phone,
    createdAt: new Date().toISOString()
  };

  state.users.push(user);
  await saveState(state);

  return { id: user.id, email: user.email, name: user.name, phone: user.phone };
}

export async function loginUser(payload: { email: string; password: string }) {
  const state = await loadState();
  const user = state.users.find((item) => item.email === payload.email && item.password === payload.password);
  if (!user) {
    throw new Error('Invalid email or password.');
  }

  return { id: user.id, email: user.email, name: user.name, phone: user.phone };
}

export async function getUserAppointments(userId: string) {
  const state = await loadState();
  const appointments = state.appointments
    .filter((item) => item.userId === userId && item.status !== 'cancelled')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((item) => ({
      id: item.id,
      appointmentId: item.appointmentId,
      queueNumber: item.queueNumber,
      patientName: item.patientName,
      serviceName: item.serviceName,
      doctorName: item.doctorName,
      type: item.type,
      status: item.status,
      scheduledAt: item.scheduledAt,
      createdAt: item.createdAt
    }));

  return appointments;
}

export async function bookAppointmentForUser(userId: string, payload: { name: string; serviceId: string; doctorId: string; slot: string }) {
  const state = await loadState();
  const service = state.services.find((item) => item.id === payload.serviceId);
  const doctor = state.doctors.find((item) => item.id === payload.doctorId);

  if (!service || !doctor) {
    throw new Error('Invalid doctor or service selection.');
  }

  const appointment: Appointment = {
    id: String(Date.now()),
    appointmentId: formatAppointmentId(state.appointmentCounter),
    queueNumber: formatQueueNumber(state.queueCounter),
    patientName: payload.name,
    userId,
    serviceId: payload.serviceId,
    doctorId: payload.doctorId,
    serviceName: service.name,
    doctorName: doctor.name,
    scheduledAt: payload.slot,
    type: 'appointment',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  state.appointments.push(appointment);
  state.queueCounter += 1;
  state.appointmentCounter += 1;
  await saveState(state);

  return {
    appointmentId: appointment.appointmentId,
    queueNumber: appointment.queueNumber,
    serviceName: appointment.serviceName,
    slotLabel: new Date(payload.slot).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
    qrCode: appointment.appointmentId
  };
}

export async function registerWalkinForUser(userId: string, payload: { name: string; serviceId: string }) {
  const state = await loadState();
  const service = state.services.find((item) => item.id === payload.serviceId);
  if (!service) {
    throw new Error('Invalid service selection.');
  }

  const appointment: Appointment = {
    id: String(Date.now()),
    appointmentId: formatAppointmentId(state.appointmentCounter),
    queueNumber: formatQueueNumber(state.queueCounter),
    patientName: payload.name,
    userId,
    serviceId: payload.serviceId,
    serviceName: service.name,
    type: 'walkin',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  state.appointments.push(appointment);
  state.queueCounter += 1;
  state.appointmentCounter += 1;
  await saveState(state);

  const queue = getSortedQueue(state.appointments);
  const aheadCount = queue.findIndex((item) => item.id === appointment.id);
  const estimateMinutes = aheadCount * state.settings.averageMinutes;

  return {
    queueNumber: appointment.queueNumber,
    aheadCount,
    estimateMinutes
  };
}
