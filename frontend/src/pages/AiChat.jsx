import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";


function AiChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [queued, setQueued] = useState([]);
  const [offline, setOffline] = useState(!navigator.onLine);
  const [toast, setToast] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);

  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);

  const QUICK_REPLIES = ["Tell me more", "I feel anxious", "Help me breathe", "I can't sleep"];

  useEffect(() => {
    // load history on mount
    let mounted = true;
    (async () => {
      try {
        const mock = import.meta.env.VITE_MOCK === "true";
        if (mock) {
          const now = Date.now();
          setMessages([
            { sender: 'user', text: 'Hi, I want to feel calmer today.', time: new Date(now - 1000 * 60 * 12).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), iso: new Date(now - 1000 * 60 * 12).toISOString() },
            { sender: 'ai', text: 'I hear you. Try 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s. Want a quick guided version?', time: new Date(now - 1000 * 60 * 11).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), iso: new Date(now - 1000 * 60 * 11).toISOString() },
          ]);
          return;
        }

        const res = await api.aiChat.getHistory();
        if (!mounted) return;
        const mapped = (res?.history || []).map((m) => ({
          sender: m.sender === 'ai' ? 'ai' : 'user',
          text: m.text,
          time: new Date(m.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          iso: m.sent_at
        }));
        setMessages(mapped);
      } catch (err) {
        console.error('Failed loading chat history', err);
        setToast({ message: 'Failed to load chat history', retry: () => window.location.reload() });
      }
    })();


    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      mounted = false;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // auto-scroll except when user scrolls up
  useEffect(() => {
    const el = chatContainerRef.current;
    if (!el) return;
    const onScroll = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      setIsAtBottom(atBottom);
    };
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isAtBottom) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isAtBottom]);

  // flush queued messages when back online
  useEffect(() => {
    if (!offline && queued.length > 0) {
      (async () => {
        for (const q of queued) {
          try {
            await sendToApi(q.text, { localEchoId: q.id });
            setQueued((prev) => prev.filter((x) => x.id !== q.id));
          } catch (err) {
            // leave in queue
            console.error('Queued send failed', err);
            break;
          }
        }
      })();
    }
  }, [offline, queued]);

  const estimateTypingDelay = (text) => {
    const est = Math.min(1500, Math.max(800, text.length * 12));
    return est;
  };

  const containsCrisis = (text = '') => {
    const k = [
      'suicide',
      'kill myself',
      'self-harm',
      'end my life',
      'hurt myself',
      'want to die',
      'i want to die',
      'kill yourself'
    ];
    const t = String(text).toLowerCase();
    return k.some((kw) => t.includes(kw));
  };


  const pushMessage = (msg) => setMessages((prev) => [...prev, msg]);

  const sendToApi = async (text, opts = {}) => {
    // returns reply
    const nowIso = new Date().toISOString();
    try {
      const mock = import.meta.env.VITE_MOCK === "true";
      if (mock) {
        const reply = (() => {
          const t = String(text).toLowerCase();
          
          // Stress & Anxiety
          if (t.includes('anx') || t.includes('worry') || t.includes('nervous') || t.includes('scared')) 
            return 'Anxiety is your mind trying to protect you. Lets ground you: Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.';
          
          // Sleep issues
          if (t.includes('sleep') || t.includes("can't sleep") || t.includes('insomnia') || t.includes('tired')) 
            return 'Sleep struggles are common. Try this: dim the lights now, put away screens for 10 mins, and practice 4-7-8 breathing (inhale 4s, hold 7s, exhale 8s). This calms your nervous system.';
          
          // Panic attacks
          if (t.includes('panic') || t.includes('attack') || t.includes('heart race') || t.includes('hyperventil'))
            return 'You are safe. This will pass. Breathe with me: In for 4... hold for 4... out for 6. Feel your feet on the ground. You are here, you are okay.';
          
          // Depression/Sadness
          if (t.includes('sad') || t.includes('depressed') || t.includes('hopeless') || t.includes('empty') || t.includes('worthless'))
            return 'These feelings are valid but temporary. Small steps help: Go outside for 5 minutes, text someone, or do one thing you enjoy. You deserve kindness - especially from yourself.';
          
          // Overwhelm
          if (t.includes('overwhelm') || t.includes('too much') || t.includes('stressed'))
            return 'Break it down. Pick ONE thing you can do in the next hour. Not everything needs fixing today. You are stronger than you think.';
          
          // Anger/Frustration
          if (t.includes('angry') || t.includes('frustrated') || t.includes('furious') || t.includes('rage'))
            return 'It is okay to be angry. Try this: Take 3 deep breaths, squeeze your fists tight then release, or go for a quick walk. Your feelings matter.';
          
          // Loneliness
          if (t.includes('lonely') || t.includes('alone') || t.includes('nobody') || t.includes('isolated'))
            return 'Loneliness is painful but you are not truly alone. Reach out - text a friend, join an online group, or even chat here. Connection is healing.';
          
          // Work/Study stress
          if (t.includes('work') || t.includes('study') || t.includes('exam') || t.includes('deadline'))
            return 'Work stress is real. Remember: progress > perfection. Take a 5-minute break, hydrate, and tackle one task at a time.';
          
          // Breathing exercises
          if (t.includes('breathe') || t.includes('breathing') || t.includes('breath'))
            return 'Lets breathe together:\n• Box breathing: 4 counts in, 4 hold, 4 out, 4 hold (repeat 4 times)\n• Or 4-7-8: in 4, hold 7, out 8\nWhich feels better to you?';
          
          // Meditation/Mindfulness
          if (t.includes('meditat') || t.includes('mindful') || t.includes('calm'))
            return 'Close your eyes. Notice 3 sounds around you, 3 physical sensations, 3 thoughts. No judgment - just observe. You are creating space to breathe.';
          
          // Exercise/Movement
          if (t.includes('exercise') || t.includes('walk') || t.includes('move') || t.includes('yoga'))
            return 'Movement releases tension and boosts mood. A 10-minute walk, 5 min stretches, or dancing to your favorite song works. Any movement counts.';
          
          // Gratitude/Positive
          if (t.includes('good') || t.includes('grateful') || t.includes('thankful') || t.includes('happy'))
            return 'That is wonderful! Keep that momentum. Small moments of joy compound. What is one thing you appreciate right now?';
          
          // Help/Support
          if (t.includes('help') || t.includes('support') || t.includes('struggling'))
            return 'You are reaching out - that takes courage. You are not alone. What specifically would help you right now? I am listening.';
          
          // Coping strategies
          if (t.includes('cope') || t.includes('manage') || t.includes('handle'))
            return 'Great coping strategies: journaling, talking to someone, creative outlets, time in nature, warm beverages, or physical movement. What resonates with you?';
          
          // Default empathetic response
          return 'I am here to listen. That sounds like it matters to you. Tell me more - what is on your mind?';
        })();
        const iso = new Date().toISOString();
        const isCrisis = containsCrisis(reply) || containsCrisis(text);
        const delay = estimateTypingDelay(reply);
        await new Promise((r) => setTimeout(r, delay));
        pushMessage({ sender: 'ai', text: reply, time: new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), iso });
        if (isCrisis) setShowEmergency(true);
        return reply;
      }

      const data = await api.aiChat.sendMessage(text);
      const reply = data?.reply || '';
      const iso = data?.timestamp || data?.sent_at || new Date().toISOString();
      const isCrisis = !!data?.isCrisis || containsCrisis(reply);


      // typing delay based on reply length
      const delay = estimateTypingDelay(reply);
      // keep typing indicator visible for remaining time (if loading already shown)
      await new Promise((r) => setTimeout(r, delay));

      pushMessage({ sender: 'ai', text: reply, time: new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), iso });

      if (isCrisis) setShowEmergency(true);

      return reply;
    } catch (err) {
      throw err;
    }
  };

  const handleSend = async (manualText) => {
    const text = (manualText ?? (input || '')).trim();

    if (!text) return;
    if (text.length > 500) {
      setToast({ message: 'Message too long (max 500 chars)' });
      return;
    }

    const nowIso = new Date().toISOString();
    const userMsg = { sender: 'user', text, time: new Date(nowIso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), iso: nowIso };
    pushMessage(userMsg);
    setInput('');

    if (offline) {
      // queue message
      const id = Date.now() + Math.random();
      setQueued((q) => [...q, { id, text }]);
      setToast({ message: "You're offline — message queued" });
      return;
    }

    setLoading(true);
    try {
      await sendToApi(text);
    } catch (err) {
      console.error('Send failed', err);
      setToast({ message: 'Failed to send message', retry: () => handleSend(text) });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } };

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();

  const clearChat = () => {
    setShowClearModal(false);
    setMessages([]);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0c29]">
      <div className="relative w-full max-w-3xl mx-auto px-4 py-8">


      <div className="absolute top-[-200px] left-[-150px] w-[600px] h-[600px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 to-transparent rounded-full blur-3xl animate-pulse" />

      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-5 mb-6 flex justify-between items-center border border-white/10 relative z-10">
        <div>
          <h1 className="text-xl font-bold text-[#f0ecff]">
            Neuralcalm AI Assistant
          </h1>
          <p className="text-sm text-[#6b63a0]">
            Real-time mental wellness support
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-green-400 font-medium">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Online
          </div>
          <button onClick={() => setShowClearModal(true)} className="text-sm text-[#cbd5e1] bg-white/5 px-3 py-1 rounded-md">Clear chat</button>
        </div>
      </div>

      {/* Chat Container */}
      <div ref={chatContainerRef} className="flex-1 bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-6 overflow-y-auto mb-4 border border-white/10 relative z-10">

        {showEmergency && (
          <div className="mb-4 p-3 rounded-md bg-red-600 text-white">
            If you or someone is in immediate danger, contact emergency services and crisis hotlines: iCall India: 9152987821 • Vandrevala Foundation: 1860-2662-345
          </div>
        )}

        {messages.map((msg, index) => (
          <div key={index} style={{ animation: `fadeInUp 360ms ease both`, animationDelay: `${index * 40}ms` }} className={`mb-5 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'ai' && (
              <div className="mr-3 flex items-end">
                <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-sm text-white/90">NC</div>
              </div>
            )}

            <div title={msg.iso ? new Date(msg.iso).toLocaleString() : ''} className={`px-5 py-3 rounded-2xl max-w-sm shadow-sm transition-all ${msg.sender === 'user' ? 'bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] text-white' : 'bg-white/10 text-[#c4b5fd] border border-white/10'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              <p className="text-xs mt-2 opacity-70 text-right">{msg.time}</p>
            </div>

            {msg.sender === 'user' && (
              <div className="ml-3 flex items-end">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#38bdf8] flex items-center justify-center text-sm text-white">{initials}</div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-white/10 border border-white/10 px-4 py-2 rounded-2xl flex gap-1">
              <span className="w-2 h-2 bg-[#a78bfa] rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-[#a78bfa] rounded-full animate-bounce delay-150"></span>
              <span className="w-2 h-2 bg-[#a78bfa] rounded-full animate-bounce delay-300"></span>
            </div>
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input Section */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-4 flex flex-col gap-3 items-center border border-white/10 relative z-10">
        <div className="w-full flex items-center gap-3">
          <textarea maxLength={500} rows={2} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyPress} placeholder="Share how you're feeling..." className="flex-1 px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] text-sm resize-none" />
          <button onClick={() => handleSend()} disabled={!input.trim()} className={`px-6 py-3 rounded-xl font-medium transition duration-200 ${input.trim() ? 'bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] text-white' : 'bg-white/10 text-[#6b63a0] cursor-not-allowed'}`}>Send</button>
        </div>

        <div className="w-full flex justify-between items-center text-sm text-[#cbd5e1]">
          <div>{input.length}/500</div>
          <div className="flex items-center gap-3">
            {QUICK_REPLIES.map((q) => (
              <button key={q} onClick={() => handleSend(q)} className="px-3 py-1 bg-white/6 rounded-full text-xs">{q}</button>
            ))}
          </div>
        </div>

        {toast && (
          <div className="absolute bottom-20 right-6 bg-red-600 text-white px-4 py-2 rounded-md">
            <div className="flex items-center gap-3">
              <div>{toast.message}</div>
              {toast.retry && <button onClick={() => { toast.retry(); setToast(null); }} className="underline">Retry</button>}
            </div>
          </div>
        )}

        {showClearModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowClearModal(false)} />
            <div className="bg-white rounded-lg p-6 z-10 w-96">
              <h3 className="font-bold mb-3">Clear chat?</h3>
              <p className="text-sm mb-6">This will remove the local chat history. Messages saved on the server will remain.</p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowClearModal(false)} className="px-4 py-2">Cancel</button>
                <button onClick={clearChat} className="px-4 py-2 bg-red-600 text-white rounded">Clear</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
  );
}


export default AiChat;
