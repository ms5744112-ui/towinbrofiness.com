import React from 'react';
import { ArrowRight, Bot, Compass, Dumbbell, Flame, Shield, Utensils } from 'lucide-react';
import { ExerciseItem, GymZoneId, NavSection, SiteContent, TrainerProfile } from '../types/fitness';
import { VirtualGym3D } from './VirtualGym3D';

interface HomeLandingViewProps {
  siteContent: SiteContent;
  trainers: TrainerProfile[];
  exercises: ExerciseItem[];
  onNavigate: (section: NavSection) => void;
  onEnter3DZone: (zone: GymZoneId | 'overview') => void;
  onOpenExercise: (exerciseId: string) => void;
  onAskTrainerAI: (prompt: string) => void;
}

export const HomeLandingView: React.FC<HomeLandingViewProps> = ({
  siteContent,
  trainers,
  exercises,
  onNavigate,
  onEnter3DZone,
  onOpenExercise,
  onAskTrainerAI,
}) => {
  return (
    <div className="w-full space-y-10 pb-14">
      {/* HERO: IMMEDIATE LIVE 3D VIRTUAL GYM ENTRY */}
      <section className="relative border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="text-red-500 font-semibold">{siteContent.brandName}</span>
                <span aria-hidden="true">·</span>
                <span>{siteContent.location}</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.03] text-balance">
                {siteContent.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                {siteContent.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => onEnter3DZone('overview')}
                className="px-5 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Compass className="w-4 h-4" />
                Fullscreen 3D Gym
              </button>
              <button
                onClick={() => onNavigate('ai-trainer')}
                className="px-5 py-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Bot className="w-4 h-4 text-red-500" />
                AI Personal Trainer
              </button>
            </div>
          </div>

          {/* Live 3D Gym Viewport Stage */}
          <div className="w-full h-[560px] lg:h-[620px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
            <VirtualGym3D
              trainers={trainers}
              exercises={exercises}
              initialZone="overview"
              onOpenExercise={onOpenExercise}
              onOpenZonePage={(z) => {
                if (z === 'calisthenics') onNavigate('calisthenics');
                else if (z === 'strength') onNavigate('strength');
                else if (z === 'boxing') onNavigate('boxing');
                else onNavigate('exercises');
              }}
              onAskTrainerAI={onAskTrainerAI}
            />
          </div>
        </div>
      </section>

      {/* TRAINING ZONES GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Explore Every Area</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
              Specialized Training Zones
            </h2>
          </div>
          <button
            onClick={() => onNavigate('exercises')}
            className="text-xs font-semibold text-zinc-300 hover:text-white inline-flex items-center gap-1.5"
          >
            Browse All {exercises.length} Exercises
            <ArrowRight className="w-4 h-4 text-red-500" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: 'Calisthenics Zone',
              zone: 'calisthenics' as GymZoneId,
              nav: 'calisthenics' as NavSection,
              desc: 'Master Pull-Ups, Muscle-Ups, Handstands, 90° HSPU, Planche, Front & Back Levers, Human Flag, L-Sit, and Dips.',
              coach: 'Coach Tariq Rahman',
              icon: Flame,
            },
            {
              title: 'Strength Training Zone',
              zone: 'strength' as GymZoneId,
              nav: 'strength' as NavSection,
              desc: 'Barbell Bench Press, Back Squats, Deadlifts, Dumbbell Hypertrophy, Overhead Press, Cables, Chest, Back & Legs.',
              coach: 'Coach Rashed Karim',
              icon: Dumbbell,
            },
            {
              title: 'Combat Boxing Zone',
              zone: 'boxing' as GymZoneId,
              nav: 'boxing' as NavSection,
              desc: 'Heavy leather bag combinations, championship ring footwork, defensive head movement, and speed bag rhythm.',
              coach: 'Coach Farhan Hossain',
              icon: Shield,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.zone}
                className="p-6 rounded-xl bg-zinc-900/75 border border-white/10 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-red-500" />
                    <span className="text-xs text-zinc-400">{item.coach}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{item.desc}</p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => onNavigate(item.nav)}
                    className="flex-1 py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold transition-colors"
                  >
                    Open Curriculum
                  </button>
                  <button
                    onClick={() => onEnter3DZone(item.zone)}
                    className="py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                  >
                    Walk in 3D
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* PLATFORM PILLARS: PLANNER & BANGLADESH NUTRITION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-6 rounded-xl bg-zinc-900/75 border border-white/10 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-red-400 font-semibold">
              <Dumbbell className="w-4 h-4" />
              WORKOUT PLANNER &amp; REST TIMER
            </div>
            <h3 className="font-display text-3xl font-bold text-white">
              Beginner, Intermediate &amp; Advanced Schedules
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Follow structured daily and weekly routines across Home Workout, Gym Workout, Calisthenics, Bodybuilding, Strength, Boxing, Weight Loss, and Muscle Building.
            </p>
          </div>
          <button
            onClick={() => onNavigate('planner')}
            className="w-fit px-4 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors"
          >
            Open Workout Planner
          </button>
        </div>

        <div className="p-6 rounded-xl bg-zinc-900/75 border border-white/10 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-red-400 font-semibold">
              <Utensils className="w-4 h-4" />
              BANGLADESH BUDGET NUTRITION (BDT)
            </div>
            <h3 className="font-display text-3xl font-bold text-white">
              High-Protein Meals Calibrated in Taka
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Compare protein efficiency across eggs, chicken, tilapia/rohu fish, beef, masoor dal, chickpeas, soya chunks, milk, and peanuts with daily &amp; monthly BDT budgets.
            </p>
          </div>
          <button
            onClick={() => onNavigate('diet-plans')}
            className="w-fit px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
          >
            Explore BDT Diet Plans
          </button>
        </div>
      </section>
    </div>
  );
};
