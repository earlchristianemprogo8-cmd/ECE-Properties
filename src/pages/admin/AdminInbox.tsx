import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { markSessionRead, messagesFor, sendAgentReply, unreadCount, useChatStore } from "../../data/chat";
import { formatPeso } from "../../data/mockData";

const time = (iso: string) => new Date(iso).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function AdminInbox() {
  const { user } = useAuth();
  const chat = useChatStore();
  const [filter, setFilter] = useState<"All" | "Unread">("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const sessions = useMemo(() => [...chat.sessions].sort((a, b) => b.updated_at.localeCompare(a.updated_at)), [chat.sessions]);
  const visible = sessions.filter((session) => filter === "All" || unreadCount(chat.messages, session.session_id, "agent") > 0);
  const totalUnread = sessions.reduce((sum, session) => sum + unreadCount(chat.messages, session.session_id, "agent"), 0);
  const selected = sessions.find((session) => session.session_id === selectedId) ?? null;
  const thread = selected ? messagesFor(chat.messages, selected.session_id) : [];

  useEffect(() => { if (selected) markSessionRead(selected.session_id, "agent"); }, [selected, thread.length]);

  const submitReply = () => {
    const body = reply.trim();
    if (!body || !selected) return;
    sendAgentReply(selected.session_id, selected.agent_name || user?.name || "ECE Agent", body);
    setReply("");
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    submitReply();
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Agent Inbox</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>Customer questions about specific houses, lots and units · {totalUnread} unread</p>
        </div>
        <div className="flex rounded-lg p-1" style={{ background: "#1A2340" }} role="group" aria-label="Filter conversations">
          {(["All", "Unread"] as const).map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className="rounded-md px-3 py-1.5 text-xs font-semibold" style={{ background: filter === item ? "#4F8EF7" : "transparent", color: filter === item ? "#fff" : "#A0AABF" }}>{item}{item === "Unread" && totalUnread > 0 ? ` (${totalUnread})` : ""}</button>)}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <div className={`overflow-hidden rounded-xl border ${selected ? "hidden lg:block" : ""}`} style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          {visible.length === 0 ? (
            <p className="p-8 text-center text-sm" style={{ color: "#6B7A99" }}>{filter === "Unread" ? "No unread questions." : "No customer questions yet. Questions sent from property pages will appear here."}</p>
          ) : visible.map((session) => {
            const unread = unreadCount(chat.messages, session.session_id, "agent");
            const last = messagesFor(chat.messages, session.session_id).at(-1);
            return (
              <button key={session.session_id} type="button" onClick={() => setSelectedId(session.session_id)} className="block w-full border-b px-4 py-3 text-left last:border-0" style={{ borderColor: "#2A3A5C", background: session.session_id === selectedId ? "#1E2D4A" : undefined }} aria-current={session.session_id === selectedId}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold" style={{ color: "#E8EAF0" }}>{session.customer_name}</p>
                  <span className="flex items-center gap-2 text-[10px]" style={{ color: "#6B7A99" }}>{time(session.updated_at)}{unread > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white" style={{ background: "#4F8EF7" }} aria-label={`${unread} unread`}>{unread}</span>}</span>
                </div>
                <p className="mt-0.5 text-xs font-medium" style={{ color: "#4F8EF7" }}>{session.subject_label}</p>
                <p className="mt-1 truncate text-xs" style={{ color: unread ? "#E8EAF0" : "#6B7A99", fontWeight: unread ? 600 : 400 }}>{last ? `${last.sender_role === "agent" ? "You: " : ""}${last.body}` : "No messages"}</p>
              </button>
            );
          })}
        </div>

        <div className={`flex min-h-[480px] flex-col rounded-xl border ${selected ? "" : "hidden lg:flex"}`} style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          {!selected ? (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm" style={{ color: "#6B7A99" }}>Select a conversation to read and reply.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b p-4" style={{ borderColor: "#2A3A5C" }}>
                <div>
                  <button type="button" onClick={() => setSelectedId(null)} className="mb-1 text-xs lg:hidden" style={{ color: "#4F8EF7" }}>← All conversations</button>
                  <p className="text-sm font-semibold" style={{ color: "#E8EAF0" }}>{selected.customer_name}</p>
                  <p className="text-xs" style={{ color: "#A0AABF" }}>About: <strong style={{ color: "#E8EAF0" }}>{selected.subject_label}</strong> · {selected.project_name}{selected.subject_price ? ` · ${formatPeso(selected.subject_price)}` : ""}</p>
                  <p className="text-[11px]" style={{ color: "#6B7A99" }}>Assigned agent: {selected.agent_name} · {selected.subject_type === "lot" ? "Lot" : selected.subject_type === "unit" ? "Condominium unit" : "House"}</p>
                </div>
                <Link to={selected.subject_url} className="rounded-lg border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: "#2A3A5C", color: "#A0AABF" }}>View listing</Link>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
                {thread.map((message) => (
                  <div key={message.message_id} className={`max-w-[80%] rounded-xl p-3 text-sm ${message.sender_role === "agent" ? "ml-auto" : ""}`} style={{ background: message.sender_role === "agent" ? "#4F8EF7" : "#0F1629", color: "#E8EAF0" }}>
                    {message.topic && <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide" style={{ color: message.sender_role === "agent" ? "#DBE7FF" : "#6B7A99" }}>{message.topic}</p>}
                    <p className="whitespace-pre-wrap">{message.body}</p>
                    <p className="mt-1 text-[10px]" style={{ color: message.sender_role === "agent" ? "#DBE7FF" : "#6B7A99" }}>{message.sender_name} · {time(message.created_at)}{message.sender_role === "agent" ? (message.read_by_customer ? " · Seen" : " · Delivered") : ""}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={send} className="flex items-end gap-2 border-t p-3" style={{ borderColor: "#2A3A5C" }}>
                <label htmlFor="agent-reply" className="sr-only">Reply</label>
                <textarea id="agent-reply" rows={2} value={reply} onChange={(event) => setReply(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submitReply(); } }} placeholder={`Reply to ${selected.customer_name}`} className="min-w-0 flex-1 resize-none rounded-lg border px-3 py-2 text-sm focus:outline-none" style={{ background: "#0F1629", borderColor: "#2A3A5C", color: "#E8EAF0" }} />
                <button type="submit" disabled={!reply.trim()} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50" style={{ background: "#4F8EF7" }}>Send reply</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
