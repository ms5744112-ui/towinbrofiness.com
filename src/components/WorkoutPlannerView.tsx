import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Circle, Clock, Dumbbell, Pause, Play, RotateCcw } from 'lucide-react';
import { FitnessLevel, WorkoutLogEntry, WorkoutPlan } from '../types/fitness';

interface WorkoutPlannerViewProps {
  plans: WorkoutPlan[];
  workoutHistory: WorkoutLogEntry[];
  onLogWorkout: (entry: Omit<WorkoutLogEntry, 'id'>) => Promise<void>;
  onOpenExercise: (exerciseId: string) => void;
}

const CATEGORIES = [
  'All',
  'Home Workout',
  'Gym Workout',
  'Calisthenics',
  'Bodybuilding',
  'Strength Training',
  'Boxing',
  'Weight Loss',
  'Muscle Building',
] as const;

export const WorkoutPlannerView: React.FC<WorkoutPlannerViewProps> = ({
  plans,
  workoutHistory,
  onLogWorkout,
  onOpenExercise,
}) => {
  const [levelFilter, setLevelFilter] = useState<'All' | FitnessLevel>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id ?? '');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [completedKeys, setCompletedKeys] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Rest Timer state
  const [restSeconds, setRestSeconds] = useState<number>(90);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  const filteredPlans = useMemo(() => {
    return plans.filter((p) => {
      if (levelFilter !== 'All' && p.level !== levelFilter) return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      return true;
    });
  }, [plans, levelFilter, categoryFilter]);

  const activePlan = useMemo(() => {
    return filteredPlans.find((p) => p.id === selectedPlanId) ?? filteredPlans[0] ?? plans[0];
  }, [filteredPlans, selectedPlanId, plans]);

  const activeDay = activePlan?.schedule[selectedDayIdx] ?? activePlan?.schedule[0];

  useEffect(() => {
    if (!timerRunning) return;
    timerRef.current = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playRestBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const playRestBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // AudioContext optional
    }
  };

  const toggleExerciseDone = (idx: number, defaultRest: number) => {
    const key = `${activePlan.id}:${activeDay.day}:${idx}`;
    const nextVal = !completedKeys[key];
    setCompletedKeys((prev) => ({ ...prev, [key]: nextVal }));
    if (nextVal && defaultRest > 0) {
      setRestSeconds(defaultRest);
      setTimerRunning(true);
    }
  };

  const completedCount = activeDay
    ? activeDay.exercises.filter((_, idx) => completedKeys[`${activePlan.id}:${activeDay.day}:${idx}`]).length
    : 0;
  const totalDayExercises = activeDay?.exercises.length ?? 0;
  const dailyPct = totalDayExercises > 0 ? Math.round((completedCount / totalDayExercises) * 100) : 100;

  const handleCompleteWorkout = async () => {
    if (!activePlan || !activeDay) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      const totalSets = activeDay.exercises.reduce((s, e) => s + e.sets, 0);
      await onLogWorkout({
        planId: activePlan.id,
        title: `${activePlan.title} — ${activeDay.day} (${activeDay.focus})`,
        category: activePlan.category,
        date: new Date().toISOString().slice(0, 10),
        durationMinutes: activePlan.sessionMinutes,
        completedExercises: completedCount || totalDayExercises,
        totalExercises: Math.max(1, totalDayExercises),
        totalSetsCompleted: totalSets,
      });
      setStatusMessage('Workout logged to your history.');
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to save workout.');
    } finally {
      setSaving(false);
    }
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Structured Training Schedules</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1">Workout Planner &amp; Live Tracker</h1>
        <p className="text-sm text-zinc-400 mt-1.5 max-w-3xl">
          Filter by difficulty and training goal, follow your daily &amp; weekly schedule, time your rest intervals, and log completed workouts.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 bg-zinc-900/70 border border-white/10 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-white/10">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  levelFilter === lvl ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="text-xs text-zinc-400 font-mono-tabular">
            Showing {filteredPlans.length} {filteredPlans.length === 1 ? 'program' : 'programs'}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-zinc-950 font-semibold'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {filteredPlans.map((plan) => (
          <button
            key={plan.id}
            onClick={() => {
              setSelectedPlanId(plan.id);
              setSelectedDayIdx(0);
            }}
            className={`text-left p-4 rounded-xl border transition-all ${
              activePlan?.id === plan.id
                ? 'bg-zinc-900 border-red-600'
                : 'bg-zinc-900/50 border-white/10 hover:border-white/25'
            }`}
          >
            <div className="text-[11px] text-red-400 font-semibold">
              {plan.level} · {plan.category}
            </div>
            <h3 className="font-display text-xl font-bold text-white mt-1">{plan.title}</h3>
            <p className="text-xs text-zinc-400 mt-1">
              {plan.daysPerWeek} days/wk · {plan.sessionMinutes} min/session
            </p>
          </button>
        ))}
      </div>

      {/* Active Plan Daily & Weekly Execution */}
      {activePlan && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Weekly Schedule & Daily Checklist */}
          <div className="lg:col-span-8 bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs text-red-400 font-semibold">
                  {activePlan.level} · {activePlan.category}
                </span>
                <h2 className="font-display text-3xl font-bold text-white mt-0.5">{activePlan.title}</h2>
                <p className="text-sm text-zinc-400 mt-1">{activePlan.description}</p>
              </div>
            </div>

            {/* Day Tabs (Mon - Sun) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {activePlan.schedule.map((day, idx) => (
                <button
                  key={day.day}
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selectedDayIdx === idx
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-950 text-zinc-400 hover:text-white border border-white/10'
                  }`}
                >
                  {day.day}
                </button>
              ))}
            </div>

            {activeDay && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      {activeDay.day}: {activeDay.focus}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {activeDay.isRestDay
                        ? 'Recovery & light mobility focus'
                        : `${completedCount}/${totalDayExercises} exercises completed (${dailyPct}%)`}
                    </p>
                  </div>
                  <button
                    onClick={() => void handleCompleteWorkout()}
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors whitespace-nowrap disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Complete & Log Session'}
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-red-600 transition-all duration-300"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>

                {statusMessage && (
                  <div className="p-3 rounded-lg bg-zinc-950 border border-emerald-500/40 text-xs text-emerald-300">
                    {statusMessage}
                  </div>
                )}

                {activeDay.exercises.length === 0 ? (
                  <div className="p-6 rounded-xl bg-zinc-950 border border-white/10 text-center text-sm text-zinc-400">
                    Scheduled rest day. Focus on hydration, protein intake, and 8 hours of quality sleep.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {activeDay.exercises.map((item, idx) => {
                      const done = Boolean(completedKeys[`${activePlan.id}:${activeDay.day}:${idx}`]);
                      return (
                        <div
                          key={`${item.exerciseId}-${idx}`}
                          className={`p-4 rounded-xl border transition-colors flex flex-wrap items-center justify-between gap-3 ${
                            done
                              ? 'bg-zinc-950/90 border-red-600/40'
                              : 'bg-zinc-950 border-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => toggleExerciseDone(idx, item.restSeconds)}
                              className="text-red-500 hover:text-red-400 shrink-0"
                              aria-label={`Mark ${item.name} complete`}
                            >
                              {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 text-zinc-600" />}
                            </button>
                            <div>
                              <div className={`text-sm font-semibold ${done ? 'line-through text-zinc-500' : 'text-white'}`}>
                                {item.name}
                              </div>
                              <div className="font-mono-tabular text-xs text-zinc-400 mt-0.5">
                                {item.sets} sets × {item.reps} · Rest {item.restSeconds}s
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => onOpenExercise(item.exerciseId)}
                            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-1.5 transition-colors"
                          >
                            <Dumbbell className="w-3.5 h-3.5 text-red-500" />
                            3D Form
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Rest Timer & Recent Workout History */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-red-500" />
                  <h3 className="font-display text-xl font-bold text-white">Rest Timer</h3>
                </div>
                <span className="text-xs text-zinc-400">Auto-starts on check</span>
              </div>

              <div className="py-4 text-center rounded-xl bg-zinc-950 border border-white/10">
                <div className="font-mono-tabular text-5xl font-bold text-white">{formatClock(restSeconds)}</div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTimerRunning((r) => !r)}
                  className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {timerRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setRestSeconds(90);
                  }}
                  className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  90s
                </button>
                <button
                  onClick={() => setRestSeconds((s) => s + 15)}
                  className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono-tabular"
                >
                  +15s
                </button>
              </div>
            </div>

            <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-white">Recent Workout History</h3>
              {workoutHistory.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  Complete your first workout session to start building your training log.
                </p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {workoutHistory.slice(0, 8).map((log) => (
                    <div key={log.id} className="p-3 rounded-lg bg-zinc-950 border border-white/10">
                      <div className="text-xs font-semibold text-white truncate">{log.title}</div>
                      <div className="font-mono-tabular text-[11px] text-zinc-400 mt-1">
                        {log.date} · {log.totalSetsCompleted} sets · {log.durationMinutes} min
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
