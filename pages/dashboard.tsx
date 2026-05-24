'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import QRCode from 'react-qr-code';
import { Calendar, CheckCircle2, LogOut, Ticket, User } from 'lucide-react';

type Appointment = {
  id: string;
  appointmentId: string;
  queueNumber: string;
  patientName: string;
  serviceName: string;
  doctorName?: string;
  type: string;
  status: string;
  scheduledAt?: string;
  createdAt: string;
};

type UserData = {
  id: string;
  email: string;
  name: string;
  phone?: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData) as UserData;
    setUser(parsedUser);
    loadAppointments(parsedUser.id);
  }, [router]);

  async function loadAppointments(userId: string) {
    try {
      const response = await fetch(`/api/user-appointments?userId=${userId}`);
      const data = await response.json();
      if (response.ok) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error('Failed to load appointments:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('user');
    router.push('/');
  }

  const activeAppointments = appointments.filter(
    (item) => item.status === 'pending' || item.status === 'checked_in'
  );

  const completedAppointments = appointments.filter((item) => item.status === 'completed');

  if (!user) return null;

  return (
    <main className="min-h-screen px-6 py-12 md:px-8 lg:px-0">
      <div className="container space-y-10">
        <header className="rounded-[2rem] bg-white p-8 shadow-soft md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                <User size={28} />
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Patient dashboard</p>
                <h1 className="mt-2 text-2xl font-semibold text-slate-950 md:text-3xl">{user.name}</h1>
                <p className="mt-1 text-sm text-slate-600">{user.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>

        {loading ? (
          <div className="rounded-[2rem] bg-white p-10 shadow-soft text-center">
            <p className="text-slate-600">Loading your appointments...</p>
          </div>
        ) : (
          <>
            {activeAppointments.length > 0 && (
              <section className="rounded-[2rem] bg-white p-8 shadow-soft md:p-10">
                <div className="flex items-center gap-3 text-brand-700 mb-6">
                  <Ticket size={24} />
                  <h2 className="text-2xl font-semibold text-slate-950">Active tickets & bookings</h2>
                </div>
                <div className="grid gap-4 lg:grid-cols-2">
                  {activeAppointments.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[1.75rem] border border-brand-200 bg-brand-50 p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-sm uppercase tracking-[0.25em] text-brand-700 font-semibold">
                            {item.type === 'appointment' ? 'Appointment' : 'Walk-in queue'}
                          </p>
                          <p className="mt-3 text-3xl font-semibold text-slate-950">{item.queueNumber}</p>
                          <p className="mt-2 text-slate-700">{item.serviceName}</p>
                          {item.doctorName && <p className="mt-1 text-sm text-slate-600">Doctor: {item.doctorName}</p>}
                        </div>
                        <div className="rounded-3xl bg-white px-4 py-3 text-right shadow-sm">
                          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Status</p>
                          <p className="mt-2 text-sm font-semibold text-slate-950 capitalize">{item.status}</p>
                        </div>
                      </div>
                      {item.scheduledAt && (
                        <div className="mt-4 flex items-center gap-2 text-sm text-slate-700">
                          <Calendar size={16} />
                          {new Date(item.scheduledAt).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </div>
                      )}
                      {item.type === 'appointment' && (
                        <div className="mt-5 rounded-[1.5rem] bg-white p-4 shadow-sm">
                          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">QR check-in code</p>
                          <div className="mt-3 inline-flex items-center gap-4">
                            <QRCode value={item.appointmentId} size={90} />
                            <div>
                              <p className="text-sm font-semibold text-slate-950">{item.appointmentId}</p>
                              <p className="text-xs text-slate-500">Present this at the front desk.</p>
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="mt-4 pt-4 border-t border-brand-200">
                        <p className="text-xs text-slate-600">ID: {item.appointmentId}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {appointments.length === 0 && (
              <section className="rounded-[2rem] bg-white p-10 shadow-soft text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-4">
                  <Ticket size={32} />
                </div>
                <h2 className="text-xl font-semibold text-slate-950 mb-2">No appointments yet</h2>
                <p className="text-slate-600 mb-6">Start by booking an appointment or joining the walk-in queue.</p>
                <Link
                  href="/clinic"
                  className="inline-flex items-center gap-2 rounded-3xl bg-brand-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700"
                >
                  Go to clinic booking
                </Link>
              </section>
            )}

            {completedAppointments.length > 0 && (
              <section className="rounded-[2rem] bg-white p-8 shadow-soft md:p-10">
                <div className="flex items-center gap-3 text-slate-700 mb-6">
                  <CheckCircle2 size={24} />
                  <h2 className="text-2xl font-semibold text-slate-950">Completed visits</h2>
                </div>
                <div className="space-y-3">
                  {completedAppointments.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-slate-950">{item.serviceName}</p>
                        <p className="text-sm text-slate-600">
                          {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <div className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                        Completed
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <section className="rounded-[2rem] bg-brand-50 p-8 md:p-10">
          <h2 className="text-xl font-semibold text-slate-950 mb-4">Need to make changes?</h2>
          <Link
            href="/clinic"
            className="inline-flex items-center gap-2 rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Book another appointment or join queue
          </Link>
        </section>
      </div>
    </main>
  );
}
