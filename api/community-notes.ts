import {
  createCommunityNote,
  listRandomCommunityNotes,
} from '../src/lib/communityRepository.ts';
import { validateCommunityNoteInput } from '../src/lib/communityValidation.ts';

interface ApiRequest {
  method?: string;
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

  if (req.method === 'GET') {
    try {
      const result = await listRandomCommunityNotes(6);
      return res.status(200).json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load community corkboard notes.';
      return res.status(500).json({ error: message });
    }
  }

  if (req.method === 'POST') {
    const parsed = validateCommunityNoteInput(parseJsonBody(req.body));
    if (!parsed.ok) {
      return res.status(400).json({ error: parsed.error });
    }

    try {
      const result = await createCommunityNote(parsed.data);
      return res.status(201).json(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to post note to corkboard.';
      return res.status(500).json({ error: message });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
