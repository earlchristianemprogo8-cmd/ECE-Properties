import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { ChatSubject, findSession, markSessionRead, messagesFor, sendCustomerMessage, unreadCount, useChatStore } from "../data/chat";
import { formatPeso } from "../data/mockData";

const TOPICS: { label: string; question: string }[] = [
  { label: "Price and payment terms", question: "What are the price, reservation fee and available payment terms for this house?" },
  { label: "House size and features", question: "Could you share the lot and floor area and the main features of this house?" },
  { label: "Inclusions", question: "What inclusions and finishes come with this house upon turnover?" },
  { label: "Financing / loan options", question: "Which financing options are available — Pag-IBIG, bank loan or in-house financing?" },
  { label: "Turnover date", question: "When is the expected turnover date for this house?" },
  { label: "Schedule a visit", question: "I would like to schedule a site visit for this house. What dates are available?" },
];

interface Props {
  subject: ChatSubject;
  variant?: "primary" | "outline" | "glass";
  className?: string;
  label?: string;
  autoOpen?: boolean;
}

const returnUrl = (subject: ChatSubject) => {
  const url = new URL(subject.url, window.location.origin);
  url.searchParams.set("ask", subject.id);
  return `${url.pathname}${url.search}`;
};

export default function AskAgentButton({ subject, variant = "primary", className = "", label = "Ask the Agent about this house", autoOpen = false }: Props) {
  const { user, isCustomer } = useAuth();
  const chat = useChatStore();
  const [open, setOpen] = useState(autoOpen);
  const [draft, setDraft] = useState("");
  const [topic, setTopic] = useState<string | undefined>();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const session = user ? findSession(user.id, subject.id) : undefined;
  const messages = useMemo(() => (session ? messagesFor(chat.messages, session.session_id) : []), [chat.messages, session]);
  const unread = session ? unreadCount(chat.messages, session.session_id, "customer") : 0;
  const isTyping = session ? chat.typingSessionIds.includes(session.session_id) : false;

  useEffect(() => { if (autoOpen) setOpen(true); }, [autoOpen]);

  useEffect(() => {
    if (!open) return;
    if (session) markSessionRead(session.session_id, "customer");
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, session, messages.length, isTyping]);

  const submitMessage = () => {
    const body = draft.trim();
    if (!body || !user || !isCustomer) return;
    sendCustomerMessage({ id: user.id, name: user.name }, subject, body, topic);
    setDraft("");
    setTopic(undefined);
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    submitMessage();
  };

  const styles = {
    primary: "bg-[var(--accent)] text-white hover:opacity-90",
    outline: "border border-[var(--accent)] text-[var(--accent)] hover:bg-green-50",
    glass: "border border-white/25 text-white hover:bg-white/10",
  }[variant];
  const back = encodeURIComponent(returnUrl(subject));

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`relative inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${styles} ${className}`} aria-haspopup="dialog">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        {label}
        {unread > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white" aria-label={`${unread} unread replies`}>{unread}</span>}
      </button>

      {open && createPortal(
        <div className="fixed inset-0 z-[110] flex items-end justify-end bg-black/40 sm:items-stretch" onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <aside className="flex max-h-[88vh] w-full flex-col rounded-t-2xl bg-white text-[#1C1A17] shadow-2xl sm:max-h-none sm:w-[420px] sm:rounded-none" role="dialog" aria-modal="true" aria-label={`Ask the agent about ${subject.label}`}>
            <header className="border-b border-[var(--border)] p-4">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border)] sm:hidden" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Ask the Agent</p>
                  <h2 className="font-display text-lg font-bold leading-tight">{subject.label}</h2>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{subject.projectName}{subject.price ? ` · ${formatPeso(subject.price)}` : ""}</p>
                </div>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close agent chat" className="flex h-9 w-9 flex-none items-center justify-center rounded-lg hover:bg-[var(--muted)]">✕</button>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-[var(--secondary)] p-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white">{subject.agentName.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div>
                <div className="text-xs"><p className="font-semibold">{subject.agentName}</p><p className="text-[var(--muted-foreground)]">Property specialist · usually replies within the day</p></div>
              </div>
            </header>

            {!user ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="font-display text-lg font-semibold">Log in to message the agent</p>
                <p className="text-sm text-[var(--muted-foreground)]">Questions are linked to your account so the agent can reply. You will come back to this house after signing in.</p>
                <div className="flex w-full flex-col gap-2 sm:flex-row">
                  <Link to={`/login?redirect=${back}`} className="flex-1 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">Login</Link>
                  <Link to={`/register?redirect=${back}`} className="flex-1 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--muted)]">Register</Link>
                </div>
              </div>
            ) : !isCustomer ? (
              <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-[var(--muted-foreground)]">You are signed in as staff. Customer questions appear in the Agent Inbox in the admin portal.</div>
            ) : (
              <>
                <div ref={listRef} className="min-h-40 flex-1 space-y-3 overflow-y-auto bg-[#faf8f3] p-4" aria-live="polite">
                  {messages.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[var(--border)] bg-white p-4 text-center text-sm text-[var(--muted-foreground)]">Pick a topic below or type your own question. {subject.agentName} will see that it is about <strong className="text-[#1C1A17]">{subject.label}</strong>.</div>
                  ) : messages.map((message) => (
                    <div key={message.message_id} className={`max-w-[85%] rounded-xl p-3 text-sm ${message.sender_role === "customer" ? "ml-auto bg-[var(--primary)] text-white" : "bg-white shadow-sm"}`}>
                      {message.topic && <p className={`mb-1 text-[10px] font-semibold uppercase tracking-wide ${message.sender_role === "customer" ? "text-white/80" : "text-[var(--muted-foreground)]"}`}>{message.topic}</p>}
                      <p className="whitespace-pre-wrap">{message.body}</p>
                      <p className={`mt-1 text-[10px] ${message.sender_role === "customer" ? "text-white/75" : "text-[var(--muted-foreground)]"}`}>{message.sender_name} · {new Date(message.created_at).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</p>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="max-w-[75%] rounded-xl bg-white px-3 py-2.5 text-xs text-[var(--muted-foreground)] shadow-sm">
                      {subject.agentName} is typing...
                    </div>
                  )}
                </div>
                <div className="border-t border-[var(--border)] p-3">
                  <p className="mb-2 text-xs font-semibold text-[var(--muted-foreground)]">Quick topics</p>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {TOPICS.map((item) => (
                      <button key={item.label} type="button" aria-pressed={topic === item.label} onClick={() => { setTopic(item.label); setDraft(item.question); inputRef.current?.focus(); }} className={`rounded-full border px-2.5 py-1 text-xs font-medium ${topic === item.label ? "border-[var(--primary)] bg-amber-50 text-[#8a5a14]" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>{item.label}</button>
                    ))}
                  </div>
                  <form onSubmit={send} className="flex items-end gap-2">
                    <label htmlFor={`ask-${subject.id}`} className="sr-only">Your question</label>
                    <textarea id={`ask-${subject.id}`} ref={inputRef} rows={2} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submitMessage(); } }} placeholder="Type your question about this house" className="min-w-0 flex-1 resize-none rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
                    <button type="submit" disabled={!draft.trim()} className="rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">Send</button>
                  </form>
                </div>
              </>
            )}
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}
