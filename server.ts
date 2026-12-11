import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_EXERCISES } from './src/data/exercises.ts';
import { INITIAL_TRAINERS } from './src/data/trainers.ts';
import { INITIAL_FOODS } from './src/data/nutrition.ts';
import { INITIAL_WORKOUT_PLANS } from './src/data/workouts.ts';
import type {
  ExerciseItem,
  FoodItem,
  SiteContent,
  TrainerProfile,
  UserProfile,
  WorkoutLogEntry,
  WorkoutPlan,
} from './src/types/fitness.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface AppStore {
  exercises: ExerciseItem[];
  trainers: TrainerProfile[];
  foods: FoodItem[];
  workoutPlans: WorkoutPlan[];
  siteContent: SiteContent;
  users: StoredUser[];
  contactMessages: ContactMessage[];
  adminCredentialHash: string | null;
}

const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'TOWIN BRO FITNESS',
  tagline: 'Premium 3D Virtual Gym & AI Training Studio',
  heroTitle: 'Step Inside the Future of Strength & Calisthenics',
  heroSubtitle:
    'Walk our interactive 3D Dhaka flagship gym, learn biomechanics directly from 3D human coaches, train with Gemini-powered coaching, and optimize your nutrition in Bangladeshi Taka.',
  location: 'Segun Bagicha, Dhaka, Bangladesh',
  email: 'towinbro52@gmail.com',
  phone: '+8801345772881',
  announcement: 'Live 3D Flagship Gym · Calisthenics, Powerlifting, Boxing & Recovery Zones Open 24/7',
};

function ensureStore(): AppStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: AppStore = {
      exercises: INITIAL_EXERCISES,
      trainers: INITIAL_TRAINERS,
      foods: INITIAL_FOODS,
      workoutPlans: INITIAL_WORKOUT_PLANS,
      siteContent: DEFAULT_SITE_CONTENT,
      users: [],
      contactMessages: [],
      adminCredentialHash: null,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AppStore>;
    return {
      exercises: Array.isArray(parsed.exercises) ? parsed.exercises : INITIAL_EXERCISES,
      trainers: Array.isArray(parsed.trainers) ? parsed.trainers : INITIAL_TRAINERS,
      foods: Array.isArray(parsed.foods) ? parsed.foods : INITIAL_FOODS,
      workoutPlans: Array.isArray(parsed.workoutPlans) ? parsed.workoutPlans : INITIAL_WORKOUT_PLANS,
      siteContent: parsed.siteContent ?? DEFAULT_SITE_CONTENT,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
      adminCredentialHash: typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
  } catch {
    const fallback: AppStore = {
      exercises: INITIAL_EXERCISES,
      trainers: INITIAL_TRAINERS,
      foods: INITIAL_FOODS,
      workoutPlans: INITIAL_WORKOUT_PLANS,
      siteContent: DEFAULT_SITE_CONTENT,
      users: [],
      contactMessages: [],
      adminCredentialHash: null,
    };
    return fallback;
  }
}

let store: AppStore = ensureStore();

function saveStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

interface TokenPayload {
  sub: string;
  role: 'user' | 'admin';
  email?: string;
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  authPayload?: TokenPayload;
}

function requireUser(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'user') {
    res.status(401).json({ error: 'Invalid or expired user session' });
    return;
  }
  req.authPayload = payload;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required' });
    return;
  }
  req.authPayload = payload;
  next();
}

