import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Check, CheckCheck, Loader2, Send, WifiOff } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { formatMessageTime } from './time.js';

function MessageBubble({ message, mine, peerName }) {
  const isGroupedRead = mine && message.read;
  const icon = isGroupedRead ? (
    <CheckCheck className="size-3.5 text-accent-indigo" />
  ) : mine ? (
    <Check className="size-3.5 text-[var(--muted)]" />
  ) : null;

  return (
    <div className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
      {!mine && <Avatar name={peerName} size="sm" />}
      <div
        className={`relative max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow-card ${
          mine
            ? 'rounded-br-md bg-gradient-to-br from-accent-indigo to-accent-violet text-white'
            : 'rounded-bl-md border border-[var(--border)]/60 bg-[var(--surface-2)] text-[var(--text)]'
        }`}
      >
        <span className="whitespace-pre-wrap break-words">{message.content}</span>
        <span
          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
            mine ? 'text-white/70' : 'text-[var(--muted)]'
          }`}
        >
          {formatMessageTime(message.createdAt)}
          {icon}
        </span>
      </div>
    </div>
  );
}

export default function ChatPane({
  peer,
  selfId,
  messages,
  loading,
  typing,
  connected,
  onSend,
  onTyping,
  onBack,
}) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const typingDone = useRef(null);

  const merge = useMemo(
    () => [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [merge.length, typing]);

  const handleChange = (value) => {
    setInput(value);
    onTyping?.(value);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    onSend(text);
    setInput('');
    clearTimeout(typingDone.current);
    onTyping?.('', true);
  };

  if (!peer) {
    return (
      <div className="grid flex-1 place-items-center p-8 text-center">
        <div>
          <Avatar size="lg" />
          <p className="mt-4 text-sm font-medium text-[var(--text)]">Select a conversation</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Messages and read receipts appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      {/* header */}
      <div className="flex items-center gap-3 border-b border-[var(--border)]/60 px-4 py-3">
        <button onClick={onBack} className="mr-1 text-[var(--muted)] transition-colors hover:text-[var(--text)] md:hidden">
          <ChevronLeft className="size-5" />
        </button>
        <div className="relative">
          <Avatar name={peer.name} src={peer.profilePicture} />
          {(peer.online || typing) && (
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[var(--surface)] bg-emerald-400" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--text)]">{peer.name}</p>
          <p className="text-xs text-[var(--muted)]">
            {typing ? (
              <span className="font-medium text-accent-indigo">typing…</span>
            ) : !connected ? (
              <span className="inline-flex items-center gap-1">
                <WifiOff className="size-3" /> reconnecting…
              </span>
            ) : peer.online ? (
              <span className="inline-flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-emerald-400" /> online
              </span>
            ) : (
              'offline'
            )}
          </p>
        </div>
      </div>

      {/* messages */}
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {loading && (
          <div className="grid place-items-center py-6">
            <Loader2 className="size-5 animate-spin text-[var(--muted)]" />
          </div>
        )}
        {!loading &&
          merge.map((m) => (
            <MessageBubble
              key={m.id}
              message={m}
              mine={m.sender === selfId}
              peerName={peer.name}
            />
          ))}

        {typing && (
          <div className="flex items-end gap-2">
            <Avatar name={peer.name} size="sm" />
            <div className="rounded-2xl rounded-bl-md border border-[var(--border)]/60 bg-[var(--surface-2)] px-3.5 py-2.5">
              <span className="flex gap-1">
                <span className="size-1.5 animate-bounce rounded-full bg-[var(--muted)]" style={{ animationDelay: '0ms' }} />
                <span className="size-1.5 animate-bounce rounded-full bg-[var(--muted)]" style={{ animationDelay: '150ms' }} />
                <span className="size-1.5 animate-bounce rounded-full bg-[var(--muted)]" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* composer */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--border)]/60 p-3">
        <input
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-sm text-[var(--text)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-accent-indigo"
        />
        <button
          type="submit"
          disabled={!input.trim() || !connected}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-indigo to-accent-violet text-white shadow-card transition-opacity disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  );
}