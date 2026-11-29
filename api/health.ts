import type {IncomingMessage, ServerResponse} from 'node:http';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  const hasKey =
    Boolean(process.env.GEMINI_API_KEY) &&
    process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';

  return res.status(200).json({
    ok: true,
    liveAiConfigured: hasKey,
  });
}
