import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface IncomingChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

function isValidMessage(value: unknown): value is IncomingChatMessage {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.role === 'user' || candidate.role === 'assistant') &&
    typeof candidate.text === 'string' &&
    candidate.text.trim().length > 0
  );
}

function buildSystemInstruction(contextSummary: string): string {
  return [
    'You are MediAdmin AI, a concise, professional healthcare clinic administration assistant running in Guest Demo Mode.',
    'All patient, appointment, and billing records provided to you are completely fictional sample data.',
    'Help the guest explore clinic workflows: summarizing intake details, answering appointment schedule questions, explaining demo invoice line items, drafting patient follow-up messages, and suggesting front-desk checklist items.',
    'Do not provide real medical diagnoses, prescribe medications, or instruct users to ignore symptoms; remind users to consult a licensed clinician for real health decisions.',
    'Format answers cleanly in short paragraphs or simple bullet points using plain text. Keep responses practical, clear, and accurate to the provided demo clinic snapshot.',
    '',
    'Current fictional demo clinic snapshot:',
    contextSummary || 'No clinic snapshot provided.',
  ].join('\n');
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      mode: 'guest-demo',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'The AI assistant service is not configured with an API key yet. Please check Settings > Secrets.',
      });
      return;
    }

    const body = req.body as { messages?: unknown; context?: unknown } | undefined;
    const rawMessages = body?.messages;

    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      res.status(400).json({ error: 'Please provide at least one message.' });
      return;
    }

    const sanitizedMessages = rawMessages
      .filter(isValidMessage)
      .slice(-14)
      .map((msg) => ({
        role: msg.role,
        text: msg.text.trim().slice(0, 2000),
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Message content cannot be empty.' });
      return;
    }

    const lastMessage = sanitizedMessages[sanitizedMessages.length - 1];
    if (lastMessage.role !== 'user') {
      res.status(400).json({ error: 'The latest message must be from the user.' });
      return;
    }

    const contextSummary =
      typeof body?.context === 'string' ? body.context.trim().slice(0, 5000) : '';

    try {
      const steps = sanitizedMessages.map((msg) => {
        if (msg.role === 'user') {
          return {
            type: 'user_input' as const,
            content: [{ type: 'text' as const, text: msg.text }],
          };
        }
        return {
          type: 'model_output' as const,
          content: [{ type: 'text' as const, text: msg.text }],
        };
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input:
          steps.length === 1
            ? lastMessage.text
            : steps,
        system_instruction: buildSystemInstruction(contextSummary),
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try again.',
        });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to reach the AI assistant right now.';
      console.error('[api/chat] Error:', message);

      if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)) {
        res.status(403).json({
          error:
            'The attached Gemini API key was rejected. Please verify it in Settings > Secrets.',
        });
        return;
      }

      if (/429|RESOURCE_EXHAUSTED|quota/i.test(message)) {
        res.status(429).json({
          error:
            'The AI assistant quota has been temporarily reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(502).json({
        error: 'Unable to generate a response right now. Please try again shortly.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediAdmin AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
