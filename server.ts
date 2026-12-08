import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

interface AdminRecord {
  email: string;
  salt: string;
  passwordHash: string;
  tokenVersion: number;
}

export interface StoredProjectInput {
  id?: string;
  categoryTag: string;
  badgeTopLeft: string;
  status: string;
  title: string;
  description: string;
  technologies: string[];
  url: string | null;
  previewImage: string | null;
  previewAlt?: string;
  layoutReversed?: boolean;
  isUserAdded?: boolean;
}

interface PortfolioStore {
  admin: AdminRecord | null;
  customProjects: StoredProjectInput[];
  projectOverrides: Record<string, Partial<StoredProjectInput>>;
  removedProjectIds: string[];
  portraitUrl: string | null;
}

interface TokenPayload {
  email: string;
  tokenVersion: number;
  exp: number;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'portfolio-store.json');

// Session signing key from environment, or secure ephemeral random secret per server instance
const SESSION_SECRET =
  (process.env.PORTFOLIO_SESSION_SECRET && process.env.PORTFOLIO_SESSION_SECRET.trim()) ||
  crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const BUILTIN_PROJECT_IDS = new Set(['hashir-portfolio', 'framestudio', 'ai-video-studio']);
const RESERVED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;
const AUTH_RATE_MAX_ATTEMPTS = 15;
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(req: Request, res: Response): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    authAttempts.set(ip, { count: 1, resetAt: now + AUTH_RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= AUTH_RATE_MAX_ATTEMPTS) {
    res.status(429).json({ error: 'Too many authentication attempts. Please try again later.' });
    return false;
  }
  entry.count += 1;
  return true;
}

function isSafeProjectId(id: string): boolean {
  return (
    id.length > 0 &&
    id.length <= 80 &&
    !RESERVED_KEYS.has(id) &&
    /^[a-zA-Z0-9_-]+$/.test(id)
  );
}

const DEFAULT_STORE: PortfolioStore = {
  admin: null,
  customProjects: [],
  projectOverrides: {},
  removedProjectIds: [],
  portraitUrl: null,
};

function ensureStoreFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf8');
  }
}

function readStore(): PortfolioStore {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortfolioStore>;
    return {
      admin: parsed.admin ?? null,
      customProjects: Array.isArray(parsed.customProjects) ? parsed.customProjects : [],
      projectOverrides:
        parsed.projectOverrides && typeof parsed.projectOverrides === 'object'
          ? parsed.projectOverrides
          : {},
      removedProjectIds: Array.isArray(parsed.removedProjectIds) ? parsed.removedProjectIds : [],
      portraitUrl: typeof parsed.portraitUrl === 'string' ? parsed.portraitUrl : null,
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

function writeStore(nextStore: PortfolioStore): void {
  ensureStoreFile();
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, saltHex?: string): { salt: string; passwordHash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, passwordHash: derived };
}

function verifyPassword(password: string, salt: string, expectedHashHex: string): boolean {
  const candidateHex = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(candidateHex, 'hex');
  const b = Buffer.from(expectedHashHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(payload: TokenPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!safeEqualStrings(signature, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as TokenPayload;
    if (!parsed.email || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) && email.trim().length <= 160;
}

function sanitizeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeImageSource(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Allow safe raster data URLs (explicitly disallow SVG or non-image MIME types)
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 4_500_000 ? trimmed : null;
  }

  // Allow safe local relative paths (reject protocol-relative // or backslash bypasses)
  if (/^\/(?!\/|\\)[^\s"'<>]+$/.test(trimmed) && trimmed.length <= 500) {
    return trimmed;
  }

  return sanitizeExternalUrl(trimmed);
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

function sanitizeTechList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, 48) : ''))
    .filter(Boolean)
    .slice(0, 12);
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const envPassword = process.env.PORTFOLIO_ADMIN_PASSWORD?.trim();
  if (!envPassword) return null;
  const envEmail = process.env.PORTFOLIO_ADMIN_EMAIL?.trim() || 'hashirghouri839@gmail.com';
  return { email: envEmail, password: envPassword };
}

function authenticateRequest(req: Request): { email: string; envManaged: boolean } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;

  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    if (
      payload.email.toLowerCase() === envCreds.email.toLowerCase() &&
      payload.tokenVersion === 0
    ) {
      return { email: envCreds.email, envManaged: true };
    }
    return null;
  }

  const store = readStore();
  if (!store.admin) return null;
  if (
    payload.email.toLowerCase() === store.admin.email.toLowerCase() &&
    payload.tokenVersion === store.admin.tokenVersion
  ) {
    return { email: store.admin.email, envManaged: false };
  }
  return null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = authenticateRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized. Please sign in as admin.' });
    return;
  }
  (req as Request & { adminSession?: { email: string; envManaged: boolean } }).adminSession =
    session;
  next();
}

