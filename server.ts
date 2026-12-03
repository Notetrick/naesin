import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const BACKUP_FILE = path.join(DATA_DIR, 'progress-backup.json');

interface StoredBackupEnvelope {
  savedAt: string;
  state: Record<string, unknown>;
}

async function readBackupFile(): Promise<StoredBackupEnvelope | null> {
  try {
    const raw = await fs.readFile(BACKUP_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoredBackupEnvelope;
    if (parsed && typeof parsed === 'object' && parsed.state && typeof parsed.state === 'object') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeBackupFile(state: Record<string, unknown>): Promise<StoredBackupEnvelope> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const envelope: StoredBackupEnvelope = {
    savedAt: new Date().toISOString(),
    state,
  };
  const tmpFile = `${BACKUP_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(envelope, null, 2), 'utf-8');
  await fs.rename(tmpFile, BACKUP_FILE);
  return envelope;
}

async function startServer() {
  const app = express();

  app.get('/api/progress-backup', async (_req, res) => {
    const envelope = await readBackupFile();
    if (!envelope) {
      res.json({ exists: false });
      return;
    }
    res.json({
      exists: true,
      savedAt: envelope.savedAt,
      state: envelope.state,
    });
  });

  app.post('/api/progress-backup', express.json({ limit: '5mb' }), async (req, res) => {
    const body = req.body as { state?: unknown } | undefined;
    const state = body && typeof body === 'object' && 'state' in body ? body.state : body;

    if (
      !state ||
      typeof state !== 'object' ||
      !('progressBySubject' in state) ||
      typeof (state as { progressBySubject?: unknown }).progressBySubject !== 'object'
    ) {
      res.status(400).json({ ok: false, error: 'Invalid progress backup payload' });
      return;
    }

    try {
      const envelope = await writeBackupFile(state as Record<string, unknown>);
      res.json({ ok: true, savedAt: envelope.savedAt });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to write progress backup' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
