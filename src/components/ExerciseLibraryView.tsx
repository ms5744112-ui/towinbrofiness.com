import React, { useMemo, useState } from 'react';
import { Play, Search } from 'lucide-react';
import { ExerciseItem, FitnessLevel, GymZoneId } from '../types/fitness';

interface ExerciseLibraryViewProps {
  exercises: ExerciseItem[];
  initialCategory?: string;
  initialZone?: GymZoneId | 'all';
  title?: string;
  subtitle?: string;
  onSelectExercise: (exerciseId: string) => void;
}

export const ExerciseLibraryView: React.FC<ExerciseLibraryViewProps> = ({
  exercises,
  initialCategory = 'All',
  initialZone = 'all',
  title = 'Complete Exercise Learning Library',
  subtitle = 'Explore every calisthenics skill, barbell lift, boxing drill, and mobility protocol with interactive 3D form demonstrations.',
  onSelectExercise,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(initialCategory);
  const [level, setLevel] = useState<'All' | FitnessLevel>('All');

  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      if (initialZone !== 'all' && ex.zone !== initialZone) return false;
      if (category !== 'All' && ex.category !== category) return false;
      if (level !== 'All' && ex.difficulty !== level) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.equipment.toLowerCase().includes(q) ||
          ex.targetMuscles.some((m) => m.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [exercises, initialZone, category, level, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">3D Biomechanical Curriculum</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1 text-balance">{title}</h1>
        <p className="text-sm sm:text-base text-zinc-400 mt-2 max-w-3xl">{subtitle}</p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-zinc-900/70 border border-white/10 rounded-xl p-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise, muscle, or equipment..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-zinc-950 border border-white/10 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {initialZone === 'all' && (
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-white/10 overflow-x-auto">
              {['All', 'Calisthenics', 'Strength', 'Boxing', 'Cardio', 'Mobility & Recovery'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    category === cat ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-white/10">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  level === lvl ? 'bg-white text-zinc-950 font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 text-center bg-zinc-900/50 border border-white/10 rounded-xl">
          <p className="text-zinc-300 font-medium">No exercises matched your current filters.</p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('All');
            }}
            className="mt-3 px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ex) => (
            <div
              key={ex.id}
              onClick={() => onSelectExercise(ex.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectExercise(ex.id);
                }
              }}
              className="group p-5 rounded-xl bg-zinc-900/75 hover:bg-zinc-900 border border-white/10 hover:border-red-600/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                  <span className="text-red-400 font-medium">{ex.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ex.difficulty}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-white mt-1.5 group-hover:text-red-400 transition-colors">
                  {ex.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-1">{ex.equipment}</p>
                <p className="text-sm text-zinc-300 mt-2.5 line-clamp-2">{ex.overview}</p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-400 truncate">{ex.targetMuscles.slice(0, 2).join(', ')}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-red-400 whitespace-nowrap shrink-0">
                  <Play className="w-3.5 h-3.5 text-red-500" />
                  3D Training
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
