import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '64kb' }));

const ALLOWED_MODES = ['explain', 'study_plan', 'quiz', 'chat'] as const;
const ALLOWED_AGE_GROUPS = ['3-5', '6-8', '9-11', '12-14', '15-18', '18+'] as const;
const ALLOWED_CONTROLS = ['strict_child_safe', 'guided_explorer', 'young_entrepreneur'] as const;
const ALLOWED_LANGUAGES = [
  'English',
  'Hindi',
  'Sanskrit',
  'Telugu',
  'Tamil',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Kannada',
] as const;

type AIMode = (typeof ALLOWED_MODES)[number];
type AgeGroup = (typeof ALLOWED_AGE_GROUPS)[number];
type ParentalControl = (typeof ALLOWED_CONTROLS)[number];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(
  mode: AIMode,
  ageGroup: AgeGroup,
  language: string,
  parentalControlMode: ParentalControl
): string {
  const safetyDirective =
    parentalControlMode === 'strict_child_safe'
      ? 'STRICT CHILD-SAFE MODE: Keep vocabulary warm, gentle, strictly age-appropriate, free of violence, politics, or adult themes. Always encourage curiosity and family/teacher discussion.'
      : parentalControlMode === 'guided_explorer'
        ? 'GUIDED EXPLORER MODE: Maintain educational rigor, historical accuracy, critical thinking prompts, and respectful presentation of Indian and global knowledge systems.'
        : 'YOUNG ENTREPRENEUR MODE: Encourage practical problem solving, ethical business thinking, leadership, and real-world project execution suitable for older youth.';

  const ageDirective: Record<AgeGroup, string> = {
    '3-5': 'Learner is 3–5 years old (Early Childhood). Use very simple sentences, playful analogies, sensory stories, and 1-minute activities.',
    '6-8': 'Learner is 6–8 years old (Foundation). Use friendly stories, everyday Indian household/nature examples, and short encouraging questions.',
    '9-11': 'Learner is 9–11 years old (Preparatory). Use clear explanations, relatable school/sports/story examples, and mini experiments.',
    '12-14': 'Learner is 12–14 years old (Middle School). Use structured concepts, historical context, analytical reasoning, and practical challenges.',
    '15-18': 'Learner is 15–18 years old (Secondary). Use depth, rigor, interdisciplinary links between modern STEM and Indian knowledge systems, and career relevance.',
    '18+': 'Learner is 18+ years old (Young Entrepreneurs). Focus on venture execution, leadership, systems thinking, and applied mastery.',
  };

  const modeDirective: Record<AIMode, string> = {
    explain:
      'Explain the concept clearly in plain structured sections: (1) Simple Meaning, (2) Story or Practical Indian Example, (3) Connection to Modern Life or Heritage, (4) One Question to Think About.',
    study_plan:
      'Create a realistic, balanced weekly study and holistic growth plan integrating academics, Sanskrit/values, physical fitness, and a hands-on project.',
    quiz:
      'Generate a thoughtful, encouraging practice worksheet and quiz with clear questions, hints, and an answer key that rewards understanding rather than rote memorization.',
    chat:
      'Respond as an encouraging, Socratic Gurukul Acharya and modern mentor. Ask one thoughtful follow-up question to deepen understanding.',
  };

  return [
    'You are the Gurukul AI Learning Mentor.',
    `Respond primarily in ${language}. If the language is Hindi, Sanskrit, Telugu, Tamil, Marathi, Bengali, Gujarati, or Kannada, write naturally in that language with clear transliteration or key English terms in parentheses where helpful.`,
    ageDirective[ageGroup],
    safetyDirective,
    modeDirective[mode],
    'Keep responses concise (under 400 words), accurate, respectful, and strictly educational.',
  ].join('\n');
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'bharat-gurukul-360' });
});

app.post('/api/ai/assistant', async (req, res) => {
  try {
    const body = req.body ?? {};
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const mode = ALLOWED_MODES.includes(body.mode) ? (body.mode as AIMode) : 'explain';
    const ageGroup = ALLOWED_AGE_GROUPS.includes(body.ageGroup) ? (body.ageGroup as AgeGroup) : '12-14';
    const language = ALLOWED_LANGUAGES.includes(body.language) ? String(body.language) : 'English';
    const parentalControlMode = ALLOWED_CONTROLS.includes(body.parentalControlMode)
      ? (body.parentalControlMode as ParentalControl)
      : 'guided_explorer';
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!prompt || prompt.length > 1000) {
      res.status(400).json({ error: 'Please provide a question or topic between 1 and 1000 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const systemInstruction = buildSystemInstruction(mode, ageGroup, language, parentalControlMode);

    if (mode === 'quiz') {
      const quizResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a 4-question interactive quiz and 1 practical worksheet activity on: ${prompt}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              practicalActivity: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const raw = (quizResponse.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json({
        mode,
        text: `Generated quiz: ${parsed.title || prompt}`,
        quiz: parsed,
      });
      return;
    }

    const contextMessages = history
      .filter(
        (m: unknown): m is { role: string; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          typeof (m as { role?: unknown }).role === 'string' &&
          typeof (m as { text?: unknown }).text === 'string'
      )
      .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.text.slice(0, 500)}`)
      .join('\n');

    const fullContents = contextMessages
      ? `${contextMessages}\nStudent: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: fullContents,
      config: {
        systemInstruction,
      },
    });

    res.json({
      mode,
      text: response.text ?? 'I could not generate a response for that topic. Please try rephrasing.',
    });
  } catch (err) {
    console.error('AI Assistant Error:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Unable to reach the AI Learning Assistant right now.',
    });
  }
});

async function startServer() {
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
