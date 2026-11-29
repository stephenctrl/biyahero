import { extractBearerToken, verifySessionToken } from '../src/lib/authUtils.ts';
import {
  createJournalTicket,
  listJournalTickets,
  OwnershipError,
} from '../src/lib/journalRepository.ts';
import { validateJournalTicketInput } from '../src/lib/journalValidation.ts';

interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function parseJsonBody(body: unknown): unknown {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  const token = extractBearerToken(req.headers?.authorization);
  console.log('Secret check:', {
    hasEnv: Boolean(process.env.SESSION_SECRET),
    length: process.env.SESSION_SECRET?.trim().length ?? 0,
    prefix: (process.env.SESSION_SECRET?.trim() || 'FALLBACK').slice(0, 4),
  });
  const session = token ? verifySessionToken(token) : null;
  console.log({ authHeader: req.headers?.authorization, token, session });
  if (!session) {
    return res.status(401).json({ error: 'Sign in required to access account journal.' });
  }

  if (req.method === 'GET') {
    try {
      const result = await listJournalTickets(session.userId);
      return res.status(200).json(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load journal tickets.';
      return res.status(500).json({ error: message });
    }
  }

  if (req.method === 'POST') {
    const parsed = validateJournalTicketInput(parseJsonBody(req.body));
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    try {
      const result = await createJournalTicket(session.userId, parsed.data);
      return res.status(201).json(result);
    } catch (error) {
      if (error instanceof OwnershipError) {
        return res.status(403).json({ error: error.message });
      }
      const message =
        error instanceof Error ? error.message : 'Unable to save journal ticket.';
      return res.status(500).json({ error: message });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
