import type {IncomingMessage, ServerResponse} from 'node:http';
import {SAMPLES} from '../src/data/samples';
import {AGENT_TOOL_DECLARATIONS} from '../src/server/agentTools';
import {getStorageStatus} from '../src/server/store';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  try {
    const hasKey =
      Boolean(process.env.GEMINI_API_KEY) &&
      process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
    const storage = getStorageStatus();

    return res.status(200).json({
      ok: true,
      liveAiConfigured: hasKey,
      model: 'gemini-4-hydrogen',
      toolsCount: AGENT_TOOL_DECLARATIONS.length,
      categoriesCount: SAMPLES.length,
      storageBackend: storage.backend,
      webhookConfigured: storage.webhookConfigured,
    });
  } catch {
    return res.status(500).json({
      ok: false,
      code: 'HEALTH_ERROR',
      message: 'Unable to check server health.',
    });
  }
}