function toSafeUser(user: StoredUser): UserProfile {
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // ==================== PUBLIC CATALOG ====================
  app.get('/api/catalog', (_req, res) => {
    res.json({
      exercises: store.exercises,
      trainers: store.trainers,
      foods: store.foods,
      workoutPlans: store.workoutPlans,
      siteContent: store.siteContent,
    });
  });

  // ==================== AI PERSONAL TRAINER ====================
  app.post('/api/ai-trainer', async (req, res) => {
    try {
      const { message, fitnessLevel, goal, history } = req.body as {
        message?: unknown;
        fitnessLevel?: unknown;
        goal?: unknown;
        history?: Array<{ role?: string; text?: string }>;
      };

      if (typeof message !== 'string' || message.trim().length === 0 || message.length > 2000) {
        res.status(400).json({ error: 'Please provide a valid question under 2000 characters.' });
        return;
      }

      const level =
        fitnessLevel === 'Beginner' || fitnessLevel === 'Intermediate' || fitnessLevel === 'Advanced'
          ? fitnessLevel
          : 'Beginner';
      const userGoal = typeof goal === 'string' && goal.trim().length > 0 ? goal.trim().slice(0, 120) : 'Overall strength & physique';

      const ai = getGeminiClient();

      const systemInstruction = `You are the official AI Personal Fitness Trainer for TOWIN BRO FITNESS (located in Segun Bagicha, Dhaka, Bangladesh).
Your coaching covers calisthenics (pull-ups, muscle-ups, handstands, planche, levers, human flag, dips), strength & barbell training (bench press, squats, deadlifts, hypertrophy), boxing conditioning, and practical Bangladesh-friendly nutrition (BDT affordable foods like eggs, dal, chicken, tilapia/rohu fish, rice, ruti, soya chunks, peanuts, milk).

Selected Athlete Level: ${level}
Athlete Primary Goal: ${userGoal}

Format every answer clearly with concise, structured headings tailored to a ${level} athlete:
1. Direct Coaching Answer & Form Technique
2. ${level} Workout Recommendation (exact sets, reps/holds, and rest periods)
3. Nutrition & Recovery Guidance (including practical Bangladesh food options when relevant)
4. Safety Note & Next Progression Step

Keep tone authoritative, encouraging, practical, and free of filler.`;

      const conversationContext = Array.isArray(history)
        ? history
            .slice(-6)
            .filter((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'assistant'))
            .map((m) => `${m.role === 'user' ? 'Athlete' : 'Coach'}: ${m.text!.slice(0, 800)}`)
            .join('\n')
        : '';

      const promptText = conversationContext
        ? `Previous Context:\n${conversationContext}\n\nCurrent Athlete Question (${level}): ${message.trim()}`
        : message.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The AI coach returned an empty response. Please try again.' });
        return;
      }

      res.json({ reply, level });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach AI trainer service.';
      console.error('AI Trainer error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // ==================== USER AUTH & PROFILE ====================
  app.post('/api/auth/register', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const age = Number(body.age) || 24;
    const heightCm = Number(body.heightCm) || 172;
    const weightKg = Number(body.weightKg) || 70;
    const fitnessLevel =
      body.fitnessLevel === 'Beginner' || body.fitnessLevel === 'Intermediate' || body.fitnessLevel === 'Advanced'
        ? body.fitnessLevel
        : 'Beginner';
    const fitnessGoal =
      typeof body.fitnessGoal === 'string' && body.fitnessGoal.trim()
        ? body.fitnessGoal.trim().slice(0, 140)
        : 'Build strength & master calisthenics';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    if (store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const newUser: StoredUser = {
      id: `usr_${crypto.randomBytes(8).toString('hex')}`,
      name,
      email,
      passwordHash: hashPassword(password),
      age: Math.min(95, Math.max(12, age)),
      heightCm: Math.min(240, Math.max(110, heightCm)),
      weightKg: Math.min(260, Math.max(30, weightKg)),
      fitnessLevel,
      fitnessGoal,
      createdAt: nowIso,
      workoutHistory: [],
      weightHistory: [{ date: nowIso.slice(0, 10), weightKg: Math.min(260, Math.max(30, weightKg)), note: 'Starting weight' }],
    };

    store.users.push(newUser);
    saveStore();

    const token = signToken({ sub: newUser.id, role: 'user', email: newUser.email });
    res.status(201).json({ token, user: toSafeUser(newUser) });
  });

  app.post('/api/auth/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const user = store.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({ sub: user.id, role: 'user', email: user.email });
    res.json({ token, user: toSafeUser(user) });
  });

  app.get('/api/auth/me', requireUser, (req: AuthedRequest, res) => {
    const user = store.users.find((u) => u.id === req.authPayload?.sub);
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    res.json({ user: toSafeUser(user) });
  });

  app.put('/api/profile', requireUser, (req: AuthedRequest, res) => {
    const user = store.users.find((u) => u.id === req.authPayload?.sub);
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    if (typeof body.name === 'string' && body.name.trim().length >= 2) {
      user.name = body.name.trim().slice(0, 80);
    }
    if (body.age !== undefined && !Number.isNaN(Number(body.age))) {
      user.age = Math.min(95, Math.max(12, Number(body.age)));
    }
    if (body.heightCm !== undefined && !Number.isNaN(Number(body.heightCm))) {
      user.heightCm = Math.min(240, Math.max(110, Number(body.heightCm)));
    }
    if (body.weightKg !== undefined && !Number.isNaN(Number(body.weightKg))) {
      const nextWeight = Math.min(260, Math.max(30, Number(body.weightKg)));
      if (nextWeight !== user.weightKg) {
        user.weightHistory.push({
          date: new Date().toISOString().slice(0, 10),
          weightKg: nextWeight,
          note: 'Profile update',
        });
      }
      user.weightKg = nextWeight;
    }
    if (
      body.fitnessLevel === 'Beginner' ||
      body.fitnessLevel === 'Intermediate' ||
      body.fitnessLevel === 'Advanced'
    ) {
      user.fitnessLevel = body.fitnessLevel;
    }
    if (typeof body.fitnessGoal === 'string' && body.fitnessGoal.trim()) {
      user.fitnessGoal = body.fitnessGoal.trim().slice(0, 140);
    }
    saveStore();
    res.json({ user: toSafeUser(user) });
  });

  app.post('/api/workouts/log', requireUser, (req: AuthedRequest, res) => {
    const user = store.users.find((u) => u.id === req.authPayload?.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const entry: WorkoutLogEntry = {
      id: `log_${crypto.randomBytes(6).toString('hex')}`,
      planId: typeof body.planId === 'string' ? body.planId : 'custom',
      title: typeof body.title === 'string' ? body.title.slice(0, 120) : 'Training Session',
      category: typeof body.category === 'string' ? body.category.slice(0, 60) : 'Gym Workout',
      date: typeof body.date === 'string' ? body.date.slice(0, 30) : new Date().toISOString().slice(0, 10),
      durationMinutes: Math.max(1, Math.min(300, Number(body.durationMinutes) || 45)),
      completedExercises: Math.max(0, Number(body.completedExercises) || 1),
      totalExercises: Math.max(1, Number(body.totalExercises) || 1),
      totalSetsCompleted: Math.max(0, Number(body.totalSetsCompleted) || 1),
    };
    user.workoutHistory.unshift(entry);
    user.workoutHistory = user.workoutHistory.slice(0, 200);
    saveStore();
    res.status(201).json({ entry, user: toSafeUser(user) });
  });

  app.post('/api/progress/weight', requireUser, (req: AuthedRequest, res) => {
    const user = store.users.find((u) => u.id === req.authPayload?.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const weightKg = Number(body.weightKg);
    if (Number.isNaN(weightKg) || weightKg < 30 || weightKg > 260) {
      res.status(400).json({ error: 'Enter a valid weight between 30 and 260 kg.' });
      return;
    }
    const date = typeof body.date === 'string' && body.date.trim() ? body.date.trim().slice(0, 10) : new Date().toISOString().slice(0, 10);
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 80) : undefined;
    user.weightKg = weightKg;
    user.weightHistory.push({ date, weightKg, note });
    user.weightHistory = user.weightHistory.slice(-100);
    saveStore();
    res.status(201).json({ user: toSafeUser(user) });
  });

  // ==================== CONTACT FORM ====================
  app.post('/api/contact', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : 'General Inquiry';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 5) {
      res.status(400).json({ error: 'Please complete your name, valid email, and message.' });
      return;
    }
    const item: ContactMessage = {
      id: `msg_${crypto.randomBytes(6).toString('hex')}`,
      name: name.slice(0, 80),
      email: email.slice(0, 120),
      subject: subject.slice(0, 120),
      message: message.slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    store.contactMessages.unshift(item);
    store.contactMessages = store.contactMessages.slice(0, 200);
    saveStore();
    res.status(201).json({ ok: true, id: item.id });
  });

  // ==================== ADMIN AUTH & MANAGEMENT ====================
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    const configured = envPasscode.length > 0 || Boolean(store.adminCredentialHash);
    res.json({
      configured,
      needsSetup: !configured,
      mode: envPasscode.length > 0 ? 'env' : store.adminCredentialHash ? 'claimed' : 'unclaimed',
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    if (envPasscode.length > 0 || store.adminCredentialHash) {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }
    store.adminCredentialHash = hashPassword(password);
    saveStore();
    const token = signToken({ sub: 'admin', role: 'admin' });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();

    if (envPasscode.length > 0) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
      const token = signToken({ sub: 'admin', role: 'admin' });
      res.json({ token });
      return;
    }

    if (!store.adminCredentialHash) {
      res.status(400).json({ error: 'Admin password has not been claimed yet.' });
      return;
    }

    if (!verifyPassword(password, store.adminCredentialHash)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    const token = signToken({ sub: 'admin', role: 'admin' });
    res.json({ token });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      users: store.users.map(toSafeUser),
      contactMessages: store.contactMessages,
      counts: {
        exercises: store.exercises.length,
        trainers: store.trainers.length,
        workoutPlans: store.workoutPlans.length,
        foods: store.foods.length,
        users: store.users.length,
      },
    });
  });

  app.post('/api/admin/exercises', requireAdmin, (req, res) => {
    const item = req.body as ExerciseItem;
    if (!item || typeof item.name !== 'string' || !item.name.trim()) {
      res.status(400).json({ error: 'Exercise name is required.' });
      return;
    }
    const created: ExerciseItem = {
      ...item,
      id: item.id && item.id.trim() ? item.id.trim() : `ex_${crypto.randomBytes(4).toString('hex')}`,
    };
    store.exercises.push(created);
    saveStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/exercises/:id', requireAdmin, (req, res) => {
    const idx = store.exercises.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Exercise not found.' });
      return;
    }
    store.exercises[idx] = { ...store.exercises[idx], ...(req.body as Partial<ExerciseItem>), id: req.params.id };
    saveStore();
    res.json(store.exercises[idx]);
  });

  app.delete('/api/admin/exercises/:id', requireAdmin, (req, res) => {
    const before = store.exercises.length;
    store.exercises = store.exercises.filter((e) => e.id !== req.params.id);
    if (store.exercises.length === before) {
      res.status(404).json({ error: 'Exercise not found.' });
      return;
    }
    saveStore();
    res.json({ ok: true });
  });

  app.put('/api/admin/trainers/:id', requireAdmin, (req, res) => {
    const idx = store.trainers.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Trainer not found.' });
      return;
    }
    store.trainers[idx] = { ...store.trainers[idx], ...(req.body as Partial<TrainerProfile>), id: req.params.id };
    saveStore();
    res.json(store.trainers[idx]);
  });

  app.post('/api/admin/workout-plans', requireAdmin, (req, res) => {
    const plan = req.body as WorkoutPlan;
    if (!plan || typeof plan.title !== 'string' || !plan.title.trim()) {
      res.status(400).json({ error: 'Workout plan title is required.' });
      return;
    }
    const created: WorkoutPlan = {
      ...plan,
      id: plan.id && plan.id.trim() ? plan.id.trim() : `plan_${crypto.randomBytes(4).toString('hex')}`,
    };
    store.workoutPlans.push(created);
    saveStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/workout-plans/:id', requireAdmin, (req, res) => {
    const idx = store.workoutPlans.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Workout plan not found.' });
      return;
    }
    store.workoutPlans[idx] = { ...store.workoutPlans[idx], ...(req.body as Partial<WorkoutPlan>), id: req.params.id };
    saveStore();
    res.json(store.workoutPlans[idx]);
  });

  app.delete('/api/admin/workout-plans/:id', requireAdmin, (req, res) => {
    store.workoutPlans = store.workoutPlans.filter((p) => p.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.post('/api/admin/nutrition', requireAdmin, (req, res) => {
    const food = req.body as FoodItem;
    if (!food || typeof food.name !== 'string' || !food.name.trim()) {
      res.status(400).json({ error: 'Food name is required.' });
      return;
    }
    const created: FoodItem = {
      ...food,
      id: food.id && food.id.trim() ? food.id.trim() : `food_${crypto.randomBytes(4).toString('hex')}`,
    };
    store.foods.push(created);
    saveStore();
    res.status(201).json(created);
  });

  app.put('/api/admin/nutrition/:id', requireAdmin, (req, res) => {
    const idx = store.foods.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Food item not found.' });
      return;
    }
    store.foods[idx] = { ...store.foods[idx], ...(req.body as Partial<FoodItem>), id: req.params.id };
    saveStore();
    res.json(store.foods[idx]);
  });

  app.delete('/api/admin/nutrition/:id', requireAdmin, (req, res) => {
    store.foods = store.foods.filter((f) => f.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  app.put('/api/admin/content', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Partial<SiteContent>;
    const nextContent: SiteContent = { ...store.siteContent };
    if (typeof body.brandName === 'string' && body.brandName.trim()) {
      nextContent.brandName = body.brandName.trim().slice(0, 80);
    }
    if (typeof body.tagline === 'string' && body.tagline.trim()) {
      nextContent.tagline = body.tagline.trim().slice(0, 140);
    }
    if (typeof body.heroTitle === 'string' && body.heroTitle.trim()) {
      nextContent.heroTitle = body.heroTitle.trim().slice(0, 180);
    }
    if (typeof body.heroSubtitle === 'string' && body.heroSubtitle.trim()) {
      nextContent.heroSubtitle = body.heroSubtitle.trim().slice(0, 400);
    }
    if (typeof body.location === 'string' && body.location.trim()) {
      nextContent.location = body.location.trim().slice(0, 120);
    }
    if (typeof body.email === 'string' && body.email.trim()) {
      nextContent.email = body.email.trim().slice(0, 120);
    }
    if (typeof body.phone === 'string' && body.phone.trim()) {
      nextContent.phone = body.phone.trim().slice(0, 40);
    }
    if (typeof body.announcement === 'string') {
      nextContent.announcement = body.announcement.trim().slice(0, 200);
    }
    store.siteContent = nextContent;
    saveStore();
    res.json(store.siteContent);
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
    store.users = store.users.filter((u) => u.id !== req.params.id);
    saveStore();
    res.json({ ok: true });
  });

  // ==================== VITE / STATIC SERVING ====================
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOWIN BRO FITNESS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
