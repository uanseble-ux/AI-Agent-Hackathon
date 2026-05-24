'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { ArrowRight, CalendarDays, Clock3, ListChecks, LogOut, QrCode, User, UserPlus, MessageCircle } from 'lucide-react';

type Service = { id: string; name: string; duration: number; department: string };
type Doctor = { id: string; name: string; specialty: string };

type SlotOption = { label: string; value: string };

type UserData = {
  id: string;
  email: string;
  name: string;
  phone?: string;
};

type BookingPayload = {
  patientName: string;
  email: string;
  phone: string;
  serviceId: string;
  doctorId: string;
  date: string;
  slot: string;
  userId?: string;
};

type WalkinPayload = {
  patientName: string;
  serviceId: string;
  userId?: string;
};

export default function ClinicPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [status, setStatus] = useState({ totalWaiting: 0, nextServing: '-', estimateMinutes: 0 });
  const [booking, setBooking] = useState<BookingPayload>({ patientName: '', email: '', phone: '', serviceId: '', doctorId: '', date: '', slot: '' });
  const [walkin, setWalkin] = useState<WalkinPayload>({ patientName: '', serviceId: '' });
  const [message, setMessage] = useState('');
  const [walkinMessage, setWalkinMessage] = useState('');
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [walkinResult, setWalkinResult] = useState<any>(null);
  const [checkinCode, setCheckinCode] = useState('');
  const [checkinMessage, setCheckinMessage] = useState('');
  const [user, setUser] = useState<UserData | null>(null);

  const serviceOptions = useMemo(
    () => services.map((service) => ({ label: `${service.department} • ${service.name}`, value: service.id })),
    [services]
  );

  const doctorOptions = useMemo(
    () => doctors.map((doctor) => ({ label: `${doctor.name} (${doctor.specialty})`, value: doctor.id })),
    [doctors]
  );

  const filteredSlots = useMemo(() => {
    if (!booking.date) return slots;
    return slots.filter((slot) => {
      const slotDate = new Date(slot.value);
      return slotDate.toLocaleDateString('en-CA') === booking.date;
    });
  }, [booking.date, slots]);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData) as UserData;
      setUser(parsedUser);
      setBooking((prev) => ({
        ...prev,
        patientName: parsedUser.name,
        email: parsedUser.email || '',
        phone: parsedUser.phone || ''
      }));
      setWalkin((prev) => ({
        ...prev,
        patientName: parsedUser.name
      }));
    }

    fetch('/api/options')
      .then((res) => res.json())
      .then((data) => {
        setServices(data.services);
        setDoctors(data.doctors);
      });
    refreshData();
    const interval = window.setInterval(refreshData, 15000);
    return () => window.clearInterval(interval);
  }, []);

  async function refreshData() {
    const [slotRes, statusRes] = await Promise.all([fetch('/api/slots'), fetch('/api/queue')]);
    const slotData = await slotRes.json();
    const statusData = await statusRes.json();

    setSlots(slotData.slots.map((slot: any) => ({ label: slot.label, value: slot.value })));
    setStatus({ totalWaiting: statusData.totalWaiting, nextServing: statusData.nextServing, estimateMinutes: statusData.estimateMinutes });
  }

  async function handleBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('Booking appointment...');
    setBookingResult(null);
    setWalkinMessage('');
    try {
      const response = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...booking, userId: user?.id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to book appointment.');
      setBookingResult(data);
      setMessage('Appointment booked successfully.');
      setBooking({
        ...booking,
        patientName: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        serviceId: '',
        doctorId: '',
        date: '',
        slot: ''
      });
      refreshData();
    } catch (error: any) {
      setMessage(error.message);
    }
  }

  async function handleWalkin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWalkinMessage('Registering walk-in...');
    setWalkinResult(null);
    setMessage('');
    try {
      const response = await fetch('/api/walkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...walkin, userId: user?.id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to register walk-in.');
      setWalkinResult(data);
      setWalkinMessage('Walk-in added to the queue.');
      setWalkin({ patientName: '', serviceId: '' });
      refreshData();
    } catch (error: any) {
      setWalkinMessage(error.message);
    }
  }

  async function handleCheckin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckinMessage('Checking in patient...');
    try {
      const response = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: checkinCode })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to process check-in.');
      setCheckinMessage(`Checked in ${data.patientName} successfully.`);
      setCheckinCode('');
      refreshData();
    } catch (error: any) {
      setCheckinMessage(error.message);
    }
  }

  return (
    <main className="min-h-screen px-6 py-8 md:px-8 lg:px-0">
      {user && (
        <div className="container mb-8 flex items-center justify-between rounded-3xl bg-brand-50 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">Logged in as {user.name}</p>
              <p className="text-xs text-slate-600">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-3xl border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              My tickets
            </Link>
            <Link href="/chatbot" aria-label="Chat with Assistant" className="inline-flex items-center">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 shadow-sm hover:bg-brand-50">
                <MessageCircle size={18} />
              </div>
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('user');
                setUser(null);
              }}
              className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      )}
      <div className="container flex flex-col gap-12">
        <header className="rounded-[2rem] bg-white p-10 shadow-soft">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-brand-700">ClinicFlow queue center</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Smart queue and booking hub for clinics.</h1>
              <p className="mt-5 max-w-2xl text-lg text-slate-600">Book appointments, join walk-in queues, and follow the live flow with modern analytics and QR check-in.</p>
            </div>
            <div className="space-y-4 rounded-[1.5rem] bg-brand-50 p-6 text-slate-950">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Next served</p>
                  <p className="mt-2 text-2xl font-semibold">{status.nextServing}</p>
                </div>
                <div className="rounded-3xl bg-white px-4 py-3 text-right shadow-sm">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Waiting</p>
                  <p className="mt-2 text-2xl font-semibold">{status.totalWaiting}</p>
                </div>
              </div>
              <div className="rounded-3xl bg-white px-4 py-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Estimated wait</p>
                <p className="mt-2 text-3xl font-semibold">{status.estimateMinutes} min</p>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr]">
          <div className="space-y-8 rounded-[2rem] bg-white p-8 shadow-soft">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Appointment booking</p>
                <h2 className="text-2xl font-semibold text-slate-950">Reserve your visit with priority.</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-3xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
                <CalendarDays size={18} /> Secure scheduling
              </div>
            </div>
            <form className="grid gap-4" onSubmit={handleBook}>
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={booking.patientName} onChange={(event) => setBooking({ ...booking, patientName: event.target.value })} placeholder="Full name" required />
                <input type="email" value={booking.email} onChange={(event) => setBooking({ ...booking, email: event.target.value })} placeholder="Email address" required />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <input value={booking.phone} onChange={(event) => setBooking({ ...booking, phone: event.target.value })} placeholder="Phone number" required />
                <select value={booking.serviceId} onChange={(event) => setBooking({ ...booking, serviceId: event.target.value })} required>
                  <option value="">Select service</option>
                  {serviceOptions.map((service) => (<option key={service.value} value={service.value}>{service.label}</option>))}
                </select>
                <select value={booking.doctorId} onChange={(event) => setBooking({ ...booking, doctorId: event.target.value })} required>
                  <option value="">Choose doctor</option>
                  {doctorOptions.map((doctor) => (<option key={doctor.value} value={doctor.value}>{doctor.label}</option>))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="date"
                  value={booking.date}
                  onChange={(event) => setBooking({ ...booking, date: event.target.value, slot: '' })}
                  required
                />
                <select value={booking.slot} onChange={(event) => setBooking({ ...booking, slot: event.target.value })} required>
                  <option value="">Select time slot</option>
                  {booking.date && filteredSlots.length === 0 ? (
                    <option value="" disabled>No slots available for selected date</option>
                  ) : (
                    filteredSlots.map((slot) => (<option key={slot.value} value={slot.value}>{slot.label}</option>))
                  )}
                </select>
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-3xl bg-brand-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700">
                  Book now <ArrowRight size={16} />
                </button>
              </div>
            </form>
            {message && <div className="rounded-3xl bg-brand-50 p-5 text-brand-900">{message}</div>}
            {bookingResult && (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-slate-600">Appointment confirmed</p>
                <p className="mt-3 text-lg font-semibold">{bookingResult.appointmentId}</p>
                <p className="mt-2 text-slate-600">Show this QR code at check-in for priority access.</p>
                <div className="mt-6 inline-flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm">
                  <QRCode value={bookingResult.qrCode} size={136} />
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{bookingResult.serviceName}</p>
                    <p className="mt-1 text-sm text-slate-600">{bookingResult.slotLabel}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8 rounded-[2rem] bg-white p-8 shadow-soft">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Walk-in queue</p>
                <h2 className="text-2xl font-semibold text-slate-950">Join the queue instantly.</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-3xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                <UserPlus size={18} /> Fast service
              </div>
            </div>
            <form className="grid gap-4" onSubmit={handleWalkin}>
              <input value={walkin.patientName} onChange={(event) => setWalkin({ ...walkin, patientName: event.target.value })} placeholder="Your name" required />
              <select value={walkin.serviceId} onChange={(event) => setWalkin({ ...walkin, serviceId: event.target.value })} required>
                <option value="">Select department</option>
                {serviceOptions.map((service) => (<option key={service.value} value={service.value}>{service.label}</option>))}
              </select>
              <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-3xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white transition hover:bg-slate-800">
                Join walk-in queue <ArrowRight size={16} />
              </button>
            </form>
            {walkinMessage && <div className="rounded-3xl bg-slate-50 p-5 text-slate-700">{walkinMessage}</div>}
            {walkinResult && (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-slate-600">Queue number</p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">{walkinResult.queueNumber}</p>
                <p className="mt-2 text-slate-600">Estimated wait: <strong>{walkinResult.estimateMinutes} min</strong></p>
                <p className="mt-1 text-slate-600">Patients ahead: <strong>{walkinResult.aheadCount}</strong></p>
              </div>
            )}
            <div className="rounded-[1.75rem] bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.25em] text-brand-700">QR check-in demo</p>
              <p className="mt-3 text-sm text-slate-600">Enter an appointment ID to simulate a patient arriving at the desk.</p>
              <form className="mt-4 flex flex-col gap-3" onSubmit={handleCheckin}>
                <input value={checkinCode} onChange={(event) => setCheckinCode(event.target.value)} placeholder="Enter appointment code" required />
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-3xl bg-brand-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-brand-700">
                  Check in patient
                </button>
              </form>
              {checkinMessage && <div className="mt-4 rounded-3xl bg-brand-50 p-4 text-brand-900">{checkinMessage}</div>}
            </div>
            <div className="rounded-[1.75rem] bg-brand-50 p-6">
              <div className="flex items-center gap-3 text-brand-700">
                <Clock3 size={20} />
                <div>
                  <p className="text-sm uppercase tracking-[0.25em]">Live progress</p>
                  <p className="mt-1 text-sm text-slate-700">Check queue status and arrival estimates anytime.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-white p-8 shadow-soft">
            <div className="flex items-center gap-3 text-brand-700">
              <ListChecks size={24} />
              <h2 className="text-xl font-semibold text-slate-950">Smart workflow logic</h2>
            </div>
            <ul className="mt-6 space-y-4 text-slate-600">
              <li>• Appointment patients receive scheduled priority.</li>
              <li>• Walk-ins are assigned the next available queue number.</li>
              <li>• Late arrivals automatically move lower in the queue.</li>
              <li>• QR check-in verifies patient arrival immediately.</li>
            </ul>
          </div>

          <div className="rounded-[2rem] bg-white p-8 shadow-soft">
            <div className="flex items-center gap-3 text-brand-700">
              <QrCode size={24} />
              <h2 className="text-xl font-semibold text-slate-950">QR check-in</h2>
            </div>
            <p className="mt-6 text-slate-600">Patients receive a secure QR code after booking. Present it at the front desk for faster priority handling and auto-updated status.</p>
          </div>
        </section>
      </div>
      <Link href="/chatbot" aria-label="Chat with Assistant" className="fixed bottom-6 right-6 z-50">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 shadow-lg hover:scale-105 transition-transform">
          <MessageCircle size={20} />
        </div>
      </Link>
    </main>
  );
}
