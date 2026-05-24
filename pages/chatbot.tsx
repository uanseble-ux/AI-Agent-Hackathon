import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';

type Message = { from: 'user' | 'bot'; text: string };

export default function ChatbotPage() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!input.trim()) return;
    const userMsg = { from: 'user' as const, text: input };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text })
      });
      const data = await res.json();
      const botMsg = { from: 'bot' as const, text: data.text || 'Sorry, I could not process that.' };
      setMessages((m) => [...m, botMsg]);
    } catch (err) {
      setMessages((m) => [...m, { from: 'bot', text: 'Error contacting server.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <Head>
        <title>ClinicFlow Assistant</title>
      </Head>
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">ClinicFlow Assistant</h1>
          <Link href="/clinic" className="text-sm text-slate-600">Back to clinic</Link>
        </header>

        <section className="mb-4 rounded-lg bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-700">Ask about symptoms, how urgent they are, and which department or doctor to see.</p>
        </section>

        <section className="mb-4 rounded-lg bg-white p-4 shadow-sm">
          <div className="space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={m.from === 'user' ? 'text-right' : 'text-left'}>
                <div className={`inline-block rounded-xl px-4 py-2 ${m.from === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg bg-white p-4 shadow-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe symptoms, e.g. 'I've had chest pain and shortness of breath'"
            className="w-full min-h-[96px] rounded-md border p-2"
          />
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={sendMessage}
              disabled={loading}
              className="rounded-3xl bg-brand-600 px-4 py-2 text-white disabled:opacity-60"
            >
              {loading ? 'Thinking…' : 'Send'}
            </button>
            <button
              onClick={() => { setMessages([]); setInput(''); }}
              className="rounded-3xl border px-4 py-2"
            >
              Clear
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
