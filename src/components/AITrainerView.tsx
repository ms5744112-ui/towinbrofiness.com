import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, User } from 'lucide-react';
import { FitnessLevel } from '../types/fitness';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  level?: FitnessLevel;
  error?: boolean;
}

interface AITrainerViewProps {
  initialPrompt?: string | null;
  defaultLevel?: FitnessLevel;
  defaultGoal?: string;
  onClearInitialPrompt?: () => void;
}

const SUGGESTED_QUESTIONS = [
  'How can I learn pull-ups?',
  'How do I achieve my first muscle-up?',
  'How can I unlock a handstand?',
  'How can I build chest muscles?',
  'What should I train as a beginner?',
  'How can I improve my strength?',
  'What should I eat before training?',
  'How can I recover after workouts?',
];

export const AITrainerView: React.FC<AITrainerViewProps> = ({
  initialPrompt,
  defaultLevel = 'Beginner',
  defaultGoal = 'Build lean muscle, strength & calisthenics skills',
  onClearInitialPrompt,
}) => {
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>(defaultLevel);
  const [goal, setGoal] = useState<string>(defaultGoal);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to TOWIN BRO FITNESS AI Coaching. Select your current training level above and ask me anything about calisthenics skills, barbell strength, workout structure, Bangladesh-budget nutrition, or recovery.',
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
      level: fitnessLevel,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-trainer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          fitnessLevel,
          goal,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Unable to get a response from the AI trainer.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          level: fitnessLevel,
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error reaching AI trainer.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: `AI Trainer Error: ${msg}`,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      const p = initialPrompt;
      onClearInitialPrompt?.();
      void sendMessage(p);
    }
  }, [initialPrompt]);

  const renderFormattedLines = (text: string) => {
    return text.split('\n').map((line, idx) => {
      const clean = line.trim();
      if (!clean) return <div key={idx} className="h-2" />;
      if (clean.startsWith('### ') || clean.startsWith('## ') || clean.startsWith('# ')) {
        return (
          <h4 key={idx} className="font-semibold text-white text-sm mt-3 mb-1">
            {clean.replace(/^#+\s*/, '').replace(/\*\*/g, '')}
          </h4>
        );
      }
      if (clean.startsWith('- ') || clean.startsWith('* ')) {
        return (
          <p key={idx} className="text-sm text-zinc-200 pl-3 leading-relaxed">
            • {clean.slice(2).replace(/\*\*/g, '')}
          </p>
        );
      }
      return (
        <p key={idx} className="text-sm text-zinc-200 leading-relaxed">
          {clean.replace(/\*\*/g, '')}
        </p>
      );
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">Intelligent Coaching</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mt-1">
            AI Personal Fitness Trainer
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-2xl">
            Ask technique, strength, calisthenics, nutrition, or recovery questions tailored to your exact fitness level.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-white/10 rounded-lg">
            {(['Beginner', 'Intermediate', 'Advanced'] as FitnessLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFitnessLevel(lvl)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  fitnessLevel === lvl ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Your goal..."
            aria-label="Training goal"
            className="px-3 py-2 text-xs bg-zinc-900 border border-white/10 rounded-lg text-white w-56 focus:outline-none focus:border-red-500"
          />
        </div>
      </div>

      {/* Quick Prompt Questions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => void sendMessage(q)}
            disabled={loading}
            className="px-3 py-2.5 text-left text-xs font-medium bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 hover:border-red-600/50 rounded-lg text-zinc-200 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Conversation Box */}
      <div className="bg-zinc-900/70 border border-white/10 rounded-xl flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-red-600 text-white'
                    : msg.error
                    ? 'bg-red-950/60 border border-red-500/40 text-red-200'
                    : 'bg-zinc-950 border border-white/10 text-zinc-100'
                }`}
              >
                {msg.level && (
                  <div className="text-[11px] opacity-75 mb-1 font-medium">
                    {msg.role === 'user' ? `Athlete (${msg.level})` : `Coach Response · ${msg.level}`}
                  </div>
                )}
                {msg.role === 'user' ? (
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                ) : (
                  <div className="space-y-1">{renderFormattedLines(msg.text)}</div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-zinc-200" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="px-4 py-3 rounded-xl bg-zinc-950 border border-white/10 text-xs text-zinc-400">
                Preparing your {fitnessLevel} coaching breakdown...
              </div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 sm:p-4 border-t border-white/10 flex items-center gap-2 bg-zinc-950/70 rounded-b-xl"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask your AI coach (${fitnessLevel} level)...`}
            className="flex-1 px-4 py-2.5 text-sm bg-zinc-900 border border-white/10 rounded-lg text-white placeholder:text-zinc-500 focus:outline-none focus:border-red-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Ask Coach
          </button>
        </form>
      </div>
    </div>
  );
};
