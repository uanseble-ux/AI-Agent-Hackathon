'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Slash, SkipForward, TrendingUp, Users, Zap } from 'lucide-react';

type Appointment = {
  id: string;
  patientName: string;
  serviceName: string;
  doctorName: string;
  queueNumber: string;
  type: string;
  status: string;
  scheduledAt?: string;
  createdAt: string;
};

type Analytics = {
  totalPatients: number;
  averageWait: number;
  busiestHour: string;
  appointmentShare: number;
};

export default function AdminPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<Analytics>({ totalPatients: 0, averageWait: 0, busiestHour: '10AM', appointmentShare: 0 });
  const [activeTab, setActiveTab] = useState<'queue' | 'analytics'>('queue');
  const [message, setMessage] = useState('');

  useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    const response = await fetch('/api/admin');
    const data = await response.json();
    setAppointments(data.appointments);
    setStats(data.analytics);
  }

  const waitingPatients = useMemo(() => appointments.filter((item) => item.status === 'pending' || item.status === 'checked_in'), [appointments]);
  const nowServing = useMemo(() => appointments.find((item) => item.status === 'in_service'), [appointments]);
  const nextUp = useMemo(() => waitingPatients[0], [waitingPatients]);

  async function updateStatus(action: string, id?: string) {
    setMessage('Updating queue...');
    const response = await fetch(`/api/queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, id })
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || 'Action failed.');
      return;
    }
    setMessage('Queue updated.');
    refresh();
  }

  return (
    <main className="min-h-screen px-6 py-12 md:px-8 lg:px-0">
      <div className="container space-y-10">
        <header className="rounded-[2rem] bg-white p-10 shadow-soft">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-brand-700">ClinicFlow admin dashboard</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">Real-time clinic operations in one dashboard.</h1>
              <p className="mt-5 max-w-2xl text-lg text-slate-600">Manage appointments, walk-ins, queue flow, and analytics from a polished staff console.</p>
            </div>
            <div className="grid gap-3 rounded-[1.75rem] bg-brand-50 p-6 text-slate-950 sm:w-full">
              <div className="inline-flex items-center gap-3 text-brand-700">
                <Zap size={20} /> Live updates
              </div>
              <p className="text-sm text-slate-700">Call next patient, skip no-shows, and complete consultations with a single click.</p>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6 rounded-[2rem] bg-white p-8 shadow-soft">
            <div className="grid gap-4 sm:grid-cols-3">
              <article className="rounded-[1.75rem] border border-slate-200 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Today</p>
                <p className="mt-4 text-3xl font-semibold text-slate-950">{stats.totalPatients}</p>
                <p className="mt-2 text-slate-600">Patients served and waiting today.</p>
              </article>
              <article className="rounded-[1.75rem] border border-slate-200 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Average wait</p>
                <p className="mt-4 text-3xl font-semibold text-slate-950">{stats.averageWait} min</p>
                <p className="mt-2 text-slate-600">From queue creation to consultation.</p>
              </article>
              <article className="rounded-[1.75rem] border border-slate-200 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Appointment ratio</p>
                <p className="mt-4 text-3xl font-semibold text-slate-950">{stats.appointmentShare}%</p>
                <p className="mt-2 text-slate-600">Walk-ins vs appointment visits.</p>
              </article>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Now serving</p>
                  <p className="mt-3 text-3xl font-semibold text-slate-950">{nowServing ? nowServing.queueNumber : 'Waiting'}</p>
                </div>
                <div className="rounded-3xl bg-white px-5 py-4 text-slate-700 shadow-sm">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Next</p>
                  <p className="mt-2 text-xl font-semibold text-slate-950">{nextUp ? nextUp.queueNumber : '-'}</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <button onClick={() => updateStatus('next')} className="rounded-3xl bg-brand-600 px-5 py-4 text-white transition hover:bg-brand-700">Call next</button>
                <button onClick={() => updateStatus('skip')} className="rounded-3xl border border-slate-300 bg-white px-5 py-4 text-slate-950 transition hover:bg-slate-100">Skip patient</button>
                <button onClick={() => updateStatus('complete')} className="rounded-3xl bg-slate-950 px-5 py-4 text-white transition hover:bg-slate-800">Complete visit</button>
              </div>
            </div>
            {message && <div className="rounded-3xl bg-brand-50 p-4 text-brand-900">{message}</div>}
          </div>

          <div className="rounded-[2rem] bg-white p-8 shadow-soft">
            <div className="flex items-center gap-3 text-brand-700">
              <TrendingUp size={24} />
              <h2 className="text-xl font-semibold text-slate-950">Busiest hour</h2>
            </div>
            <div className="mt-6 space-y-4">
              {['9AM', '10AM', '11AM', '12PM', '1PM', '2PM'].map((hour) => {
                const value = hour === stats.busiestHour ? 100 : 40 + hour.length * 5;
                return (
                  <div key={hour} className="space-y-2">
                    <div className="flex items-center justify-between text-sm text-slate-600">
                      <span>{hour}</span>
                      <span>{hour === stats.busiestHour ? 'Peak' : `${Math.max(12, value)} pts`}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.min(100, value)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-10 rounded-[1.75rem] bg-slate-50 p-6">
              <div className="flex items-center gap-3 text-slate-700">
                <Users size={20} />
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Appointment vs Walk-in</p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">{stats.appointmentShare}% appointments</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-8 shadow-soft">
          <div className="flex items-center gap-3 text-brand-700">
            <CheckCircle2 size={24} />
            <h2 className="text-xl font-semibold text-slate-950">Patient queue</h2>
          </div>
          <div className="mt-8 overflow-hidden rounded-[2rem] border border-slate-200">
            <table className="w-full border-collapse text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Doctor</th>
                  <th className="px-6 py-4">Queue</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.slice(0, 8).map((item) => (
                  <tr key={item.id} className="border-t border-slate-200 last:border-b">
                    <td className="px-6 py-4 font-semibold text-slate-900">{item.patientName}</td>
                    <td className="px-6 py-4">{item.serviceName}</td>
                    <td className="px-6 py-4">{item.doctorName}</td>
                    <td className="px-6 py-4">{item.queueNumber}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${item.status === 'pending' ? 'bg-brand-50 text-brand-700' : item.status === 'checked_in' ? 'bg-slate-100 text-slate-700' : 'bg-slate-900 text-white'}`}>{item.status}</span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => updateStatus('cancel', item.id)} className="rounded-2xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200">Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
