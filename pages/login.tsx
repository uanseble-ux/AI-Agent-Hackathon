'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowRight, LogIn } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ email: '', password: '', name: '', phone: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Login failed.');

      localStorage.setItem('user', JSON.stringify(data));
      router.push('/dashboard');
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registration failed.');

      setMessage('Account created successfully! You can now log in.');
      setRegisterForm({ email: '', password: '', name: '', phone: '' });
      setTab('login');
      setLoginForm({ email: registerForm.email, password: registerForm.password });
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-12 md:px-8 lg:px-0">
      <div className="container flex flex-col gap-12">
        <header className="text-center">
          <p className="text-sm uppercase tracking-[0.25em] text-brand-700">ClinicFlow authentication</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">Patient account login</h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-slate-600">Access your bookings, view your ticket status, and manage your clinic visits.</p>
        </header>

        <div className="mx-auto max-w-md w-full rounded-[2rem] bg-white p-8 shadow-soft">
          <div className="flex gap-2 mb-8">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 rounded-3xl px-4 py-3 text-sm font-semibold transition ${
                tab === 'login'
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex-1 rounded-3xl px-4 py-3 text-sm font-semibold transition ${
                tab === 'register'
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Register
            </button>
          </div>

          {tab === 'login' && (
            <form className="space-y-4" onSubmit={handleLogin}>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-3xl bg-brand-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700 disabled:opacity-50"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form className="space-y-4" onSubmit={handleRegister}>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Full name</label>
                <input
                  type="text"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
                <input
                  type="tel"
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                  placeholder="Your phone number"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-3xl bg-brand-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-700 disabled:opacity-50"
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>
          )}

          {message && (
            <div className={`mt-6 rounded-3xl p-4 text-sm font-medium ${
              message.includes('successfully') || message.includes('created')
                ? 'bg-green-50 text-green-900'
                : 'bg-brand-50 text-brand-900'
            }`}>
              {message}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200">
            <Link href="/clinic" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700">
              Continue without login <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
