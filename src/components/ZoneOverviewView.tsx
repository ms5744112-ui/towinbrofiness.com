import React from 'react';
import { Compass, Dumbbell, MessageSquare, Play } from 'lucide-react';
import { ExerciseItem, GymZoneId, TrainerProfile } from '../types/fitness';

interface ZoneOverviewViewProps {
  zone: GymZoneId;
  title: string;
  description: string;
  equipmentList: string[];
  trainer?: TrainerProfile;
  exercises: ExerciseItem[];
  onEnter3DZone: (zone: GymZoneId) => void;
  onOpenExercise: (exerciseId: string) => void;
  onAskTrainer: (prompt: string) => void;
}

export const ZoneOverviewView: React.FC<ZoneOverviewViewProps> = ({
  zone,
  title,
  description,
  equipmentList,
  trainer,
  exercises,
  onEnter3DZone,
  onOpenExercise,
  onAskTrainer,
}) => {
  const zoneExercises = exercises.filter((e) => e.zone === zone);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-zinc-900/75 border border-white/10 rounded-xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Dedicated Training Zone</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white text-balance">{title}</h1>
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">{description}</p>
          <p className="text-xs text-zinc-400">
            <span className="text-zinc-200 font-medium">Zone Equipment:</span> {equipmentList.join(' · ')}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => onEnter3DZone(zone)}
            className="px-5 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            Enter 3D {title}
          </button>
          {trainer && (
            <button
              onClick={() =>
                onAskTrainer(`Coach ${trainer.name}, design a ${title} progression routine for my current level.`)
              }
              className="px-5 py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" />
              Ask {trainer.name.replace('Coach ', '')} AI
            </button>
          )}
        </div>
      </div>

      {/* Zone 3D Trainer Card */}
      {trainer && (
        <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs text-red-400 font-semibold">
              Zone Lead Trainer · {trainer.experienceYears} Years Experience
            </div>
            <h2 className="font-display text-3xl font-bold text-white">{trainer.name}</h2>
            <p className="text-xs text-zinc-400">{trainer.title} — {trainer.specialty}</p>
            <p className="text-sm text-zinc-300 pt-1">{trainer.bio}</p>
          </div>
          <button
            onClick={() => onEnter3DZone(zone)}
            className="px-4 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-white/15 text-xs font-semibold text-white flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <Dumbbell className="w-4 h-4 text-red-500" />
            Meet Coach in 3D
          </button>
        </div>
      )}

      {/* Exercises in this Zone */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-bold text-white">Zone Exercise Curriculum</h2>
          <span className="font-mono-tabular text-xs text-zinc-400">{zoneExercises.length} exercises</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {zoneExercises.map((ex) => (
            <div
              key={ex.id}
              onClick={() => onOpenExercise(ex.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenExercise(ex.id);
                }
              }}
              className="group p-5 rounded-xl bg-zinc-900/75 hover:bg-zinc-900 border border-white/10 hover:border-red-600/50 transition-all cursor-pointer flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="text-red-400 font-semibold">{ex.difficulty}</span>
                  <span>{ex.equipment}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-white mt-1.5 group-hover:text-red-400 transition-colors">
                  {ex.name}
                </h3>
                <p className="text-sm text-zinc-300 mt-2 line-clamp-2">{ex.overview}</p>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-zinc-400 truncate">{ex.targetMuscles.slice(0, 2).join(', ')}</span>
                <span className="font-semibold text-white inline-flex items-center gap-1 shrink-0">
                  <Play className="w-3.5 h-3.5 text-red-500" />
                  3D Guide
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
