import { authenticateUserAccount } from '../../src/lib/authRepository.ts';
import { signSessionToken, validateCredentials } from '../../src/lib/authUtils.ts';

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

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const parsed = validateCredentials(parseJsonBody(req.body));
  if (!parsed.ok) {
    return res.status(400).json({ error: parsed.error });
  }

  const result = await authenticateUserAccount({
    username: parsed.username,
    password: parsed.password,
  });

  if (!result.ok) {
    return res.status(result.status).json({ error: result.error });
  }

  const token = signSessionToken(result.user);
  return res.status(200).json({
    token,
    user: result.user,
  });
}
