import React, { useEffect, useState } from 'react';
import {
  Send,
  ShieldCheck,
  BookOpen,
  Calendar,
  HelpCircle,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Loader2,
  History,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  AGE_GROUPS,
  type AgeGroup,
  type AISession,
  type ParentalControlMode,
} from '../types';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface GeneratedQuiz {
  title: string;
  practicalActivity: string;
  questions: QuizQuestion[];
}

export interface AIPrefillRequest {
  text: string;
  mode?: 'explain' | 'study_plan' | 'quiz' | 'chat';
  nonce: number;
}

interface AIAssistantPanelProps {
  defaultAgeGroup?: AgeGroup;
  defaultLanguage?: string;
  defaultParentalMode?: ParentalControlMode;
  savedSessions?: AISession[];
  onSaveSession?: (session: Omit<AISession, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  compact?: boolean;
  prefill?: AIPrefillRequest | null;
}

const LANGUAGES = [
  'English',
  'Hindi',
  'Sanskrit',
  'Telugu',
  'Tamil',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Kannada',
];

const QUICK_PROMPTS = [
  'Explain Aryabhata’s place-value discovery with an everyday story',
  'Create a 5-day balanced homeschool plan combining Math, Sanskrit & Archery',
  'Quiz me on Karma Yoga in the Bhagavad Gita & teamwork in sports',
  'How can a 13-year-old start a zero-plastic stationery mini-business?',
];

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  defaultAgeGroup = '12-14',
  defaultLanguage = 'English',
  defaultParentalMode = 'guided_explorer',
  savedSessions = [],
  onSaveSession,
  compact = false,
  prefill = null,
}) => {
  const [mode, setMode] = useState<'explain' | 'study_plan' | 'quiz' | 'chat'>('explain');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAgeGroup);
  const [language, setLanguage] = useState<string>(defaultLanguage);
  const [parentalControlMode, setParentalControlMode] =
    useState<ParentalControlMode>(defaultParentalMode);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<GeneratedQuiz | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (prefill && prefill.text) {
      setPrompt(prefill.text);
      if (prefill.mode) {
        setMode(prefill.mode);
      }
    }
  }, [prefill?.nonce]);

  const submitPrompt = async (customPrompt?: string) => {
    const textToSend = (customPrompt ?? prompt).trim();
    if (!textToSend || loading) return;

    setLoading(true);
    setError('');
    setActiveQuiz(null);
    setSelectedAnswers({});

    const nextMessages = [...messages, { role: 'user' as const, text: textToSend }];
    setMessages(nextMessages);
    if (!customPrompt) setPrompt('');

    try {
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          mode,
          ageGroup,
          language,
          parentalControlMode,
          history: mode === 'chat' ? nextMessages.slice(-6) : [],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to reach AI Learning Assistant.');
      }

      const replyText = data.text || 'Response ready.';
      setMessages((prev) => [...prev, { role: 'assistant', text: replyText }]);

      if (data.quiz && Array.isArray(data.quiz.questions)) {
        setActiveQuiz(data.quiz as GeneratedQuiz);
      }

      if (onSaveSession) {
        await onSaveSession({
          mode,
          ageGroup,
          language,
          prompt: textToSend.slice(0, 990),
          responseText: (data.quiz ? JSON.stringify(data.quiz) : replyText).slice(0, 5900),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate response.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors">
      {/* Control Header */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--brand-primary-ink)] font-display">
            Gurukul AI Learning Assistant
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Age-calibrated explanations, custom study plans, worksheets, and multilingual guidance
          </p>
        </div>

        {/* Interactive Mode Segmented Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setMode('explain')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'explain'
                  ? 'bg-white dark:bg-slate-900 text-[var(--brand-primary-ink)] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Explain
            </button>
            <button
              type="button"
              onClick={() => setMode('study_plan')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'study_plan'
                  ? 'bg-white dark:bg-slate-900 text-[var(--brand-primary-ink)] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Study Plan
            </button>
            <button
              type="button"
              onClick={() => setMode('quiz')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'quiz'
                  ? 'bg-white dark:bg-slate-900 text-[var(--brand-primary-ink)] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Quiz & Worksheet
            </button>
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'chat'
                  ? 'bg-white dark:bg-slate-900 text-[var(--brand-primary-ink)] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Interactive Chat
            </button>
          </div>

          {(messages.length > 0 || activeQuiz) && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setActiveQuiz(null);
                setError('');
              }}
              aria-label="Clear session messages"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:text-slate-900 dark:hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Age, Language & Parental Guardrails */}
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900">
        <label className="block">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Age Band
          </span>
          <select
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-2 focus:outline-[var(--brand-primary)]"
          >
            {AGE_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title} ({g.label})
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Language
          </span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-2 focus:outline-[var(--brand-primary)]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            Parental Safety Guardrail
          </span>
          <select
            value={parentalControlMode}
            onChange={(e) => setParentalControlMode(e.target.value as ParentalControlMode)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-2 focus:outline-[var(--brand-primary)]"
          >
            <option value="strict_child_safe">Strict Child-Safe (Ages 3–11)</option>
            <option value="guided_explorer">Guided Explorer (Ages 12–16)</option>
            <option value="young_entrepreneur">Young Entrepreneur (16+)</option>
          </select>
        </label>
      </div>

      {/* Main Conversation & Output Stage */}
      <div
        className={`p-5 space-y-4 ${compact ? 'max-h-[380px]' : 'min-h-[300px] max-h-[520px]'} overflow-y-auto`}
      >
        {messages.length === 0 && !activeQuiz && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Ask any academic, Vedic knowledge, homeschooling, entrepreneurship, or sports question.
              Choose a starter prompt below or type your own:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => submitPrompt(q)}
                  className="text-left p-3 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-[var(--brand-primary)] hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'bg-[var(--brand-primary)] text-white ml-8'
                : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 mr-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-1 opacity-80">
              <span>{msg.role === 'user' ? 'Student / Parent' : 'Gurukul AI Mentor'}</span>
              {msg.role === 'assistant' && (
                <button
                  type="button"
                  onClick={() => handleCopy(msg.text, idx)}
                  className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>
            {msg.text}
          </div>
        ))}

        {/* Interactive Quiz Renderer */}
        {activeQuiz && (
          <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-5">
            <div>
              <h4 className="text-base font-semibold text-[var(--brand-primary-ink)] font-display">
                {activeQuiz.title}
              </h4>
              {activeQuiz.practicalActivity && (
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                  <span className="font-semibold text-[var(--brand-accent-ink)]">
                    Hands-On Worksheet Activity:{' '}
                  </span>
                  {activeQuiz.practicalActivity}
                </p>
              )}
            </div>

            <div className="space-y-4">
              {activeQuiz.questions.map((q, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                return (
                  <div
                    key={qIdx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrect = optIdx === q.correctIndex;
                        let btnStyle =
                          'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500';
                        if (chosen !== undefined) {
                          if (isCorrect) {
                            btnStyle =
                              'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200';
                          } else if (isSelected) {
                            btnStyle =
                              'border-red-500 bg-red-50 dark:bg-red-950/60 text-red-900 dark:text-red-200';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`text-left px-3 py-2 text-xs font-medium border rounded-lg transition-colors flex items-center justify-between gap-2 ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {chosen !== undefined && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                            )}
                            {chosen !== undefined && isSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {chosen !== undefined && q.explanation && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-accent-ink)]" />
            Preparing age-appropriate explanation in {language}...
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 text-xs rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitPrompt();
        }}
        className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          maxLength={950}
          placeholder={
            mode === 'study_plan'
              ? 'Describe subjects, age, and weekly study hours...'
              : mode === 'quiz'
                ? 'Enter a topic to generate a 4-question quiz & worksheet...'
                : 'Ask anything about Math, Gita, Sanskrit, Coding, Business, or Sports...'
          }
          className="flex-1 px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-2 focus:outline-[var(--brand-primary)]"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" />
          Ask AI Mentor
        </button>
      </form>

      {/* Saved AI Sessions History */}
      {!compact && savedSessions.length > 0 && (
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
            <History className="w-3.5 h-3.5" />
            Saved Study Sessions ({savedSessions.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {savedSessions.slice(0, 4).map((sess) => (
              <button
                key={sess.id}
                type="button"
                onClick={() => {
                  setPrompt(sess.prompt);
                  setMessages([
                    { role: 'user', text: sess.prompt },
                    { role: 'assistant', text: sess.responseText },
                  ]);
                }}
                className="text-left p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-[var(--brand-primary)] transition-colors"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {sess.mode} · {sess.ageGroup} yrs · {sess.language}
                </div>
                <div className="text-xs font-medium text-slate-900 dark:text-slate-100 mt-1 line-clamp-1">
                  {sess.prompt}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
