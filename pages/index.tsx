import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock3, LogIn, ShieldCheck } from 'lucide-react';

const featureList = [
  { title: 'Reduced waiting time', description: 'Smart queue estimation and booking flow keep clinics efficient.' },
  { title: 'Live queue tracking', description: 'Patients and staff see real-time queue status and ETA.' },
  { title: 'QR check-in', description: 'Secure arrivals with QR-based patient verification.' },
  { title: 'Automated scheduling', description: 'Appointment slots and walk-ins are managed automatically.' }
];

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-12 md:px-8 lg:px-0">
      <div className="container">
        <header className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-700 shadow-soft">
              <ShieldCheck size={18} /> ClinicFlow SaaS demo
            </span>
            <h1 className="mt-8 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Clinic queue automation designed for modern clinics.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Streamline walk-in flow, prioritize booked patients, and make every clinic visit feel faster and more predictable.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link href="/clinic" className="inline-flex items-center justify-center gap-2 rounded-3xl bg-brand-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700">
                Join Queue
                <ArrowRight size={16} />
              </Link>
              <Link href="/clinic" className="inline-flex items-center justify-center gap-2 rounded-3xl border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-900 transition hover:border-slate-300">
                Book Appointment
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-3xl border border-slate-200 bg-slate-50 px-6 py-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
                <LogIn size={16} /> Login
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-8 shadow-soft sm:p-12">
            <div className="space-y-6">
              <div className="rounded-[1.8rem] bg-brand-50 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-brand-700">Daily clinic pulse</p>
                <p className="mt-4 text-3xl font-semibold text-slate-950">75% faster check-in</p>
                <p className="mt-2 text-sm text-slate-600">Appointment priority, QR verification, and smart queue assignment.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-950 p-5 text-white">
                  <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Active queue</p>
                  <p className="mt-4 text-3xl font-semibold">A102</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Next appointment</p>
                  <p className="mt-4 text-3xl font-semibold">Dr. Mira, 10:30 AM</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="mt-24 grid gap-8 lg:grid-cols-2">
          {featureList.map((feature) => (
            <article key={feature.title} className="rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-soft">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <CheckCircle2 size={24} />
              </div>
              <h2 className="mt-6 text-xl font-semibold text-slate-950">{feature.title}</h2>
              <p className="mt-3 text-slate-600">{feature.description}</p>
            </article>
          ))}
        </section>

        <section className="mt-24 rounded-[2rem] bg-gradient-to-r from-brand-600 via-sky-500 to-violet-600 px-8 py-14 text-white shadow-soft">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-brand-100">ClinicFlow benefits</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight">A polished workflow for patients and staff.</h2>
              <p className="mt-5 max-w-xl text-lg text-brand-100/90">Live queue updates, appointment prioritization, and a modern admin experience keep clinics moving without manual follow-up.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/10 p-6 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.3em] text-brand-100">24/7 demo-ready</p>
                <p className="mt-3 text-xl font-semibold">Instant queue registration</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-6 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.3em] text-brand-100">Priority logic</p>
                <p className="mt-3 text-xl font-semibold">Appointments receive smart scheduling advantage</p>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-24 border-t border-slate-200 pt-8 text-center text-sm text-slate-500">
          ClinicFlow demo by AI-Agent-Hackathon, built for demo-ready clinic workflow automation.
        </footer>
      </div>
    </main>
  );
}
