import { extractBearerToken, verifySessionToken } from '../../src/lib/authUtils.ts';

interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const token = extractBearerToken(
    req.headers?.authorization ?? req.headers?.Authorization
  );
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    return res.status(401).json({ error: 'Sign in required.' });
  }

  return res.status(200).json({
    user: {
      userId: session.userId,
      username: session.username,
    },
  });
}
