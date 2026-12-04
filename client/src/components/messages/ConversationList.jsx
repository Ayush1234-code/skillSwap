import { MessageSquare } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { formatConversationTime } from './time.js';

export default function ConversationList({ conversations, activeId, onlineUsers, typingPeers, onSelect }) {
  if (conversations.length === 0) {
    return (
      <div className="grid flex-1 place-items-center p-6 text-center">
        <div>
          <MessageSquare className="mx-auto mb-3 size-8 text-[var(--muted)]" />
          <p className="text-sm text-[var(--muted)]">No conversations yet.</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Start one from your matches.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((c) => {
        const isActive = c.peer.id === activeId;
        const online = onlineUsers.has(c.peer.id) || c.peer.online;
        const typing = typingPeers[c.peer.id];

        return (
          <button
            key={c.peer.id}
            onClick={() => onSelect(c.peer.id)}
            className={`flex w-full items-center gap-3 border-b px-4 py-3 text-left transition-colors ${
              isActive
                ? 'border-[var(--border)] bg-[var(--surface-2)]'
                : 'border-[var(--border)]/60 hover:bg-[var(--surface-2)]/60'
            }`}
          >
            <div className="relative shrink-0">
              <Avatar name={c.peer.name} src={c.peer.profilePicture} />
              {online && (
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[var(--surface)] bg-emerald-400" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold text-[var(--text)]">{c.peer.name}</span>
                <span className="shrink-0 text-[11px] text-[var(--muted)]">
                  {formatConversationTime(c.lastMessage.createdAt)}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                {typing ? (
                  <span className="truncate text-xs font-medium text-accent-indigo">{typing} is typing…</span>
                ) : (
                  <span className="truncate text-xs text-[var(--muted)]">{c.lastMessage.content}</span>
                )}
                {c.unread > 0 && (
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent-indigo text-[10px] font-bold text-white">
                    {c.unread}
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}