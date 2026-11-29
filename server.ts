import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  authenticateUserAccount,
  registerUserAccount,
} from './src/lib/authRepository.ts';
import {
  extractBearerToken,
  signSessionToken,
  validateCredentials,
  verifySessionToken,
} from './src/lib/authUtils.ts';
import type { AuthSessionPayload } from './src/lib/authUtils.ts';
import {
  createCheckIn,
  createJournalTicket,
  deleteCheckIn,
  deleteJournalTicket,
  listCheckIns,
  listJournalTickets,
  OwnershipError,
} from './src/lib/journalRepository.ts';
import {
  validateCheckInInput,
  validateJournalTicketInput,
} from './src/lib/journalValidation.ts';
import {
  createCommunityNote,
  createCommunityPin,
  listRandomCommunityNotes,
  listRecentCommunityPins,
} from './src/lib/communityRepository.ts';
import {
  validateCommunityNoteInput,
  validateCommunityPinInput,
} from './src/lib/communityValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface AuthenticatedRequest extends Request {
  authUser?: AuthSessionPayload;
}

function requireUserAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const token = extractBearerToken(req.headers.authorization);
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  req.authUser = session;
  next();
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const parsed = validateCredentials(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const result = await registerUserAccount({
      username: parsed.username,
      password: parsed.password,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signSessionToken(result.user);
    res.status(201).json({ token, user: result.user });
  });

  app.post('/api/auth/login', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const parsed = validateCredentials(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const result = await authenticateUserAccount({
      username: parsed.username,
      password: parsed.password,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signSessionToken(result.user);
    res.status(200).json({ token, user: result.user });
  });

  app.get('/api/auth/me', requireUserAuth, (req: AuthenticatedRequest, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      user: {
        userId: req.authUser!.userId,
        username: req.authUser!.username,
      },
    });
  });

  // Journal tickets API (user-isolated via verified Bearer session)
  app.get(
    '/api/journal-tickets',
    requireUserAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        res.setHeader('Cache-Control', 'no-store');
        const result = await listJournalTickets(req.authUser!.userId);
        res.json(result);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to load journal tickets.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/journal-tickets',
    requireUserAuth,
    async (req: AuthenticatedRequest, res) => {
      const parsed = validateJournalTicketInput(req.body);
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }

      try {
        res.setHeader('Cache-Control', 'no-store');
        const result = await createJournalTicket(
          req.authUser!.userId,
          parsed.data
        );
        res.status(201).json(result);
      } catch (error) {
        if (error instanceof OwnershipError) {
          res.status(403).json({ error: error.message });
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to save journal ticket.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/journal-tickets/:id',
    requireUserAuth,
    async (req: AuthenticatedRequest, res) => {
      const id = req.params.id?.trim();
      if (!id) {
        res.status(400).json({ error: 'Ticket ID is required.' });
        return;
      }

      try {
        res.setHeader('Cache-Control', 'no-store');
        const result = await deleteJournalTicket(req.authUser!.userId, id);
        res.json(result);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to delete journal ticket.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Check-ins API (user-isolated via verified Bearer session)
  app.get(
    '/api/check-ins',
    requireUserAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        res.setHeader('Cache-Control', 'no-store');
        const result = await listCheckIns(req.authUser!.userId);
        res.json(result);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to load check-in history.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/check-ins',
    requireUserAuth,
    async (req: AuthenticatedRequest, res) => {
      const parsed = validateCheckInInput(req.body);
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }

      try {
        res.setHeader('Cache-Control', 'no-store');
        const result = await createCheckIn(req.authUser!.userId, parsed.data);
        res.status(201).json(result);
      } catch (error) {
        if (error instanceof OwnershipError) {
          res.status(403).json({ error: error.message });
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to save check-in entry.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/check-ins/:id',
    requireUserAuth,
    async (req: AuthenticatedRequest, res) => {
      const id = req.params.id?.trim();
      if (!id) {
        res.status(400).json({ error: 'Check-in ID is required.' });
        return;
      }

      try {
        res.setHeader('Cache-Control', 'no-store');
        const result = await deleteCheckIn(req.authUser!.userId, id);
        res.json(result);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Unable to delete check-in entry.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Public Community Image Pinboard API
  app.get('/api/community-pins', async (_req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const result = await listRecentCommunityPins(4);
      res.json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load community pinboard.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/community-pins', async (req, res) => {
    const parsed = validateCommunityPinInput(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    try {
      res.setHeader('Cache-Control', 'no-store');
      const result = await createCommunityPin(parsed.data);
      res.status(201).json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to post photo to pinboard.';
      res.status(500).json({ error: message });
    }
  });

  // Public Community Corkboard Notes API (randomized per request)
  app.get('/api/community-notes', async (_req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const result = await listRandomCommunityNotes(6);
      res.json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load community corkboard notes.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/community-notes', async (req, res) => {
    const parsed = validateCommunityNoteInput(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    try {
      res.setHeader('Cache-Control', 'no-store');
      const result = await createCommunityNote(parsed.data);
      res.status(201).json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to post note to corkboard.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
