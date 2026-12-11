import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { SiteContent, TrainerProfile } from '../types/fitness';

export const AboutUsView: React.FC<{ siteContent: SiteContent; trainers: TrainerProfile[]; onEnterGym: () => void }> = ({
  siteContent,
  trainers,
  onEnterGym,
}) => {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-6 md:p-10 space-y-4">
        <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Our Flagship Facility</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">
          About {siteContent.brandName}
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
          Founded in {siteContent.location}, TOWIN BRO FITNESS combines a full-scale Calisthenics, Strength, and Combat Boxing training environment with interactive 3D biomechanics, AI coaching, and accessible Bangladeshi nutrition planning.
        </p>
        <div className="pt-2">
          <button
            onClick={onEnterGym}
            className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            Explore the 3D Virtual Gym
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-zinc-900/70 border border-white/10">
          <div className="font-mono-tabular text-3xl font-bold text-white">7 Zones</div>
          <p className="text-xs text-zinc-400 mt-1">
            Calisthenics, Strength, Boxing, Cardio, Warm-Up, Stretching, and Recovery.
          </p>
        </div>
        <div className="p-5 rounded-xl bg-zinc-900/70 border border-white/10">
          <div className="font-mono-tabular text-3xl font-bold text-red-400">28+ Skills</div>
          <p className="text-xs text-zinc-400 mt-1">
            From foundational pull-ups and barbell squats to 90° handstand push-ups, planche, and human flag.
          </p>
        </div>
        <div className="p-5 rounded-xl bg-zinc-900/70 border border-white/10">
          <div className="font-mono-tabular text-3xl font-bold text-white">Dhaka First</div>
          <p className="text-xs text-zinc-400 mt-1">
            Practical BDT food budgeting calibrated around local protein staples in Bangladesh.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-3xl font-bold text-white">Meet Our 3D Virtual Coaching Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trainers.map((t) => (
            <div key={t.id} className="p-5 rounded-xl bg-zinc-900/75 border border-white/10 space-y-2">
              <div className="text-xs text-red-400 font-semibold">{t.zone.toUpperCase()} SPECIALIST</div>
              <h3 className="font-display text-2xl font-bold text-white">{t.name}</h3>
              <p className="text-xs text-zinc-400">{t.title}</p>
              <p className="text-sm text-zinc-300 pt-1">{t.bio}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactView: React.FC<{ siteContent: SiteContent }> = ({ siteContent }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Membership & Coaching Inquiry');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to send message.');
      setName('');
      setEmail('');
      setMessage('');
      setStatus({ ok: true, text: 'Your message has been received by the TOWIN BRO FITNESS team.' });
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : 'Unable to send message.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Get in Touch</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1">Contact TOWIN BRO FITNESS</h1>
        <p className="text-sm text-zinc-400 mt-1.5">
          Visit our Dhaka flagship studio or send a message directly to our coaching desk.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10 flex items-start gap-3">
            <MapPin className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-white">Location</h3>
              <p className="text-sm text-zinc-300 mt-0.5">{siteContent.location}</p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10 flex items-start gap-3">
            <Mail className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-white">Email</h3>
              <p className="text-sm text-zinc-300 mt-0.5">{siteContent.email}</p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10 flex items-start gap-3">
            <Phone className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-white">Phone</h3>
              <p className="font-mono-tabular text-sm text-zinc-300 mt-0.5">{siteContent.phone}</p>
            </div>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="lg:col-span-7 bg-zinc-900/75 border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Send a Direct Message</h2>
          {status && (
            <div
              className={`p-3 rounded-lg text-xs border ${
                status.ok
                  ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/60 border-red-500/40 text-red-200'
              }`}
            >
              {status.text}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};
