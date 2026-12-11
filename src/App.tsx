import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  CalendarCheck,
  Compass,
  Dumbbell,
  Flame,
  Home,
  Info,
  LogIn,
  Mail,
  Menu,
  Shield,
  ShieldAlert,
  TrendingUp,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { INITIAL_EXERCISES } from './data/exercises';
import { INITIAL_FOODS } from './data/nutrition';
import { INITIAL_TRAINERS } from './data/trainers';
import { INITIAL_WORKOUT_PLANS } from './data/workouts';
import {
  ExerciseItem,
  FoodItem,
  GymZoneId,
  NavSection,
  SiteContent,
  TrainerProfile,
  UserProfile,
  WeightProgressEntry,
  WorkoutLogEntry,
  WorkoutPlan,
} from './types/fitness';
import { VirtualGym3D } from './components/VirtualGym3D';
import { HomeLandingView } from './components/HomeLandingView';
import { ZoneOverviewView } from './components/ZoneOverviewView';
import { ExerciseLibraryView } from './components/ExerciseLibraryView';
import { ExerciseDetailView } from './components/ExerciseDetailView';
import { AITrainerView } from './components/AITrainerView';
import { NutritionCenterView } from './components/NutritionCenterView';
import { WorkoutPlannerView } from './components/WorkoutPlannerView';
import { ProgressTrackerView } from './components/ProgressTrackerView';
import { AboutUsView, ContactView } from './components/AboutContactViews';
import { AuthProfileView } from './components/AuthProfileView';
import { AdminDashboardView } from './components/AdminDashboardView';

const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'TOWIN BRO FITNESS',
  tagline: 'Premium 3D Virtual Gym & AI Training Studio',
  heroTitle: 'Step Inside the Future of Strength & Calisthenics',
  heroSubtitle:
    'Walk our interactive 3D Dhaka flagship gym, learn biomechanics directly from 3D human coaches, train with Gemini-powered coaching, and optimize your nutrition in Bangladeshi Taka.',
  location: 'Segun Bagicha, Dhaka, Bangladesh',
  email: 'towinbro52@gmail.com',
  phone: '+8801345772881',
  announcement: 'Live 3D Flagship Gym · Calisthenics, Powerlifting, Boxing & Recovery Zones',
};

