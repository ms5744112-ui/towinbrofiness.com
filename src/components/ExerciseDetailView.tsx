import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, AlertTriangle, ShieldAlert, Wind, MessageSquare } from 'lucide-react';
import { ExerciseItem, FitnessLevel } from '../types/fitness';
import { ExerciseDemo3D } from './ExerciseDemo3D';

interface ExerciseDetailViewProps {
  exercise: ExerciseItem;
  onBack: () => void;
  onAskAI: (prompt: string) => void;
}

export const ExerciseDetailView: React.FC<ExerciseDetailViewProps> = ({ exercise, onBack, onAskAI }) => {
  const [selectedLevel, setSelectedLevel] = useState<FitnessLevel>(exercise.difficulty);
  const prescription = exercise.prescriptions[selectedLevel];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Exercises
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span className="text-red-500 font-semibold">{exercise.category}</span>
            <span aria-hidden="true">·</span>
            <span>{exercise.equipment}</span>
            <span aria-hidden="true">·</span>
            <span>Base Level: {exercise.difficulty}</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1 text-balance">
            {exercise.name}
          </h1>
          <p className="text-zinc-300 text-sm sm:text-base mt-2 max-w-3xl">{exercise.overview}</p>
        </div>

        <button
          onClick={() =>
            onAskAI(`Coach, break down how to progress on ${exercise.name} for a ${selectedLevel} athlete.`)
          }
          className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Trainer About This
        </button>
      </div>

      {/* 3D Animation Stage + Level Prescriptions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <ExerciseDemo3D animationKey={exercise.animationKey} exerciseName={exercise.name} />
        </div>

        <div className="lg:col-span-5 bg-zinc-900/70 border border-white/10 rounded-xl p-5 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Training Level Prescription</h2>
            <p className="text-xs text-zinc-400 mt-1">Select your current level for sets, reps, rest, and progressions.</p>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-950 rounded-lg mt-3 border border-white/10">
              {(['Beginner', 'Intermediate', 'Advanced'] as FitnessLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors ${
                    selectedLevel === lvl ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
              <span className="text-[11px] text-zinc-400">Sets</span>
              <p className="font-mono-tabular text-base font-semibold text-white mt-0.5">{prescription.sets}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
              <span className="text-[11px] text-zinc-400">Rest Period</span>
              <p className="font-mono-tabular text-base font-semibold text-white mt-0.5">{prescription.rest}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
            <span className="text-[11px] text-zinc-400">Reps / Hold Target</span>
            <p className="text-sm font-medium text-white mt-1">{prescription.repsOrHold}</p>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-950 border border-white/10">
            <span className="text-[11px] text-red-400 font-semibold">Progression Technique</span>
            <p className="text-sm text-zinc-300 mt-1 leading-relaxed">{prescription.progression}</p>
          </div>

          <div>
            <span className="text-xs text-zinc-400">Primary Target Muscles</span>
            <p className="text-sm font-medium text-white mt-1">{exercise.targetMuscles.join(' · ')}</p>
          </div>
        </div>
      </div>

      {/* Step-by-Step Instructions + Body Positioning */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Step-by-Step Instructions</h2>
          <ol className="space-y-3">
            {exercise.steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-zinc-300 leading-relaxed">
                <span className="font-mono-tabular text-xs font-bold text-red-500 pt-0.5 shrink-0">
                  0{i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Correct Body Positioning</h2>
            <ul className="space-y-2.5 mt-3">
              {exercise.bodyPositioning.map((cue, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{cue}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <Wind className="w-4 h-4 text-red-500" />
              <h3>Breathing Technique</h3>
            </div>
            <p className="text-sm text-zinc-300 mt-2 leading-relaxed">{exercise.breathing}</p>
          </div>
        </section>
      </div>

      {/* Common Mistakes + Safety Instructions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-2xl font-bold text-white">Common Mistakes to Avoid</h2>
          </div>
          <ul className="space-y-2.5">
            {exercise.commonMistakes.map((mistake, i) => (
              <li key={i} className="text-sm text-zinc-300 leading-relaxed pl-3 border-b border-white/5 pb-2 last:border-b-0">
                {mistake}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-zinc-900/60 border border-white/10 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <h2 className="font-display text-2xl font-bold text-white">Safety Instructions</h2>
          </div>
          <ul className="space-y-2.5">
            {exercise.safety.map((rule, i) => (
              <li key={i} className="text-sm text-zinc-300 leading-relaxed pl-3 border-b border-white/5 pb-2 last:border-b-0">
                {rule}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
