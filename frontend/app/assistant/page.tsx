'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Header from '@/components/Header';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTED_PROMPTS = [
  "Does the EU AI Act apply to my SaaS product?",
  "What US states have passed AI laws I need to comply with?",
  "We use AI in hiring — what are our legal obligations?",
  "When do EU AI Act obligations go into effect for my company?",
  "What's the difference between the EU AI Act risk tiers?",
  "How do I build an AI compliance program from scratch?",
];

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8119';

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

function AssistantBubble({ content, isStreaming }: { content: string; isStreaming: boolean }) {
  if (!content && isStreaming) return <ThinkingDots />;
  return (
    <article className="prose prose-sm max-w-none
      prose-headings:font-semibold prose-headings:text-[#1A1A18] prose-headings:leading-snug
      prose-h2:text-sm prose-h2:mt-4 prose-h2:mb-1.5 prose-h2:border-b prose-h2:border-[#E8E6DF] prose-h2:pb-1
      prose-h3:text-sm prose-h3:mt-3 prose-h3:mb-1
      prose-p:my-2 prose-p:text-sm prose-p:text-slate-700 prose-p:leading-relaxed
      prose-strong:font-semibold prose-strong:text-slate-800
      prose-a:text-[#22c55e] prose-a:no-underline hover:prose-a:underline
      prose-ul:my-2 prose-li:my-0.5 prose-li:text-sm prose-li:text-slate-700
      prose-ol:my-2
      prose-blockquote:border-l-4 prose-blockquote:border-[#22c55e] prose-blockquote:bg-emerald-50 prose-blockquote:px-3 prose-blockquote:py-1 prose-blockquote:rounded-r prose-blockquote:not-italic
      prose-code:text-[#16a34a] prose-code:bg-emerald-50 prose-code:px-1 prose-code:rounded prose-code:text-xs prose-code:before:content-none prose-code:after:content-none
    ">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </article>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: trimmed }];
    setMessages([...newMessages, { role: 'assistant', content: '' }]);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsStreaming(true);

    try {
      const res = await fetch(`${API_BASE}/api/v1/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break;
          try {
            const token: string = JSON.parse(data);
            if (token.startsWith('[ERROR]')) {
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = {
                  role: 'assistant',
                  content: `Sorry, I encountered an error. Please try again.`,
                };
                return next;
              });
              break;
            }
            setMessages((prev) => {
              const next = [...prev];
              next[next.length - 1] = {
                role: 'assistant',
                content: next[next.length - 1].content + token,
              };
              return next;
            });
          } catch {
            // non-JSON line, skip
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: 'assistant',
          content: 'Sorry, I could not reach the backend. Please make sure the server is running.',
        };
        return next;
      });
    } finally {
      setIsStreaming(false);
    }
  }, [messages, isStreaming]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="h-screen flex flex-col bg-[#FAFAF7] overflow-hidden">
      <Header rightSlot={
        <span className="text-xs font-medium text-slate-400">AI Regulatory Intelligence</span>
      } />

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto w-full px-4">

            {isEmpty ? (
              <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center py-12">
                <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-[#22c55e]/10 border border-[#22c55e]/20 mb-5">
                  <svg className="w-8 h-8 text-[#22c55e]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-[#1A1A18] mb-2">AI Regulatory Intelligence</h2>
                <p className="text-sm text-slate-500 max-w-sm mb-8 leading-relaxed">
                  Ask about EU AI Act obligations, US state laws, sector-specific requirements, or how to build a compliance program.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => send(prompt)}
                      className="flex items-center gap-3 p-3.5 bg-white border border-[#E8E6DF] hover:border-[#22c55e]/50 rounded-xl text-left text-sm text-slate-700 hover:text-slate-900 transition-all shadow-sm hover:shadow-md"
                    >
                      <svg className="w-3.5 h-3.5 text-[#22c55e] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                      <span className="leading-snug">{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-6 space-y-6">
                {messages.map((msg, i) => {
                  const isLastAssistant = i === messages.length - 1 && msg.role === 'assistant';
                  return (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      {/* Avatar */}
                      <div className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        msg.role === 'user'
                          ? 'bg-slate-700 text-white'
                          : 'bg-[#22c55e] text-[#1A1A18]'
                      }`}>
                        {msg.role === 'user' ? 'You' : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        )}
                      </div>

                      {/* Bubble */}
                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                        msg.role === 'user'
                          ? 'bg-[#1A1A18] text-white rounded-tr-sm'
                          : 'bg-white border border-[#E8E6DF] text-slate-800 rounded-tl-sm shadow-sm'
                      }`}>
                        {msg.role === 'user' ? (
                          <span className="whitespace-pre-wrap leading-relaxed">{msg.content}</span>
                        ) : (
                          <AssistantBubble
                            content={msg.content}
                            isStreaming={isStreaming && isLastAssistant}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input area */}
        <div className="border-t border-[#E8E6DF] bg-[#FAFAF7]">
          <div className="max-w-3xl mx-auto w-full px-4 py-4">
            <div className="flex gap-3 items-end bg-white border border-[#E8E6DF] focus-within:border-[#22c55e] rounded-2xl px-4 py-3 shadow-sm transition-colors">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder="Ask about AI regulations, risk tiers, compliance deadlines…"
                rows={1}
                disabled={isStreaming}
                className="flex-1 resize-none bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                style={{ minHeight: '24px', maxHeight: '128px' }}
              />
              <button
                onClick={() => send(input)}
                disabled={!input.trim() || isStreaming}
                aria-label="Send"
                className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-[#22c55e] text-[#1A1A18] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#16a34a] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            <p className="text-center text-[11px] text-slate-400 mt-2">
              AI-Regs provides general regulatory intelligence. Consult qualified legal counsel for advice specific to your situation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
