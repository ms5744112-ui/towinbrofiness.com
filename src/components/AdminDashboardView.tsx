import React, { useEffect, useState } from 'react';
import { Lock, Plus, Shield, Trash2 } from 'lucide-react';
import {
  ExerciseItem,
  FoodItem,
  SiteContent,
  TrainerProfile,
  UserProfile,
  WorkoutPlan,
} from '../types/fitness';

interface AdminDashboardViewProps {
  exercises: ExerciseItem[];
  trainers: TrainerProfile[];
  foods: FoodItem[];
  workoutPlans: WorkoutPlan[];
  siteContent: SiteContent;
  onCatalogRefresh: () => Promise<void>;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  exercises,
  trainers,
  foods,
  workoutPlans,
  siteContent,
  onCatalogRefresh,
}) => {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState<boolean>(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<'exercises' | 'trainers' | 'plans' | 'nutrition' | 'users' | 'content'>('exercises');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [contactMessages, setContactMessages] = useState<
    { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[]
  >([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Content editor state
  const [contentForm, setContentForm] = useState<SiteContent>(siteContent);

  // Quick Add Exercise state
  const [newExName, setNewExName] = useState('');
  const [newExCategory, setNewExCategory] = useState<ExerciseItem['category']>('Calisthenics');
  const [newExDifficulty, setNewExDifficulty] = useState<ExerciseItem['difficulty']>('Beginner');
  const [newExEquipment, setNewExEquipment] = useState('Pull-Up Bar');
  const [newExOverview, setNewExOverview] = useState('');

  // Quick Add Food state
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodLocal, setNewFoodLocal] = useState('');
  const [newFoodPrice, setNewFoodPrice] = useState('30');
  const [newFoodProtein, setNewFoodProtein] = useState('15');
  const [newFoodCalories, setNewFoodCalories] = useState('180');

  useEffect(() => {
    setContentForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data: { needsSetup?: boolean }) => {
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch(() => {})
      .finally(() => setLoadingStatus(false));
  }, []);

  const loadOverview = async (token: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        users: UserProfile[];
        contactMessages: typeof contactMessages;
      };
      setUsers(data.users || []);
      setContactMessages(data.contactMessages || []);
    }
  };

  const handleClaimOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (needsSetup && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    try {
      const endpoint = needsSetup ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Admin authentication failed.');
      }
      setAdminToken(data.token);
      setNeedsSetup(false);
      setPassword('');
      setConfirmPassword('');
      await loadOverview(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication error.');
    }
  };

  const handleUpdateFoodPrice = async (food: FoodItem, nextPrice: number) => {
    if (!adminToken || Number.isNaN(nextPrice)) return;
    const res = await fetch(`/api/admin/nutrition/${food.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ estimatedBdtPrice: nextPrice }),
    });
    if (res.ok) {
      await onCatalogRefresh();
      setNotice(`Updated BDT price for ${food.name}.`);
    }
  };

  const handleAddFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newFoodName.trim()) return;
    const res = await fetch('/api/admin/nutrition', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: newFoodName.trim(),
        localName: newFoodLocal.trim() || newFoodName.trim(),
        category: 'Protein',
        mealSlots: ['Lunch', 'Dinner'],
        servingLabel: '100g serving',
        gramsPerServing: 100,
        proteinGrams: Number(newFoodProtein) || 15,
        carbsGrams: 10,
        fatGrams: 5,
        calories: Number(newFoodCalories) || 180,
        estimatedBdtPrice: Number(newFoodPrice) || 30,
        priceUnitNote: 'Admin curated Dhaka estimate',
        sourceNote: 'USDA / INFS Bangladesh',
      }),
    });
    if (res.ok) {
      setNewFoodName('');
      setNewFoodLocal('');
      await onCatalogRefresh();
      setNotice('New food item added.');
    }
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newExName.trim()) return;
    const zoneMap: Record<ExerciseItem['category'], ExerciseItem['zone']> = {
      Calisthenics: 'calisthenics',
      Strength: 'strength',
      Boxing: 'boxing',
      Cardio: 'cardio',
      'Mobility & Recovery': 'recovery',
    };
    const res = await fetch('/api/admin/exercises', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: newExName.trim(),
        zone: zoneMap[newExCategory],
        category: newExCategory,
        difficulty: newExDifficulty,
        equipment: newExEquipment.trim() || 'Bodyweight',
        targetMuscles: ['Full Body'],
        animationKey: newExCategory === 'Boxing' ? 'boxing_combo' : newExCategory === 'Strength' ? 'squat' : 'pullup',
        overview: newExOverview.trim() || 'Structured gym movement added via Admin Dashboard.',
        steps: ['Set balanced athletic stance.', 'Execute controlled concentric & eccentric reps.', 'Maintain steady breathing.'],
        bodyPositioning: ['Neutral spine and braced core.'],
        breathing: 'Exhale on effort, inhale on return.',
        commonMistakes: ['Rushing tempo without control.'],
        safety: ['Warm up joints before loading.'],
        prescriptions: {
          Beginner: { sets: '3 sets', repsOrHold: '8–10 reps', rest: '90 sec', progression: 'Master form first.' },
          Intermediate: { sets: '4 sets', repsOrHold: '10–12 reps', rest: '90 sec', progression: 'Increase resistance slowly.' },
          Advanced: { sets: '5 sets', repsOrHold: '6–8 heavy reps', rest: '120 sec', progression: 'Add pause reps.' },
        },
      }),
    });
    if (res.ok) {
      setNewExName('');
      setNewExOverview('');
      await onCatalogRefresh();
      setNotice('Exercise added to library.');
    }
  };

  const handleDeleteExercise = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/exercises/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await onCatalogRefresh();
      setNotice('Exercise removed.');
    }
  };

  const handleSaveTrainer = async (trainer: TrainerProfile, specialty: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/trainers/${trainer.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ specialty }),
    });
    if (res.ok) {
      await onCatalogRefresh();
      setNotice(`Updated ${trainer.name}.`);
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/workout-plans/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await onCatalogRefresh();
      setNotice('Workout plan deleted.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await loadOverview(adminToken);
      setNotice('User account removed.');
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(contentForm),
    });
    if (res.ok) {
      await onCatalogRefresh();
      setNotice('Website content saved.');
    }
  };

  if (loadingStatus) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-sm text-zinc-400">
        Checking Admin security configuration...
      </div>
    );
  }

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-red-600/20 border border-red-600/40 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-5 h-5 text-red-500" />
          </div>
          <h1 className="font-display text-4xl font-bold text-white">
            {needsSetup ? 'Claim Owner Admin Access' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="text-xs text-zinc-400 mt-1.5">
            {needsSetup
              ? 'First-run setup: choose an owner admin password (min 8 characters) to lock and manage TOWIN BRO FITNESS.'
              : 'Enter your server-verified owner admin passcode to manage exercises, trainers, nutrition BDT prices, and users.'}
          </p>
        </div>

        <form onSubmit={(e) => void handleClaimOrLogin(e)} className="bg-zinc-900/75 border border-white/10 rounded-xl p-6 space-y-4">
          {authError && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              {needsSetup ? 'Create Owner Password' : 'Admin Password'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={needsSetup ? 8 : 1}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
            />
          </div>

          {needsSetup && (
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Confirm Owner Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
          >
            {needsSetup ? 'Set Admin Password & Enter' : 'Unlock Admin Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">Owner Admin Dashboard</h1>
            <p className="text-xs text-zinc-400">Manage live exercises, trainers, plans, nutrition BDT prices, users &amp; site copy.</p>
          </div>
        </div>
        <button
          onClick={() => setAdminToken(null)}
          className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white"
        >
          Lock Admin Session
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200 flex justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} className="underline">Dismiss</button>
        </div>
      )}

      {/* Admin Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['exercises', `Exercises (${exercises.length})`],
            ['trainers', `Trainers (${trainers.length})`],
            ['plans', `Workout Plans (${workoutPlans.length})`],
            ['nutrition', `Nutrition & BDT (${foods.length})`],
            ['users', `Users (${users.length})`],
            ['content', 'Website Content'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === key ? 'bg-red-600 text-white' : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* EXERCISES TAB */}
      {tab === 'exercises' && (
        <div className="space-y-6">
          <form onSubmit={(e) => void handleAddExercise(e)} className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-2xl font-bold text-white">Add New Exercise</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                placeholder="Exercise Name"
                required
                className="px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
              <select
                value={newExCategory}
                onChange={(e) => setNewExCategory(e.target.value as ExerciseItem['category'])}
                className="px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              >
                <option value="Calisthenics">Calisthenics</option>
                <option value="Strength">Strength</option>
                <option value="Boxing">Boxing</option>
                <option value="Cardio">Cardio</option>
                <option value="Mobility & Recovery">Mobility &amp; Recovery</option>
              </select>
              <select
                value={newExDifficulty}
                onChange={(e) => setNewExDifficulty(e.target.value as ExerciseItem['difficulty'])}
                className="px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <input
                type="text"
                value={newExEquipment}
                onChange={(e) => setNewExEquipment(e.target.value)}
                placeholder="Equipment"
                className="px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
            <div className="flex gap-3">
              <input
                type="text"
                value={newExOverview}
                onChange={(e) => setNewExOverview(e.target.value)}
                placeholder="Brief coaching overview..."
                className="flex-1 px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Exercise
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {exercises.map((ex) => (
              <div key={ex.id} className="p-4 rounded-xl bg-zinc-900/70 border border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{ex.name}</div>
                  <div className="text-xs text-zinc-400">
                    {ex.category} · {ex.difficulty} · {ex.equipment}
                  </div>
                </div>
                <button
                  onClick={() => void handleDeleteExercise(ex.id)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
                  aria-label={`Delete ${ex.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRAINERS TAB */}
      {tab === 'trainers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trainers.map((t) => (
            <TrainerEditorCard key={t.id} trainer={t} onSave={handleSaveTrainer} />
          ))}
        </div>
      )}

      {/* WORKOUT PLANS TAB */}
      {tab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {workoutPlans.map((p) => (
            <div key={p.id} className="p-4 rounded-xl bg-zinc-900/75 border border-white/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">{p.title}</div>
                <div className="text-xs text-zinc-400">
                  {p.level} · {p.category} · {p.daysPerWeek} days/wk
                </div>
              </div>
              <button
                onClick={() => void handleDeletePlan(p.id)}
                className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800"
                aria-label={`Delete ${p.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* NUTRITION & BDT PRICES TAB */}
      {tab === 'nutrition' && (
        <div className="space-y-6">
          <form onSubmit={(e) => void handleAddFood(e)} className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-zinc-400 mb-1">Food Name</label>
              <input
                type="text"
                value={newFoodName}
                onChange={(e) => setNewFoodName(e.target.value)}
                required
                placeholder="e.g., Boiled Duck Egg"
                className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Local Name</label>
              <input
                type="text"
                value={newFoodLocal}
                onChange={(e) => setNewFoodLocal(e.target.value)}
                placeholder="Hash-er Dim"
                className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Protein (g)</label>
              <input
                type="number"
                value={newFoodProtein}
                onChange={(e) => setNewFoodProtein(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Price (BDT)</label>
              <input
                type="number"
                value={newFoodPrice}
                onChange={(e) => setNewFoodPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular"
              />
            </div>
            <button type="submit" className="py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold">
              Add Food
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {foods.map((food) => (
              <div key={food.id} className="p-4 rounded-xl bg-zinc-900/75 border border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">{food.name}</div>
                  <div className="text-xs text-zinc-400">
                    {food.proteinGrams}g P · {food.calories} kcal
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">৳</span>
                  <input
                    type="number"
                    defaultValue={food.estimatedBdtPrice}
                    onBlur={(e) => void handleUpdateFoodPrice(food, Number(e.target.value))}
                    className="w-20 px-2.5 py-1.5 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white font-mono-tabular"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS & MESSAGES TAB */}
      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-2xl font-bold text-white">Registered Athletes</h2>
            {users.length === 0 ? (
              <p className="text-xs text-zinc-400">No athlete accounts registered yet.</p>
            ) : (
              <div className="space-y-2">
                {users.map((u) => (
                  <div key={u.id} className="p-3 rounded-lg bg-zinc-950 border border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">{u.name}</div>
                      <div className="text-xs text-zinc-400">
                        {u.email} · {u.fitnessLevel} · {u.weightKg} kg
                      </div>
                    </div>
                    <button
                      onClick={() => void handleDeleteUser(u.id)}
                      className="p-1.5 text-zinc-400 hover:text-red-400"
                      aria-label={`Remove ${u.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-5 space-y-3">
            <h2 className="font-display text-2xl font-bold text-white">Contact Inquiries</h2>
            {contactMessages.length === 0 ? (
              <p className="text-xs text-zinc-400">No contact submissions received yet.</p>
            ) : (
              <div className="space-y-2">
                {contactMessages.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-zinc-950 border border-white/10 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">{m.name} ({m.email})</span>
                      <span className="text-zinc-500">{m.createdAt.slice(0, 10)}</span>
                    </div>
                    <div className="text-xs text-red-400">{m.subject}</div>
                    <p className="text-xs text-zinc-300">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WEBSITE CONTENT TAB */}
      {tab === 'content' && (
        <form onSubmit={(e) => void handleSaveContent(e)} className="bg-zinc-900/75 border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Website Content &amp; Contact Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Hero Title</label>
              <input
                type="text"
                value={contentForm.heroTitle}
                onChange={(e) => setContentForm({ ...contentForm, heroTitle: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Location</label>
              <input
                type="text"
                value={contentForm.location}
                onChange={(e) => setContentForm({ ...contentForm, location: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Email</label>
              <input
                type="email"
                value={contentForm.email}
                onChange={(e) => setContentForm({ ...contentForm, email: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Phone</label>
              <input
                type="text"
                value={contentForm.phone}
                onChange={(e) => setContentForm({ ...contentForm, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Hero Subtitle</label>
            <textarea
              rows={3}
              value={contentForm.heroSubtitle}
              onChange={(e) => setContentForm({ ...contentForm, heroSubtitle: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
          >
            Save Website Content
          </button>
        </form>
      )}
    </div>
  );
};

const TrainerEditorCard: React.FC<{
  trainer: TrainerProfile;
  onSave: (trainer: TrainerProfile, specialty: string) => Promise<void>;
}> = ({ trainer, onSave }) => {
  const [specialty, setSpecialty] = useState(trainer.specialty);
  return (
    <div className="p-5 rounded-xl bg-zinc-900/75 border border-white/10 space-y-3">
      <div>
        <div className="text-xs text-red-400 font-semibold">{trainer.zone.toUpperCase()} ZONE</div>
        <h3 className="font-display text-2xl font-bold text-white">{trainer.name}</h3>
        <p className="text-xs text-zinc-400">{trainer.title}</p>
      </div>
      <div>
        <label className="block text-[11px] text-zinc-400 mb-1">Specialty</label>
        <input
          type="text"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          className="w-full px-3 py-2 text-xs bg-zinc-950 border border-white/10 rounded-lg text-white"
        />
      </div>
      <button
        onClick={() => void onSave(trainer, specialty)}
        className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white"
      >
        Update Trainer
      </button>
    </div>
  );
};
