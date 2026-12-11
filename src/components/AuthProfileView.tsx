import React, { useState } from 'react';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import { FitnessLevel, UserProfile } from '../types/fitness';

interface AuthProfileViewProps {
  user: UserProfile | null;
  authToken: string | null;
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onUserUpdated: (user: UserProfile) => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

export const AuthProfileView: React.FC<AuthProfileViewProps> = ({
  user,
  authToken,
  onAuthSuccess,
  onUserUpdated,
  onLogout,
  onOpenAdmin,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('24');
  const [heightCm, setHeightCm] = useState('173');
  const [weightKg, setWeightKg] = useState('70');
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('Beginner');
  const [fitnessGoal, setFitnessGoal] = useState('Build muscle and unlock calisthenics skills');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Profile edit state when signed in
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editAge, setEditAge] = useState(String(user?.age ?? 24));
  const [editHeight, setEditHeight] = useState(String(user?.heightCm ?? 173));
  const [editWeight, setEditWeight] = useState(String(user?.weightKg ?? 70));
  const [editLevel, setEditLevel] = useState<FitnessLevel>(user?.fitnessLevel ?? 'Beginner');
  const [editGoal, setEditGoal] = useState(user?.fitnessGoal ?? '');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : {
              name,
              email,
              password,
              age: Number(age),
              heightCm: Number(heightCm),
              weightKg: Number(weightKg),
              fitnessLevel,
              fitnessGoal,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { token?: string; user?: UserProfile; error?: string };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setEditName(data.user.name);
      setEditAge(String(data.user.age));
      setEditHeight(String(data.user.heightCm));
      setEditWeight(String(data.user.weightKg));
      setEditLevel(data.user.fitnessLevel);
      setEditGoal(data.user.fitnessGoal);
      onAuthSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setError(null);
    setStatus(null);
    setBusy(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: editName,
          age: Number(editAge),
          heightCm: Number(editHeight),
          weightKg: Number(editWeight),
          fitnessLevel: editLevel,
          fitnessGoal: editGoal,
        }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Failed to update profile.');
      }
      onUserUpdated(data.user);
      setStatus('Profile updated securely.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">{user.name}</h1>
              <p className="text-xs text-zinc-400">
                {user.email} · {user.fitnessLevel} Athlete
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenAdmin}
              className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-red-500" />
              Admin Portal
            </button>
            <button
              onClick={onLogout}
              className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        <form onSubmit={(e) => void handleProfileSave(e)} className="bg-zinc-900/75 border border-white/10 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-white">Personal Fitness Profile</h2>

          {error && <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">{error}</div>}
          {status && <div className="p-3 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200">{status}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Fitness Level</label>
              <select
                value={editLevel}
                onChange={(e) => setEditLevel(e.target.value as FitnessLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Age (years)</label>
              <input
                type="number"
                value={editAge}
                onChange={(e) => setEditAge(e.target.value)}
                min={12}
                max={95}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Height (cm)</label>
              <input
                type="number"
                value={editHeight}
                onChange={(e) => setEditHeight(e.target.value)}
                min={110}
                max={240}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={editWeight}
                onChange={(e) => setEditWeight(e.target.value)}
                min={30}
                max={260}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Primary Goal</label>
              <input
                type="text"
                value={editGoal}
                onChange={(e) => setEditGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            {busy ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="text-center">
        <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Athlete Membership</p>
        <h1 className="font-display text-4xl font-bold text-white mt-1">
          {mode === 'login' ? 'Sign In to TOWIN BRO FITNESS' : 'Create Athlete Account'}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Save your fitness profile, workout logs, and body-weight progress securely.
        </p>
      </div>

      <div className="flex p-1 bg-zinc-900 border border-white/10 rounded-lg">
        <button
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors ${
            mode === 'login' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Login
        </button>
        <button
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className={`flex-1 py-2 rounded-md text-xs font-semibold transition-colors ${
            mode === 'register' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={(e) => void handleAuthSubmit(e)} className="bg-zinc-900/75 border border-white/10 rounded-xl p-6 space-y-4">
        {error && <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">{error}</div>}

        {mode === 'register' && (
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., Tariq Hasan"
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
            />
          </div>
        )}

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="Minimum 6 characters"
            className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
          />
        </div>

        {mode === 'register' && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  min={12}
                  max={95}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  min={110}
                  max={240}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  min={30}
                  max={260}
                  className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Fitness Level</label>
              <select
                value={fitnessLevel}
                onChange={(e) => setFitnessLevel(e.target.value as FitnessLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Fitness Goal</label>
              <input
                type="text"
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <div className="text-center">
        <button
          onClick={onOpenAdmin}
          className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 transition-colors"
        >
          Gym Owner? Access Admin Dashboard
        </button>
      </div>
    </div>
  );
};
