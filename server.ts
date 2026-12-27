import 'dotenv/config';
import express, {type NextFunction, type Request, type Response} from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALLOWED_CONTACT_ICONS,
  DEFAULT_SITE_CONFIG,
  isSafeUrl,
  type ContactIconName,
  type SiteConfig,
  type SupportContact,
} from './src/types/siteConfig.ts';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONFIG_FILE = path.resolve(DATA_DIR, 'site-config.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
const RATE_WINDOW_MS = 15 * 60 * 1000;

interface StoredAuth {
  salt: string;
  hash: string;
}

const sessions = new Map<string, number>();
const loginAttempts = new Map<string, {count: number; resetAt: number}>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, {recursive: true});
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  const tmpPath = `${resolved}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, resolved);
}

function readSiteConfig(): SiteConfig {
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      return DEFAULT_SITE_CONFIG;
    }
    const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) as unknown;
    const validated = validateSiteConfig(raw);
    return validated ?? DEFAULT_SITE_CONFIG;
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

function validateText(value: unknown, maxLen: number, allowEmpty = false): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!allowEmpty && trimmed.length === 0) return null;
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

function validateSiteConfig(input: unknown): SiteConfig | null {
  if (!input || typeof input !== 'object') return null;
  const obj = input as Record<string, unknown>;

  if (typeof obj.desktopAppUrl !== 'string' || !isSafeUrl(obj.desktopAppUrl)) {
    return null;
  }
  if (typeof obj.mobileAppUrl !== 'string' || !isSafeUrl(obj.mobileAppUrl)) {
    return null;
  }
  if (!Array.isArray(obj.contacts) || obj.contacts.length > 20) {
    return null;
  }

  const contacts: SupportContact[] = [];
  for (const item of obj.contacts) {
    if (!item || typeof item !== 'object') return null;
    const c = item as Record<string, unknown>;
    const id = validateText(c.id, 64);
    const title = validateText(c.title, 80);
    const detail = validateText(c.detail, 120);
    const description = validateText(c.description, 200, true);
    const actionLabel = validateText(c.actionLabel, 40);
    const href = validateText(c.href, 500);
    const iconName = c.iconName as ContactIconName;

    if (!id || !title || !detail || description === null || !actionLabel || !href) {
      return null;
    }
    if (!isSafeUrl(href)) return null;
    if (!ALLOWED_CONTACT_ICONS.includes(iconName)) return null;

    contacts.push({
      id,
      title,
      detail,
      description,
      actionLabel,
      href,
      iconName,
    });
  }

  return {
    desktopAppUrl: obj.desktopAppUrl.trim(),
    mobileAppUrl: obj.mobileAppUrl.trim(),
    contacts,
  };
}

function isEnvPasscodeSet(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.length > 0);
}

function readStoredAuth(): StoredAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as Partial<StoredAuth>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {salt: parsed.salt, hash: parsed.hash};
    }
    return null;
  } catch {
    return null;
  }
}

function hashWithSalt(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function safeEqualHex(aHex: string, bHex: string): boolean {
  const a = Buffer.from(aHex, 'hex');
  const b = Buffer.from(bHex, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyPasscode(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0) return false;

  if (isEnvPasscodeSet()) {
    const expectedDigest = crypto
      .createHash('sha256')
      .update(process.env.ADMIN_PASSCODE as string, 'utf8')
      .digest('hex');
    const candidateDigest = crypto
      .createHash('sha256')
      .update(candidate, 'utf8')
      .digest('hex');
    return safeEqualHex(expectedDigest, candidateDigest);
  }

  const stored = readStoredAuth();
  if (!stored) return false;
  const candidateHash = hashWithSalt(candidate, stored.salt);
  return safeEqualHex(stored.hash, candidateHash);
}

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const exp = sessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!isTokenValid(token)) {
    res.status(401).json({error: 'Unauthorized'});
    return;
  }
  next();
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return true;
  }
  return entry.count < MAX_LOGIN_ATTEMPTS;
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, {count: 1, resetAt: now + RATE_WINDOW_MS});
    return;
  }
  entry.count += 1;
}

function clearFailures(ip: string): void {
  loginAttempts.delete(ip);
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({limit: '128kb'}));

  // Production health check endpoints (/health, /healthz, /api/health)
  const handleHealth = (_req: Request, res: Response): void => {
    const isProd = process.env.NODE_ENV === 'production';
    const distIndexExists = fs.existsSync(
      path.resolve(process.cwd(), 'dist', 'index.html'),
    );

    if (isProd && !distIndexExists) {
      res.status(503).json({
        status: 'degraded',
        reason: 'Production build output (dist/index.html) is missing. Run npm run build.',
        uptimeSeconds: Math.floor(process.uptime()),
      });
      return;
    }

    // Verify site configuration loads cleanly
    readSiteConfig();

    res.status(200).json({
      status: 'ok',
      environment: isProd ? 'production' : 'development',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  };

  app.get('/health', handleHealth);
  app.get('/healthz', handleHealth);
  app.get('/api/health', handleHealth);

  // Public site configuration
  app.get('/api/config', (_req, res) => {
    res.json(readSiteConfig());
  });

  // Public auth status metadata (never exposes secrets)
  app.get('/api/admin/status', (req, res) => {
    const mode = isEnvPasscodeSet()
      ? 'env'
      : readStoredAuth()
        ? 'claimed'
        : 'setup_required';
    const authenticated = isTokenValid(extractBearer(req));
    res.json({mode, authenticated});
  });

  // One-time first-run admin passcode setup (locked once claimed or env var set)
  app.post('/api/admin/setup', (req, res) => {
    if (isEnvPasscodeSet() || readStoredAuth()) {
      res.status(409).json({error: 'Admin passcode is already configured.'});
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 4 || passcode.length > 128) {
      res.status(400).json({error: 'Passcode must be between 4 and 128 characters.'});
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashWithSalt(passcode, salt);
    writeJsonAtomic(AUTH_FILE, {salt, hash});

    const token = createSession();
    res.status(201).json({token});
  });

  // Admin passcode verification
  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({error: 'Too many failed attempts. Please wait and try again.'});
      return;
    }

    if (!isEnvPasscodeSet() && !readStoredAuth()) {
      res.status(409).json({error: 'No admin passcode configured yet.'});
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!verifyPasscode(passcode)) {
      recordFailure(ip);
      res.status(401).json({error: 'Invalid admin passcode.'});
      return;
    }

    clearFailures(ip);
    const token = createSession();
    res.json({token});
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearer(req);
    if (token) sessions.delete(token);
    res.json({ok: true});
  });

  // Protected config update
  app.put('/api/config', requireAdmin, (req, res) => {
    const validated = validateSiteConfig(req.body);
    if (!validated) {
      res.status(400).json({
        error: 'Invalid configuration. Please check all URLs (https://, http://, or mailto:) and required fields.',
      });
      return;
    }
    writeJsonAtomic(CONFIG_FILE, validated);
    res.json(validated);
  });

  // Protected reset to defaults
  app.post('/api/config/reset', requireAdmin, (_req, res) => {
    writeJsonAtomic(CONFIG_FILE, DEFAULT_SITE_CONFIG);
    res.json(DEFAULT_SITE_CONFIG);
  });

  // Return clean 404 JSON for unmatched API routes instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API route not found'});
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (!fs.existsSync(indexHtml)) {
        res.status(503).send('Application build missing. Run npm run build before starting.');
        return;
      }
      res.sendFile(indexHtml);
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`AH TRADING server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`Received ${signal}, shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

void startServer();
