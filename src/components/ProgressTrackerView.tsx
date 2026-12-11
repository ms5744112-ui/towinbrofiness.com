import React, { useMemo, useState } from 'react';
import { UserProfile, WeightProgressEntry, WorkoutLogEntry } from '../types/fitness';

interface ProgressTrackerViewProps {
  user: UserProfile | null;
  localWorkoutHistory: WorkoutLogEntry[];
  localWeightHistory: WeightProgressEntry[];
  onLogWeight: (weightKg: number, note?: string) => Promise<void>;
  onOpenAuth: () => void;
}

export const ProgressTrackerView: React.FC<ProgressTrackerViewProps> = ({
  user,
  localWorkoutHistory,
  localWeightHistory,
  onLogWeight,
  onOpenAuth,
}) => {
  const history = user ? user.workoutHistory : localWorkoutHistory;
  const weightSeries = user ? user.weightHistory : localWeightHistory;

  const [newWeight, setNewWeight] = useState<string>(String(user?.weightKg ?? weightSeries.at(-1)?.weightKg ?? 70));
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const totalWorkouts = history.length;
    const totalSets = history.reduce((sum, w) => sum + w.totalSetsCompleted, 0);
    const totalMinutes = history.reduce((sum, w) => sum + w.durationMinutes, 0);
    const currentWeight = weightSeries.at(-1)?.weightKg ?? user?.weightKg ?? 70;
    const heightM = (user?.heightCm ?? 172) / 100;
    const bmi = (currentWeight / (heightM * heightM)).toFixed(1);
    return { totalWorkouts, totalSets, totalMinutes, currentWeight, bmi };
  }, [history, weightSeries, user]);

  // Build SVG points for weight chart
  const weightChart = useMemo(() => {
    const pts = weightSeries.slice(-12);
    if (pts.length === 0) return { points: '', min: 60, max: 80, items: [] as WeightProgressEntry[] };
    const vals = pts.map((p) => p.weightKg);
    const min = Math.floor(Math.min(...vals) - 2);
    const max = Math.ceil(Math.max(...vals) + 2);
    const range = Math.max(1, max - min);
    const width = 460;
    const height = 140;
    const mapped = pts.map((p, idx) => {
      const x = pts.length === 1 ? width / 2 : (idx / (pts.length - 1)) * (width - 40) + 20;
      const y = height - 20 - ((p.weightKg - min) / range) * (height - 40);
      return `${x},${y}`;
    });
    return { points: mapped.join(' '), min, max, items: pts };
  }, [weightSeries]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of history) {
      map.set(w.category, (map.get(w.category) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [history]);

  const handleSubmitWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(newWeight);
    if (Number.isNaN(val) || val < 30 || val > 260) return;
    setSaving(true);
    try {
      await onLogWeight(val, note.trim() || undefined);
      setNote('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Analytics &amp; Consistency</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1">
            Training Progress Tracker
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {user
              ? `Tracking progress for ${user.name} (${user.fitnessLevel} · ${user.fitnessGoal})`
              : 'Viewing local session metrics. Sign in to sync progress permanently to your athlete profile.'}
          </p>
        </div>

        {!user && (
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            Sign In to Save Profile
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10">
          <span className="text-xs text-zinc-400">Workouts Completed</span>
          <div className="font-mono-tabular text-3xl font-bold text-white mt-1">{stats.totalWorkouts}</div>
        </div>
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10">
          <span className="text-xs text-zinc-400">Total Sets Logged</span>
          <div className="font-mono-tabular text-3xl font-bold text-red-400 mt-1">{stats.totalSets}</div>
        </div>
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10">
          <span className="text-xs text-zinc-400">Active Training Time</span>
          <div className="font-mono-tabular text-3xl font-bold text-white mt-1">{stats.totalMinutes} min</div>
        </div>
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10">
          <span className="text-xs text-zinc-400">Current Weight / BMI</span>
          <div className="font-mono-tabular text-3xl font-bold text-white mt-1">
            {stats.currentWeight} kg <span className="text-sm text-zinc-400 font-normal">({stats.bmi})</span>
          </div>
        </div>
      </div>

      {/* Charts & Weight Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-white">Body Weight Trend (kg)</h2>
            <span className="font-mono-tabular text-xs text-zinc-400">Last {weightChart.items.length} entries</span>
          </div>

          {weightChart.items.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-xs text-zinc-400 bg-zinc-950 rounded-lg border border-white/5">
              Log your body weight on the right to plot your trend.
            </div>
          ) : (
            <div className="bg-zinc-950 border border-white/10 rounded-lg p-3">
              <svg viewBox="0 0 460 140" className="w-full h-36 overflow-visible">
                <line x1="20" y1="20" x2="440" y2="20" stroke="rgba(255,255,255,0.06)" />
                <line x1="20" y1="70" x2="440" y2="70" stroke="rgba(255,255,255,0.06)" />
                <line x1="20" y1="120" x2="440" y2="120" stroke="rgba(255,255,255,0.06)" />
                {weightChart.items.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#dc2626"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={weightChart.points}
                  />
                )}
                {weightChart.points.split(' ').map((coord, i) => {
                  const [cx, cy] = coord.split(',').map(Number);
                  if (Number.isNaN(cx) || Number.isNaN(cy)) return null;
                  return (
                    <g key={i}>
                      <circle cx={cx} cy={cy} r="4" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
                      <text x={cx} y={cy - 10} textAnchor="middle" fill="#e4e4e7" fontSize="10">
                        {weightChart.items[i]?.weightKg}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmitWeight(e)} className="flex flex-wrap items-center gap-2 pt-2">
            <input
              type="number"
              step="0.1"
              min="30"
              max="260"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="Weight (kg)"
              className="w-32 px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular focus:outline-none focus:border-red-500"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (e.g., Morning fasted)"
              className="flex-1 min-w-[160px] px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
            >
              {saving ? 'Logging...' : 'Log Weight'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Training Distribution</h2>
          {categoryCounts.length === 0 ? (
            <p className="text-xs text-zinc-400">
              No workouts logged yet. Head to the Workout Planner to log your first completed training session.
            </p>
          ) : (
            <div className="space-y-3">
              {categoryCounts.map(([cat, count]) => {
                const pct = Math.round((count / Math.max(1, stats.totalWorkouts)) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-200 font-medium">{cat}</span>
                      <span className="font-mono-tabular text-zinc-400">
                        {count} sessions ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-white/5">
                      <div className="h-full bg-red-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-4 border-t border-white/10">
            <h3 className="text-sm font-semibold text-white mb-2">Recent Sessions</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {history.slice(0, 6).map((h) => (
                <div key={h.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-b-0">
                  <span className="text-zinc-300 truncate pr-2">{h.title}</span>
                  <span className="font-mono-tabular text-zinc-400 shrink-0">{h.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
