import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardShell from '../components/dashboard/DashboardShell.jsx';
import ConversationList from '../components/messages/ConversationList.jsx';
import ChatPane from '../components/messages/ChatPane.jsx';
import { useSocket } from '../lib/socket.jsx';
import { fetchConversations, fetchMessages } from '../lib/messaging.js';
import { getAuthUser } from '../utils/auth.js';

const TYPING_WINDOW = 2500;

export default function Messages() {
  const { socket, connected, onlineUsers } = useSocket();
  const me = getAuthUser();
  const selfId = me?.id ?? me?._id;
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [peer, setPeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [typingPeers, setTypingPeers] = useState({});
  const [error, setError] = useState('');

  const activeRef = useRef(activeId);
  const pulseTimer = useRef(null);
  const typingFallback = useRef(null);
  const openedPeerRef = useRef(null);

  useEffect(() => {
    activeRef.current = activeId;
  }, [activeId]);

  const refreshConversations = useCallback(async () => {
    try {
      setConversations(await fetchConversations());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    if (connected) refreshConversations();
  }, [connected, refreshConversations]);

  const openChat = useCallback(
    async (userId) => {
      setActiveId(userId);
      setPeer(null);
      setMessages([]);
      setLoading(true);
      setTyping(false);
      try {
        const data = await fetchMessages(userId);
        setMessages(data.messages);
        setPeer({ ...data.peer, online: onlineUsers.has(userId) });
        if (socket) {
          socket.emit('join_user', { userId });
          if (data.messages.some((m) => m.read === false && String(m.sender) !== String(selfId))) {
            socket.emit('mark_as_read', { userId });
          }
          setConversations((prev) => prev.map((c) => (c.peer.id === userId ? { ...c, unread: 0 } : c)));
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [socket, onlineUsers, selfId]
  );

  // Deep-link: /messages?peer=<userId> opens that conversation (e.g. from a
  // profile or a message notification) and clears the query so it only fires once.
  useEffect(() => {
    const peerId = searchParams.get('peer');
    if (peerId && openedPeerRef.current !== peerId) {
      openedPeerRef.current = peerId;
      setSearchParams({}, { replace: true });
      openChat(peerId);
    }
  }, [searchParams, setSearchParams, openChat]);

  // ---- socket event listeners (mount once) ----
  useEffect(() => {
    if (!socket || !selfId) return undefined;

    const onReceive = ({ message, direction }) => {
      const isActive =
        String(activeRef.current) === String(message.sender) ||
        String(activeRef.current) === String(message.receiver);

      if (direction !== 'outgoing') {
        setMessages((prev) => {
          const exists = prev.some((m) => m.id === message.id);
          if (exists) return prev.map((m) => (m.id === message.id ? { ...m, read: message.read } : m));
          return [...prev, message];
        });
        if (isActive) socket.emit('mark_as_read', { userId: message.sender });
        refreshConversations();
      } else if (isActive) {
        // sender's own echo: keep in sync with the ack-confirmed copy
        setMessages((prev) =>
          prev.some((m) => m.id === message.id)
            ? prev.map((m) => (m.id === message.id ? { ...m, read: message.read } : m))
            : prev
        );
      }
    };
    socket.on('receive_message', onReceive);

    const onRead = ({ readBy }) => {
      if (String(readBy) === String(activeRef.current)) {
        setMessages((prev) =>
          prev.map((m) => (String(m.sender) === String(selfId) ? { ...m, read: true } : m))
        );
      }
    };
    socket.on('messages_read', onRead);

    const onTyping = ({ senderId, senderName }) => {
      if (String(senderId) === String(activeRef.current)) {
        setTyping(true);
        clearTimeout(typingFallback.current);
        typingFallback.current = setTimeout(() => setTyping(false), 6000);
      }
      setTypingPeers((prev) => ({ ...prev, [senderId]: senderName ?? 'Someone' }));
    };
    socket.on('typing', onTyping);

    const onStopTyping = ({ senderId }) => {
      if (String(senderId) === String(activeRef.current)) setTyping(false);
      setTypingPeers((prev) => {
        const next = { ...prev };
        delete next[senderId];
        return next;
      });
    };
    socket.on('stop_typing', onStopTyping);

    return () => {
      socket.off('receive_message', onReceive);
      socket.off('messages_read', onRead);
      socket.off('typing', onTyping);
      socket.off('stop_typing', onStopTyping);
    };
  }, [socket, selfId, refreshConversations]);

  const handleSend = useCallback(
    (content) => {
      if (!socket || !activeRef.current) return;
      const tempId = `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const optimistic = {
        id: tempId,
        sender: selfId,
        receiver: activeRef.current,
        content,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);
      socket.emit('send_message', { receiverId: activeRef.current, content, tempId }, (ack) => {
        if (ack?.ok) {
          setMessages((prev) => prev.map((m) => (m.id === tempId ? ack.message : m)));
          refreshConversations();
        } else {
          setMessages((prev) => prev.filter((m) => m.id !== tempId));
          setError(ack?.message || 'Could not send message.');
        }
      });
    },
    [socket, selfId, refreshConversations]
  );

  const handleTypingChange = useCallback(
    (value, forceStop = false) => {
      if (!socket || !activeRef.current) return;
      if (forceStop || !value) {
        socket.emit('stop_typing', { receiverId: activeRef.current });
        return;
      }
      socket.emit('typing', { receiverId: activeRef.current });
      clearTimeout(pulseTimer.current);
      pulseTimer.current = setTimeout(
        () => socket.emit('stop_typing', { receiverId: activeRef.current }),
        TYPING_WINDOW
      );
    },
    [socket]
  );

  const closeMobileChat = () => {
    setActiveId(null);
    setPeer(null);
  };

  return (
    <DashboardShell>
      <div className="container-x">
        <div className="flex h-[calc(100vh-9rem)] min-h-[480px] overflow-hidden rounded-2xl border border-[var(--border)]/60 bg-[var(--surface)]/60 shadow-card backdrop-blur-xl">
          <aside
            className={`w-full flex-col border-r border-[var(--border)]/60 md:flex md:w-80 ${
              activeId ? 'hidden' : 'flex'
            }`}
          >
            <div className="border-b border-[var(--border)]/60 px-4 py-3">
              <h1 className="font-display text-lg font-bold text-[var(--text)]">Messages</h1>
              <p className="text-xs text-[var(--muted)]">
                {connected ? 'Connected — updates are live' : 'Reconnecting…'}
              </p>
            </div>
            <ConversationList
              conversations={conversations}
              activeId={activeId}
              onlineUsers={onlineUsers}
              typingPeers={typingPeers}
              onSelect={openChat}
            />
          </aside>

          <section className={`min-w-0 flex-1 ${activeId ? 'flex' : 'hidden md:flex'}`}>
            <ChatPane
              peer={peer}
              selfId={selfId}
              messages={messages}
              loading={loading}
              typing={typing}
              connected={connected}
              onSend={handleSend}
              onTyping={handleTypingChange}
              onBack={closeMobileChat}
            />
          </section>
        </div>
        <p className="mt-3 text-center text-xs text-red-400">{error}</p>
      </div>
    </DashboardShell>
  );
}