export default function App() {
  const [section, setSection] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live catalog data (synced from Express backend store)
  const [exercises, setExercises] = useState<ExerciseItem[]>(INITIAL_EXERCISES);
  const [trainers, setTrainers] = useState<TrainerProfile[]>(INITIAL_TRAINERS);
  const [foods, setFoods] = useState<FoodItem[]>(INITIAL_FOODS);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>(INITIAL_WORKOUT_PLANS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  // Navigation context states
  const [gymTargetZone, setGymTargetZone] = useState<GymZoneId | 'overview'>('overview');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [aiQueuedPrompt, setAiQueuedPrompt] = useState<string | null>(null);

  // User auth (in-memory Bearer token) + guest progress fallback
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [localWorkoutHistory, setLocalWorkoutHistory] = useState<WorkoutLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem('towin_guest_workouts');
      return raw ? (JSON.parse(raw) as WorkoutLogEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [localWeightHistory, setLocalWeightHistory] = useState<WeightProgressEntry[]>(() => {
    try {
      const raw = localStorage.getItem('towin_guest_weights');
      return raw ? (JSON.parse(raw) as WeightProgressEntry[]) : [{ date: new Date().toISOString().slice(0, 10), weightKg: 70 }];
    } catch {
      return [{ date: new Date().toISOString().slice(0, 10), weightKg: 70 }];
    }
  });

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) return;
      const data = (await res.json()) as {
        exercises?: ExerciseItem[];
        trainers?: TrainerProfile[];
        foods?: FoodItem[];
        workoutPlans?: WorkoutPlan[];
        siteContent?: SiteContent;
      };
      if (data.exercises) setExercises(data.exercises);
      if (data.trainers) setTrainers(data.trainers);
      if (data.foods) setFoods(data.foods);
      if (data.workoutPlans) setWorkoutPlans(data.workoutPlans);
      if (data.siteContent) setSiteContent(data.siteContent);
    } catch {
      // Initial seeded constants stay available
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const navigateTo = (target: NavSection) => {
    setSelectedExerciseId(null);
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExercise = (exerciseId: string) => {
    setSelectedExerciseId(exerciseId);
    setSection('exercises');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnter3DZone = (zone: GymZoneId | 'overview') => {
    setGymTargetZone(zone);
    setSelectedExerciseId(null);
    setSection('virtual-gym');
    setMobileMenuOpen(false);
  };

  const handleAskTrainerAI = (prompt: string) => {
    setAiQueuedPrompt(prompt);
    setSelectedExerciseId(null);
    setSection('ai-trainer');
    setMobileMenuOpen(false);
  };

  const handleLogWorkout = async (entry: Omit<WorkoutLogEntry, 'id'>) => {
    if (authToken && user) {
      const res = await fetch('/api/workouts/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(entry),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Could not log workout.');
      }
      setUser(data.user);
      return;
    }

    const localEntry: WorkoutLogEntry = {
      ...entry,
      id: `local_${Date.now()}`,
    };
    const next = [localEntry, ...localWorkoutHistory].slice(0, 50);
    setLocalWorkoutHistory(next);
    try {
      localStorage.setItem('towin_guest_workouts', JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const handleLogWeight = async (weightKg: number, note?: string) => {
    const date = new Date().toISOString().slice(0, 10);
    if (authToken && user) {
      const res = await fetch('/api/progress/weight', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ weightKg, date, note }),
      });
      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (res.ok && data.user) {
        setUser(data.user);
      }
      return;
    }

    const next = [...localWeightHistory, { date, weightKg, note }].slice(-50);
    setLocalWeightHistory(next);
    try {
      localStorage.setItem('towin_guest_weights', JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const sidebarItems: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'virtual-gym', label: 'Explore Virtual Gym', icon: Compass },
    { id: 'calisthenics', label: 'Calisthenics', icon: Flame },
    { id: 'strength', label: 'Strength Training', icon: Dumbbell },
    { id: 'boxing', label: 'Boxing', icon: ShieldAlert },
    { id: 'exercises', label: 'Exercise Library', icon: Activity },
    { id: 'ai-trainer', label: 'AI Personal Trainer', icon: Bot },
    { id: 'planner', label: 'Workout Planner', icon: CalendarCheck },
    { id: 'nutrition', label: 'Nutrition Center', icon: Utensils },
    { id: 'diet-plans', label: 'Diet Plans', icon: Utensils },
    { id: 'progress', label: 'Progress Tracker', icon: TrendingUp },
    { id: 'about', label: 'About Us', icon: Info },
    { id: 'contact', label: 'Contact', icon: Mail },
    { id: 'auth', label: user ? 'My Profile' : 'Login / Register', icon: user ? User : LogIn },
  ];

  const selectedExercise = selectedExerciseId
    ? exercises.find((e) => e.id === selectedExerciseId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar Management Menu */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0c0c0f] border-r border-white/10 z-40">
        <div className="px-5 py-5 border-b border-white/10">
          <button
            onClick={() => navigateTo('home')}
            className="text-left block w-full"
          >
            <span className="font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap">
              {siteContent.brandName}
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5" aria-label="Primary Sidebar">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id && !selectedExercise;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-red-600 text-white font-semibold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <button
            onClick={() => navigateTo('admin')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
              section === 'admin'
                ? 'bg-zinc-800 text-white border border-red-600/50'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Shield className="w-4 h-4 text-red-500 shrink-0" />
            <span>Admin Dashboard</span>
          </button>
          <div className="px-3 text-[11px] text-zinc-500">
            {siteContent.location}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (Compact <= 56px) */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-[#0c0c0f] border-b border-white/10 px-4 flex items-center justify-between gap-4">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 -ml-2 rounded-lg text-zinc-200 hover:bg-zinc-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          onClick={() => navigateTo('home')}
          className="font-display text-xl font-bold text-white whitespace-nowrap shrink-0"
        >
          {siteContent.brandName}
        </button>

        <button
          onClick={() => handleEnter3DZone('overview')}
          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
        >
          3D Gym
        </button>
      </header>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0c0c0f] border-r border-white/10 h-full flex flex-col z-10">
            <div className="px-4 h-14 border-b border-white/10 flex items-center justify-between">
              <span className="font-display text-xl font-bold text-white">{siteContent.brandName}</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => navigateTo(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                      active ? 'bg-red-600 text-white font-semibold' : 'text-zinc-300 hover:bg-zinc-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              <button
                onClick={() => navigateTo('admin')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  section === 'admin' ? 'bg-zinc-800 text-white' : 'text-zinc-300 hover:bg-zinc-900'
                }`}
              >
                <Shield className="w-4 h-4 text-red-500 shrink-0" />
                <span>Admin Dashboard</span>
              </button>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Viewport Area */}
      <main className="flex-1 lg:pl-64 min-h-[calc(100vh-3.5rem)] lg:min-h-screen flex flex-col">
        {section === 'virtual-gym' && !selectedExercise ? (
          <div className="flex-1 h-[calc(100vh-3.5rem)] lg:h-screen">
            <VirtualGym3D
              trainers={trainers}
              exercises={exercises}
              initialZone={gymTargetZone}
              onOpenExercise={handleOpenExercise}
              onOpenZonePage={(z) => {
                if (z === 'calisthenics') navigateTo('calisthenics');
                else if (z === 'strength') navigateTo('strength');
                else if (z === 'boxing') navigateTo('boxing');
                else navigateTo('exercises');
              }}
              onAskTrainerAI={handleAskTrainerAI}
            />
          </div>
        ) : (
          <div className="flex-1">
            {selectedExercise ? (
              <ExerciseDetailView
                exercise={selectedExercise}
                onBack={() => setSelectedExerciseId(null)}
                onAskAI={handleAskTrainerAI}
              />
            ) : section === 'home' ? (
              <HomeLandingView
                siteContent={siteContent}
                trainers={trainers}
                exercises={exercises}
                onNavigate={navigateTo}
                onEnter3DZone={handleEnter3DZone}
                onOpenExercise={handleOpenExercise}
                onAskTrainerAI={handleAskTrainerAI}
              />
            ) : section === 'calisthenics' ? (
              <ZoneOverviewView
                zone="calisthenics"
                title="Calisthenics Training Zone"
                description="Master straight-arm and dynamic bodyweight skills — from strict pull-ups and bar muscle-ups to freestanding handstands, 90-degree HSPUs, planche, front/back levers, human flag, L-sit, and dips."
                equipmentList={['Multi-Bay Pull-Up Rig', 'Muscle-Up Freestyle Bar', 'Gymnastic Rings', 'Parallel Dip Bars', 'Human Flag Pole', 'Handstand Parallettes']}
                trainer={trainers.find((t) => t.zone === 'calisthenics')}
                exercises={exercises}
                onEnter3DZone={handleEnter3DZone}
                onOpenExercise={handleOpenExercise}
                onAskTrainer={handleAskTrainerAI}
              />
            ) : section === 'strength' ? (
              <ZoneOverviewView
                zone="strength"
                title="Strength & Powerlifting Zone"
                description="Build raw strength and muscle density across barbell bench press, back squats, deadlifts, overhead shoulder press, dumbbells, and dual-pulley cable hypertrophy."
                equipmentList={['Competition Squat Rack', 'Olympic Bench Press', 'Oak Deadlift Platform', 'Pro Hex Dumbbell Rack', 'Dual Cable Tower']}
                trainer={trainers.find((t) => t.zone === 'strength')}
                exercises={exercises}
                onEnter3DZone={handleEnter3DZone}
                onOpenExercise={handleOpenExercise}
                onAskTrainer={handleAskTrainerAI}
              />
            ) : section === 'boxing' ? (
              <ZoneOverviewView
                zone="boxing"
                title="Combat Boxing Zone"
                description="Sharpen punching mechanics, hip-driven heavy bag combinations, defensive head movement, footwork angles, and high-output anaerobic boxing conditioning."
                equipmentList={['Heavy Leather Punching Bag', 'Championship Boxing Ring', 'Speed Bag Platform']}
                trainer={trainers.find((t) => t.zone === 'boxing')}
                exercises={exercises}
                onEnter3DZone={handleEnter3DZone}
                onOpenExercise={handleOpenExercise}
                onAskTrainer={handleAskTrainerAI}
              />
            ) : section === 'exercises' ? (
              <ExerciseLibraryView exercises={exercises} onSelectExercise={handleOpenExercise} />
            ) : section === 'ai-trainer' ? (
              <AITrainerView
                initialPrompt={aiQueuedPrompt}
                defaultLevel={user?.fitnessLevel ?? 'Beginner'}
                defaultGoal={user?.fitnessGoal ?? 'Strength & Calisthenics'}
                onClearInitialPrompt={() => setAiQueuedPrompt(null)}
              />
            ) : section === 'planner' ? (
              <WorkoutPlannerView
                plans={workoutPlans}
                workoutHistory={user ? user.workoutHistory : localWorkoutHistory}
                onLogWorkout={handleLogWorkout}
                onOpenExercise={handleOpenExercise}
              />
            ) : section === 'nutrition' ? (
              <NutritionCenterView foods={foods} initialTab="meals" />
            ) : section === 'diet-plans' ? (
              <NutritionCenterView foods={foods} initialTab="budget" />
            ) : section === 'progress' ? (
              <ProgressTrackerView
                user={user}
                localWorkoutHistory={localWorkoutHistory}
                localWeightHistory={localWeightHistory}
                onLogWeight={handleLogWeight}
                onOpenAuth={() => navigateTo('auth')}
              />
            ) : section === 'about' ? (
              <AboutUsView
                siteContent={siteContent}
                trainers={trainers}
                onEnterGym={() => handleEnter3DZone('overview')}
              />
            ) : section === 'contact' ? (
              <ContactView siteContent={siteContent} />
            ) : section === 'auth' ? (
              <AuthProfileView
                user={user}
                authToken={authToken}
                onAuthSuccess={(token, profile) => {
                  setAuthToken(token);
                  setUser(profile);
                }}
                onUserUpdated={setUser}
                onLogout={() => {
                  setAuthToken(null);
                  setUser(null);
                }}
                onOpenAdmin={() => navigateTo('admin')}
              />
            ) : section === 'admin' ? (
              <AdminDashboardView
                exercises={exercises}
                trainers={trainers}
                foods={foods}
                workoutPlans={workoutPlans}
                siteContent={siteContent}
                onCatalogRefresh={refreshCatalog}
              />
            ) : null}
          </div>
        )}

        {/* Quiet Footer (hidden in fullscreen 3D mode) */}
        {section !== 'virtual-gym' && (
          <footer className="border-t border-white/10 py-6 px-4 sm:px-6 text-xs text-zinc-500">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div>
                © {new Date().getFullYear()} {siteContent.brandName} · {siteContent.location}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span>{siteContent.email}</span>
                <span className="font-mono-tabular">{siteContent.phone}</span>
              </div>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
