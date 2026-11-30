import { extractBearerToken, verifySessionToken } from '../../src/lib/authUtils.ts';
import { deleteJournalTicket } from '../../src/lib/journalRepository.ts';

interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'DELETE') {
    res.setHeader('Allow', 'DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const token = extractBearerToken(
    req.headers?.authorization ?? req.headers?.Authorization
  );
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    return res.status(401).json({ error: 'Sign in required.' });
  }

  const rawId = req.query?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  if (!id || !id.trim()) {
    return res.status(400).json({ error: 'Ticket ID is required.' });
  }

  try {
    const result = await deleteJournalTicket(session.userId, id.trim());
    return res.status(200).json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to delete journal ticket.';
    return res.status(500).json({ error: message });
  }
}