async function startServer(): Promise<void> {
  ensureStoreFile();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '6mb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    next(err);
  });

  // Public read-only portfolio state (no credentials exposed)
  app.get('/api/portfolio', (_req: Request, res: Response) => {
    const store = readStore();
    res.json({
      customProjects: store.customProjects,
      projectOverrides: store.projectOverrides,
      removedProjectIds: store.removedProjectIds,
      portraitUrl: store.portraitUrl,
    });
  });

  // Admin status check (does not leak email unless authenticated)
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envCreds = getEnvAdminCredentials();
    const store = readStore();
    const configured = Boolean(envCreds || store.admin);
    const session = authenticateRequest(req);

    res.json({
      configured,
      envManaged: Boolean(envCreds),
      authenticated: Boolean(session),
      email: session?.email ?? null,
    });
  });

  // One-time initial admin claim (locked once admin exists or env secret is configured)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req, res)) return;
    const envCreds = getEnvAdminCredentials();
    const store = readStore();
    if (envCreds || store.admin) {
      res.status(409).json({ error: 'Admin account is already configured.' });
      return;
    }

    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const { salt, passwordHash } = hashPassword(password);
    const adminRecord: AdminRecord = {
      email,
      salt,
      passwordHash,
      tokenVersion: 1,
    };

    writeStore({ ...store, admin: adminRecord });

    const token = signToken({
      email: adminRecord.email,
      tokenVersion: adminRecord.tokenVersion,
      exp: Date.now() + TOKEN_TTL_MS,
    });

    res.status(201).json({ token, email: adminRecord.email });
  });

  // Admin sign-in
  app.post('/api/admin/login', (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req, res)) return;
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      const emailOk = safeEqualStrings(email, envCreds.email.toLowerCase());
      const passOk = safeEqualStrings(password, envCreds.password);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = signToken({
        email: envCreds.email,
        tokenVersion: 0,
        exp: Date.now() + TOKEN_TTL_MS,
      });
      res.json({ token, email: envCreds.email, envManaged: true });
      return;
    }

    const store = readStore();
    if (!store.admin) {
      res.status(400).json({ error: 'Admin account has not been set up yet.' });
      return;
    }

    const emailOk = safeEqualStrings(email, store.admin.email.toLowerCase());
    const passOk = verifyPassword(password, store.admin.salt, store.admin.passwordHash);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      email: store.admin.email,
      tokenVersion: store.admin.tokenVersion,
      exp: Date.now() + TOKEN_TTL_MS,
    });
    res.json({ token, email: store.admin.email, envManaged: false });
  });

  // Self-service update of Admin Email & Password
  app.post('/api/admin/credentials', requireAdmin, (req: Request, res: Response) => {
    if (!checkAuthRateLimit(req, res)) return;
    const envCreds = getEnvAdminCredentials();
    if (envCreds) {
      res.status(400).json({
        error:
          'Credentials are currently locked to environment variables (PORTFOLIO_ADMIN_EMAIL / PORTFOLIO_ADMIN_PASSWORD).',
      });
      return;
    }

    const store = readStore();
    if (!store.admin) {
      res.status(400).json({ error: 'No admin account configured.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newEmailRaw = sanitizeText(req.body?.newEmail, 160).toLowerCase();
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!verifyPassword(currentPassword, store.admin.salt, store.admin.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    if (!newEmailRaw && !newPassword) {
      res.status(400).json({ error: 'Enter a new email or a new password to update.' });
      return;
    }

    let nextEmail = store.admin.email;
    if (newEmailRaw) {
      if (!isValidEmail(newEmailRaw)) {
        res.status(400).json({ error: 'Please provide a valid new email address.' });
        return;
      }
      nextEmail = newEmailRaw;
    }

    let nextSalt = store.admin.salt;
    let nextHash = store.admin.passwordHash;
    if (newPassword) {
      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
        return;
      }
      const hashed = hashPassword(newPassword);
      nextSalt = hashed.salt;
      nextHash = hashed.passwordHash;
    }

    const nextVersion = store.admin.tokenVersion + 1;
    const updatedAdmin: AdminRecord = {
      email: nextEmail,
      salt: nextSalt,
      passwordHash: nextHash,
      tokenVersion: nextVersion,
    };

    writeStore({ ...store, admin: updatedAdmin });

    const token = signToken({
      email: updatedAdmin.email,
      tokenVersion: updatedAdmin.tokenVersion,
      exp: Date.now() + TOKEN_TTL_MS,
    });

    res.json({ token, email: updatedAdmin.email });
  });

  // Admin: Add new work item
  app.post('/api/admin/projects', requireAdmin, (req: Request, res: Response) => {
    const title = sanitizeText(req.body?.title, 120);
    const description = sanitizeText(req.body?.description, 1000);
    if (!title || !description) {
      res.status(400).json({ error: 'Project title and description are required.' });
      return;
    }

    const category = sanitizeText(req.body?.category, 60) || 'Web Application';
    const status = sanitizeText(req.body?.status, 40) || 'Completed';
    const technologies = sanitizeTechList(req.body?.technologies);
    const url = sanitizeExternalUrl(req.body?.url);
    const previewImage = sanitizeImageSource(req.body?.previewImage);

    if (req.body?.url && !url) {
      res.status(400).json({ error: 'Project URL must start with http:// or https://.' });
      return;
    }
    if (req.body?.previewImage && !previewImage) {
      res.status(400).json({ error: 'Preview image must be a valid image upload or image URL.' });
      return;
    }

    const store = readStore();
    const newProject: StoredProjectInput = {
      id: `work-${crypto.randomUUID().slice(0, 8)}`,
      categoryTag: category,
      badgeTopLeft: status,
      status,
      title,
      description,
      technologies: technologies.length ? technologies : ['Full-Stack'],
      url,
      previewImage,
      previewAlt: `${title} preview`,
      isUserAdded: true,
    };

    store.customProjects.push(newProject);
    writeStore(store);

    res.status(201).json({ project: newProject });
  });

  // Admin: Update existing project (custom or built-in override)
  app.put('/api/admin/projects/:id', requireAdmin, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 80);
    if (!isSafeProjectId(id)) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }

    const title = sanitizeText(req.body?.title, 120);
    const description = sanitizeText(req.body?.description, 1000);
    const category = sanitizeText(req.body?.category, 60);
    const status = sanitizeText(req.body?.status, 40);
    const technologies = sanitizeTechList(req.body?.technologies);
    const url =
      req.body?.url === null || req.body?.url === ''
        ? null
        : sanitizeExternalUrl(req.body?.url);
    const previewImage =
      req.body?.previewImage === null || req.body?.previewImage === ''
        ? null
        : sanitizeImageSource(req.body?.previewImage);

    if (req.body?.url && url === null) {
      res.status(400).json({ error: 'Project URL must start with http:// or https://.' });
      return;
    }
    if (req.body?.previewImage && previewImage === null) {
      res.status(400).json({ error: 'Invalid preview image format.' });
      return;
    }

    const store = readStore();
    const customIndex = store.customProjects.findIndex((p) => p.id === id);

    if (customIndex !== -1) {
      const existing = store.customProjects[customIndex];
      store.customProjects[customIndex] = {
        ...existing,
        ...(title ? { title, previewAlt: `${title} preview` } : {}),
        ...(description ? { description } : {}),
        ...(category ? { categoryTag: category } : {}),
        ...(status ? { status, badgeTopLeft: status } : {}),
        ...(technologies.length ? { technologies } : {}),
        ...(req.body?.url !== undefined ? { url } : {}),
        ...(req.body?.previewImage !== undefined ? { previewImage } : {}),
      };
      writeStore(store);
      res.json({ updated: store.customProjects[customIndex] });
      return;
    }

    if (!BUILTIN_PROJECT_IDS.has(id)) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const existingOverride = Object.hasOwn(store.projectOverrides, id)
      ? store.projectOverrides[id]
      : {};
    store.projectOverrides[id] = {
      ...existingOverride,
      ...(title ? { title, previewAlt: `${title} preview` } : {}),
      ...(description ? { description } : {}),
      ...(category ? { categoryTag: category } : {}),
      ...(status ? { status, badgeTopLeft: status } : {}),
      ...(technologies.length ? { technologies } : {}),
      ...(req.body?.url !== undefined ? { url } : {}),
      ...(req.body?.previewImage !== undefined ? { previewImage } : {}),
    };
    writeStore(store);
    res.json({ updated: store.projectOverrides[id] });
  });

  // Admin: Delete a custom project or hide a built-in project
  app.delete('/api/admin/projects/:id', requireAdmin, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 80);
    if (!isSafeProjectId(id)) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }

    const store = readStore();
    const customLenBefore = store.customProjects.length;
    store.customProjects = store.customProjects.filter((p) => p.id !== id);

    if (store.customProjects.length === customLenBefore) {
      if (!BUILTIN_PROJECT_IDS.has(id)) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      if (!store.removedProjectIds.includes(id)) {
        store.removedProjectIds.push(id);
      }
      delete store.projectOverrides[id];
    }

    writeStore(store);
    res.json({ removedId: id });
  });

  // Admin: Restore default built-in projects
  app.post('/api/admin/projects/restore-defaults', requireAdmin, (_req: Request, res: Response) => {
    const store = readStore();
    store.removedProjectIds = [];
    store.projectOverrides = {};
    writeStore(store);
    res.json({ restored: true });
  });

  // Admin: Update or clear personal portrait photo
  app.put('/api/admin/portrait', requireAdmin, (req: Request, res: Response) => {
    const raw = req.body?.portraitUrl;
    const sanitized = raw === null || raw === '' ? null : sanitizeImageSource(raw);
    if (raw && !sanitized) {
      res.status(400).json({ error: 'Portrait must be a valid image file or URL.' });
      return;
    }
    const store = readStore();
    store.portraitUrl = sanitized;
    writeStore(store);
    res.json({ portraitUrl: store.portraitUrl });
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
