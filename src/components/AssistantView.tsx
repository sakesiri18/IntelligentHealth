import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import { buildClinicContextSummary } from '../data/demoData';
import type { ChatMessage, ClinicDemoState } from '../types/clinic';

interface AssistantViewProps {
  state: ClinicDemoState;
  onAppendMessages: (messages: ChatMessage[]) => void;
  onClearChat: () => void;
}

const STARTER_PROMPTS = [
  'Summarize today’s appointments and check-in status.',
  'Which sample invoices are pending or overdue right now?',
  'Draft a polite appointment reminder for Samuel Brooks.',
  'Outline a front-desk intake checklist for Nadia Al-Mansoor.',
];

export function AssistantView({
  state,
  onAppendMessages,
  onClearChat,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [state.chatMessages.length, isSending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setErrorMessage('');
    setInput('');
    setIsSending(true);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onAppendMessages([userMsg]);

    try {
      const historyPayload = [...state.chatMessages, userMsg].slice(-12).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          context: buildClinicContextSummary(state),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Unable to generate a response right now.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      onAppendMessages([assistantMsg]);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Network error while reaching the AI assistant.';
      setErrorMessage(message);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-5 flex flex-col min-h-[calc(100vh-140px)]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            AI clinic assistant
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live assistant grounded in your current fictional demo records. Do not enter real medical details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrorMessage('');
            onClearChat();
          }}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Clear chat</span>
        </button>
      </div>

      <section className="flex-1 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden min-h-[440px]">
        {/* Message transcript */}
        <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[60vh]">
          {state.chatMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 px-1">
                  <span className="font-medium text-slate-700">
                    {isUser ? 'Guest' : 'MediAdmin AI'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                </div>
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-50 text-slate-800 border border-slate-200'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex flex-col items-start">
              <div className="text-xs text-slate-500 mb-1.5 px-1">MediAdmin AI</div>
              <div className="inline-flex items-center gap-2 px-4 py-3 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl">
                <Loader2 className="w-4 h-4 animate-spin text-teal-700" aria-hidden="true" />
                <span>Reviewing demo clinic records...</span>
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
            >
              {errorMessage}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Starter prompts */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-100 bg-slate-50/60">
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isSending}
                onClick={() => void sendMessage(prompt)}
                className="text-left px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-teal-300 hover:text-teal-800 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input bar */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 bg-white flex items-end gap-3"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder="Ask about demo appointments, patient intake, or billing statements..."
            className="flex-1 resize-none px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 h-[44px] text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>

      <p className="text-xs text-slate-500">
        Guest Demo Mode – Sample data only. Responses assist with clinic administration workflows and are not medical advice.
      </p>
    </div>
  );
}
