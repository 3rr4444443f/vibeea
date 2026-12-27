import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface LiveChatProps {
  channelId: string;
}

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
}

export function LiveChat({ channelId }: LiveChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init', sender: 'System', text: `Connected to ${channelId} chat.` },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;

    const loadRecent = async () => {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('id, sender, text')
        .eq('channel_id', channelId)
        .order('created_at', { ascending: true })
        .limit(50);

      if (!active || error || !data) return;
      setMessages(data);
    };

    loadRecent();

    const channel = supabase
      .channel(`chat:${channelId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `channel_id=eq.${channelId}`,
        },
        (payload) => {
          const row = payload.new as Partial<ChatMessage>;
          const id = row?.id;
          const text = row?.text;
          if (!id || !text) return;
          const sender = row.sender || 'Viewer';
          setMessages((prev) =>
            prev.some((m) => m.id === id)
              ? prev
              : [...prev, { id, sender, text }]
          );
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [channelId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setInput('');

    const { data: { user } } = await supabase.auth.getUser();
    const sender = user?.email?.split('@')[0] || 'Viewer';

    const { error } = await supabase.from('chat_messages').insert({
      channel_id: channelId,
      sender,
      text: trimmed,
    });

    if (error) {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), sender, text: trimmed },
      ]);
    }
    setSending(false);
  };

  return (
    <aside className="h-full flex flex-col rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-800 text-xs font-black uppercase tracking-wider text-zinc-300">
        Live Chat · {channelId}
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
        {messages.map((msg) => (
          <div key={msg.id} className="leading-relaxed">
            <span className="font-bold text-emerald-400">{msg.sender}: </span>
            <span className="text-zinc-200">{msg.text}</span>
          </div>
        ))}
      </div>
      <form onSubmit={handleSend} className="p-2.5 border-t border-zinc-800 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Say something..."
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={sending}
          className="px-3 py-2 rounded-lg bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 disabled:opacity-50 transition"
        >
          Send
        </button>
      </form>
    </aside>
  );
}

