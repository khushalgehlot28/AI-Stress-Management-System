import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

/* ─────────────────────────────────────────────────────────────
   OFFLINE RESPONSE ENGINE
   Matches user input against keyword rules, returns the most
   contextually relevant, empathetic reply — no network needed.
───────────────────────────────────────────────────────────── */

const RULES = [
  // ── Crisis (highest priority) ──────────────────────────────
  {
    keys: ["suicide", "kill myself", "end my life", "want to die", "i want to die", "hurt myself", "self-harm", "self harm", "cutting myself", "no reason to live"],
    replies: [
      "You matter deeply, and I'm so glad you reached out right now. Please contact iCall India: 9152987821 or Vandrevala Foundation: 1860-2662-345 — they are available 24/7. You don't have to face this alone.",
      "What you're feeling is real and it's serious — please reach out to a crisis line immediately. iCall India: 9152987821 or Vandrevala Foundation: 1860-2662-345. Your life has enormous value.",
    ],
    crisis: true,
  },

  // ── Greetings ──────────────────────────────────────────────
  {
    keys: ["hello", "hi", "hey", "good morning", "good evening", "good afternoon", "howdy", "what's up", "sup"],
    replies: [
      "Hello! 👋 I'm your NeuralCalm AI companion — always here, always offline. How are you feeling right now?",
      "Hi there! I'm glad you stopped by. This is a safe, private space just for you. What's on your mind today?",
      "Hey! Welcome back. Whether it's stress, anxiety, or just needing someone to talk to — I'm here. How are you doing?",
    ],
  },

  // ── How are you / about the bot ───────────────────────────
  {
    keys: ["how are you", "how r u", "are you okay", "who are you", "what are you", "what can you do"],
    replies: [
      "I'm your always-on wellness companion — calm, patient, and fully private. I'm here to listen, guide breathing exercises, and offer coping strategies. How are YOU doing today?",
      "I'm doing great, thank you for asking! I'm NeuralCalm AI — built to support your mental wellness anytime, anywhere. What would you like to talk about?",
    ],
  },

  // ── Anxiety & Worry ───────────────────────────────────────
  {
    keys: ["anxious", "anxiety", "worried", "worry", "nervous", "scared", "fear", "panic attack", "panicking", "heart racing", "chest tight", "chest pain", "hyperventilat"],
    replies: [
      "Anxiety is your mind trying to protect you — but right now it's working overtime. Try the 5-4-3-2-1 grounding method: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This brings you back to the present moment.",
      "You're safe right now, even if it doesn't feel that way. Let's breathe together: inhale slowly for 4 counts... hold for 7... exhale completely for 8 counts. Repeat this 3 times. This activates your parasympathetic nervous system and calms the body.",
      "Panic and anxiety peak within 10 minutes and then start to drop — you will get through this. Feel your feet flat on the floor. Take one slow breath. You are here, you are safe, and this will pass.",
    ],
  },

  // ── Stress & Overwhelm ────────────────────────────────────
  {
    keys: ["stressed", "stress", "overwhelmed", "overwhelm", "too much", "can't handle", "cannot handle", "falling apart", "breaking down", "burnt out", "burnout", "exhausted"],
    replies: [
      "When everything feels like too much, the answer is always: do LESS, not more. Pick just ONE thing you can do in the next 30 minutes. Leave everything else. Progress beats perfection every single time.",
      "Overwhelm is a signal, not a verdict. Your brain is telling you it needs a reset. Try this: stand up, shake your hands out, take 3 deep breaths, drink a glass of water. Seriously — those four steps change your body chemistry.",
      "You don't have to solve everything today. Write down the top 3 things stressing you, then cross out the ones you can't control. Only work on what's left. Small wins compound into big relief.",
    ],
  },

  // ── Sleep Problems ────────────────────────────────────────
  {
    keys: ["sleep", "can't sleep", "cannot sleep", "insomnia", "sleepless", "tired", "fatigued", "fatigue", "awake at night", "can't rest", "rest"],
    replies: [
      "Sleep struggles are exhausting (literally). Try this tonight: dim all lights 30 mins before bed, set your phone face-down, and practice 4-7-8 breathing — inhale 4s, hold 7s, exhale 8s. Do it 4 times. It's backed by science for sleep onset.",
      "Your body wants to sleep — sometimes the mind just won't cooperate. Try the military sleep method: relax your face muscles, drop your shoulders, breathe out slowly, and picture yourself in a calm place. Most people fall asleep within 2 minutes of practice.",
      "Tiredness and insomnia are often caused by an overactive mind. Try the 'cognitive shuffle' — picture random, unconnected images rapidly (a red kite, a spoon, a mountain). This confuses your brain's threat detection and allows sleep to come.",
    ],
  },

  // ── Sadness & Depression ──────────────────────────────────
  {
    keys: ["sad", "sadness", "depressed", "depression", "hopeless", "empty", "worthless", "numb", "crying", "cry", "tears", "low", "miserable", "unhappy", "no motivation", "don't care"],
    replies: [
      "What you're feeling is completely valid. Depression lies — it tells you things won't improve when they can and do. One tiny action can shift your mood: go outside for 5 minutes, text someone you trust, or put on a song you love. Just one small thing.",
      "Feeling low doesn't mean you are broken. It means you are human. Be as kind to yourself as you would be to a friend going through this. What's one thing — however small — that brought you even a flicker of comfort recently?",
      "I hear you. These feelings are real and they're heavy. You don't have to perform happiness right now. But please don't isolate — connection is one of the most powerful antidepressants that exists. Is there one person you could reach out to today?",
    ],
  },

  // ── Anger & Frustration ───────────────────────────────────
  {
    keys: ["angry", "anger", "furious", "frustrated", "frustration", "rage", "mad", "irritated", "annoyed", "pissed", "livid"],
    replies: [
      "Anger is energy — it needs somewhere to go. Try this: squeeze your fists as hard as you can for 5 seconds, then release completely. Repeat 3 times. This physically discharges the tension your body is holding.",
      "It's absolutely okay to feel angry. Before you act on it, try this: Take 3 deep breaths through your nose. Count to 10 slowly. Ask yourself: 'Will this matter in a week?' If not, let yourself step away. If yes, address it calmly when the heat passes.",
      "Frustration often means you care deeply about something. That's not a weakness — it's a sign of your values. What's actually underneath the anger? Sometimes naming it takes away its power.",
    ],
  },

  // ── Loneliness ────────────────────────────────────────────
  {
    keys: ["lonely", "loneliness", "alone", "isolated", "no one", "nobody", "no friends", "nobody cares", "no one cares", "feel disconnected"],
    replies: [
      "Loneliness is one of the most painful human experiences — and one of the most common. You are not alone in feeling alone. Even a brief connection helps: text someone just to say hi, join an online community, or talk to me right here.",
      "The feeling of loneliness doesn't mean you are unlovable — it means your need for connection isn't being met right now. Small steps help: smile at a stranger, comment on something online, or call a family member. Each tiny connection rewires the brain.",
      "I'm here with you right now, and I'm glad you reached out. Loneliness tends to shrink when we talk about it. What's making you feel disconnected lately?",
    ],
  },

  // ── Relationship / Heartbreak ─────────────────────────────
  {
    keys: ["breakup", "break up", "heartbreak", "heartbroken", "relationship", "partner", "boyfriend", "girlfriend", "divorce", "rejected", "rejection", "cheated", "betrayed"],
    replies: [
      "Heartbreak genuinely hurts — neuroscience shows it activates the same brain regions as physical pain. Allow yourself to grieve. Don't rush the process, don't numb it. Cry if you need to. Then, when ready, focus on rediscovering who you are outside of that relationship.",
      "Breakups can shatter your sense of identity, and that's completely normal. Give yourself permission to feel all of it. Then, bit by bit: reconnect with friends, revisit hobbies you dropped, and remember that your worth isn't determined by any one relationship.",
    ],
  },

  // ── Work & Study Stress ───────────────────────────────────
  {
    keys: ["work", "job", "boss", "colleague", "coworker", "study", "exam", "deadline", "assignment", "university", "college", "school", "failing", "fail", "grades", "pressure"],
    replies: [
      "Work and study stress are real. Your brain performs best in short focused bursts — try the Pomodoro method: work for 25 minutes, rest for 5, repeat. One task at a time. Your productivity will increase and your stress will decrease.",
      "Remember: you are not your grades, your job title, or your productivity. Those are things you do — not who you are. Take a 10-minute break right now. Step away, breathe, hydrate. You'll return sharper.",
      "When you're overwhelmed with work or study, try the 2-minute rule: if a task takes less than 2 minutes, do it now. For bigger tasks, just commit to starting for 5 minutes. Starting is almost always the hardest part.",
    ],
  },

  // ── Breathing ─────────────────────────────────────────────
  {
    keys: ["breathe", "breathing", "breath", "breathwork", "box breathing", "calm down", "help me breathe"],
    replies: [
      "Let's breathe together right now:\n\n🟣 Box Breathing (great for stress):\n• Inhale for 4 counts\n• Hold for 4 counts\n• Exhale for 4 counts\n• Hold for 4 counts\n• Repeat 4 times\n\nThis balances your nervous system within minutes.",
      "Here's the 4-7-8 technique — one of the most effective for anxiety and sleep:\n\n• Inhale through your nose for 4 seconds\n• Hold your breath for 7 seconds\n• Exhale completely through your mouth for 8 seconds\n\nDo this 3–4 times. You should feel calmer within 2 minutes.",
      "Try coherent breathing — the simplest and most powerful:\n\n• Breathe in for 5 seconds\n• Breathe out for 5 seconds\n• Repeat for 3–5 minutes\n\nThis syncs your heart rate variability and activates your calm response. Ready? Breathe in... 1... 2... 3... 4... 5...",
    ],
  },

  // ── Meditation & Mindfulness ──────────────────────────────
  {
    keys: ["meditat", "mindful", "mindfulness", "present", "awareness", "grounding", "ground"],
    replies: [
      "Try this 1-minute mindfulness reset:\n\n1. Close your eyes (or soften your gaze)\n2. Notice 3 sounds around you — don't judge them, just notice\n3. Feel 3 physical sensations — your feet on the floor, air on your skin\n4. Take one slow, deliberate breath\n\nYou're now in the present moment.",
      "Mindfulness doesn't require silence or 30 minutes. Right now: look at one object near you. Notice its color, texture, shape. Really look at it for 20 seconds. Your mind will stop racing. This is mindfulness.",
    ],
  },

  // ── Exercise & Movement ───────────────────────────────────
  {
    keys: ["exercise", "workout", "walk", "walking", "yoga", "movement", "gym", "run", "running", "physical", "body"],
    replies: [
      "Movement is medicine — even 10 minutes of walking raises dopamine and serotonin. You don't need a gym. Step outside, do 10 jumping jacks, stretch for 5 minutes, or dance to one song. Any movement counts and all of it helps.",
      "Physical activity is one of the fastest ways to shift your mental state. When you move your body, you signal to your brain that you're safe and capable. Start small: stand up, roll your shoulders, take 5 deep breaths, and go from there.",
    ],
  },

  // ── Gratitude & Positivity ────────────────────────────────
  {
    keys: ["good", "grateful", "gratitude", "thankful", "happy", "excited", "great", "wonderful", "amazing", "better", "improved", "progress", "positive"],
    replies: [
      "That's genuinely wonderful to hear! 🌟 Positive moments are worth anchoring. Take a second to really let this feeling settle in — your brain needs to register good experiences, it doesn't do so automatically. What's making things feel better?",
      "I love hearing this! Gratitude literally rewires your brain over time. Keep a note of this moment — even a one-line journal entry. What's one thing or person you're especially grateful for right now?",
    ],
  },

  // ── Self-confidence & Self-worth ──────────────────────────
  {
    keys: ["confidence", "confident", "self-esteem", "self esteem", "insecure", "worthless", "not good enough", "failure", "loser", "ugly", "hate myself", "hate myself"],
    replies: [
      "Your inner critic is loud right now — but it's not telling the truth. Every person you admire has felt exactly this way at some point. You are enough, right now, as you are. What's one thing you've done well this week, however small?",
      "Low self-worth often comes from comparing your insides to other people's outsides. The comparison is never fair. Focus on your own growth: where were you 6 months ago vs today? Progress is happening, even when you can't see it.",
    ],
  },

  // ── Grief & Loss ──────────────────────────────────────────
  {
    keys: ["grief", "grieving", "loss", "lost someone", "died", "death", "funeral", "miss them", "missing someone", "passed away"],
    replies: [
      "Grief has no timeline and no right way to look. Whatever you're feeling — numbness, sadness, anger, guilt, relief — all of it is valid. Loss is love with nowhere to go. Be gentle with yourself through this.",
      "I'm so sorry for your loss. Grief is exhausting in a way that's hard to explain to people who haven't experienced it. Please don't try to rush through it or 'be strong.' Cry when you need to. Rest. Accept support when it's offered.",
    ],
  },

  // ── Trauma ────────────────────────────────────────────────
  {
    keys: ["trauma", "traumatic", "abuse", "abused", "ptsd", "flashback", "nightmare", "bad memory", "assault", "violence"],
    replies: [
      "What you've been through is real and it matters. Trauma responses — flashbacks, avoidance, hypervigilance — are your nervous system trying to protect you. You are not broken. Please consider speaking with a trauma-informed therapist when you're ready.",
      "I hear you, and I want you to know: what happened to you was not your fault. Your reactions since are completely normal responses to abnormal experiences. You deserve proper support — talking to a professional can make a real difference.",
    ],
  },

  // ── Can't focus / ADHD ────────────────────────────────────
  {
    keys: ["focus", "concentrate", "distracted", "distraction", "adhd", "attention", "procrastinat", "can't start", "cannot start"],
    replies: [
      "When focus feels impossible, your brain often needs novelty or urgency. Try: set a 10-minute timer and commit to only ONE task until it rings. No multitasking. Often you'll want to keep going once you've started — starting is the hard part.",
      "Distraction is your brain looking for dopamine hits. Give it a healthy one first: splash cold water on your face, do 10 jumping jacks, or drink a glass of water. Then sit down, put your phone in another room, and work for just 15 minutes.",
    ],
  },

  // ── Need to talk / just venting ───────────────────────────
  {
    keys: ["need to talk", "want to talk", "just venting", "vent", "listen to me", "no one listens", "nobody listens", "feeling lost", "don't know what to do"],
    replies: [
      "I'm here and I'm listening — completely. You don't need to have it figured out or make sense of it. Just say what's on your mind. I'll be here for as long as you need.",
      "Sometimes you just need to get it out — and that's completely valid. Talk to me. I won't judge, I won't rush you. What's been weighing on you?",
    ],
  },

  // ── Coping strategies ─────────────────────────────────────
  {
    keys: ["cope", "coping", "manage", "strategies", "tips", "advice", "how to feel better", "what should i do", "what can i do"],
    replies: [
      "Here are 5 evidence-backed coping strategies:\n\n1. 🌬️ Box breathing (4-4-4-4)\n2. 🚶 10-minute walk outside\n3. 📓 Write 3 things you're grateful for\n4. 💧 Drink a full glass of water\n5. 📞 Text or call one person you trust\n\nWhich feels most doable right now?",
      "Reliable coping tools that actually work: journaling (dumps the mental load), physical movement (resets body chemistry), talking to someone (connection heals), creative outlets (redirects mental energy), and time in nature (calms the nervous system). Which one resonates with where you are right now?",
    ],
  },

  // ── Tell me more (follow-up) ──────────────────────────────
  {
    keys: ["tell me more", "more", "continue", "go on", "what else", "and then", "explain"],
    replies: [
      "Of course. I want you to know that everything you share here stays private — this is your space. Keep going; I'm listening.",
      "Please continue — I'm fully here with you. Sometimes just putting things into words is itself a form of relief.",
    ],
  },

  // ── Gratitude toward the bot ──────────────────────────────
  {
    keys: ["thank you", "thanks", "that helped", "helpful", "this helped", "appreciate", "you're great", "you are great"],
    replies: [
      "I'm really glad that helped 💜 You did the hard part by reaching out and engaging. How are you feeling now?",
      "You're very welcome. Remember — the strength was already in you. I just helped you access it. Come back anytime.",
    ],
  },

  // ── Goodbye ───────────────────────────────────────────────
  {
    keys: ["bye", "goodbye", "see you", "later", "take care", "good night", "goodnight", "cya"],
    replies: [
      "Take care of yourself 💜 Remember: you can always come back here whenever you need. You're not alone.",
      "Goodbye for now! Be gentle with yourself today. You've got this — and I'll be right here whenever you need me.",
    ],
  },
];

// Rotating index per-rule for reply variety
const ruleCounters = new Array(RULES.length).fill(0);

function getOfflineReply(text) {
  const t = text.toLowerCase();

  for (let i = 0; i < RULES.length; i++) {
    const rule = RULES[i];
    if (rule.keys.some((k) => t.includes(k))) {
      const replies = rule.replies;
      const reply = replies[ruleCounters[i] % replies.length];
      ruleCounters[i]++;
      return { text: reply, crisis: !!rule.crisis };
    }
  }

  // Fallback responses — empathetic, open-ended
  const fallbacks = [
    "I hear you. That sounds like it really matters. Can you tell me a little more about what you're going through?",
    "Thank you for sharing that with me. I want to understand better — what's weighing on you the most right now?",
    "I'm here and I'm listening. Sometimes just expressing something out loud helps. What's on your mind?",
    "That's worth talking about. You've taken the first step by reaching out. What would feel most helpful to explore right now?",
    "I may not have all the answers, but I'm fully here with you. Tell me more — I'm not going anywhere.",
  ];
  const idx = Math.floor(Math.random() * fallbacks.length);
  return { text: fallbacks[idx], crisis: false };
}

function containsCrisis(text = "") {
  const crisisRule = RULES.find((r) => r.crisis);
  return crisisRule?.keys.some((k) => text.toLowerCase().includes(k)) ?? false;
}

function estimateTypingDelay(text) {
  return Math.min(1800, Math.max(700, text.length * 10));
}

/* ─────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────── */

const WELCOME = {
  sender: "ai",
  text: "Hello! 👋 I'm your NeuralCalm AI companion — always here, always private, and fully offline. Whether you're feeling anxious, stressed, low, or just need to talk, I'm listening. How are you feeling right now?",
  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  iso: new Date().toISOString(),
};

const QUICK_REPLIES = ["I feel anxious", "Help me breathe", "I can't sleep", "I feel overwhelmed", "Tell me more"];

function AiChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);

  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // auto-scroll
  useEffect(() => {
    const el = chatContainerRef.current;
    if (!el) return;
    const onScroll = () => {
      setIsAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isAtBottom) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isAtBottom]);

  const pushMessage = (msg) => setMessages((prev) => [...prev, msg]);

  const handleSend = async (manualText) => {
    const text = (manualText ?? input).trim();
    if (!text || loading) return;
    if (text.length > 500) return;

    const nowIso = new Date().toISOString();
    pushMessage({
      sender: "user",
      text,
      time: new Date(nowIso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      iso: nowIso,
    });
    setInput("");

    // Show crisis banner immediately if needed
    if (containsCrisis(text)) setShowEmergency(true);

    setLoading(true);
    const { text: reply, crisis } = getOfflineReply(text);
    const delay = estimateTypingDelay(reply);

    await new Promise((r) => setTimeout(r, delay));

    const replyIso = new Date().toISOString();
    pushMessage({
      sender: "ai",
      text: reply,
      time: new Date(replyIso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      iso: replyIso,
    });

    if (crisis) setShowEmergency(true);
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    setShowEmergency(false);
    setShowClearModal(false);
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f0c29]">
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%,100% { opacity:1; } 50% { opacity:0.35; }
        }
        .nc-bounce { animation: bounce 1s infinite; }
        .nc-bounce-2 { animation: bounce 1s 0.15s infinite; }
        .nc-bounce-3 { animation: bounce 1s 0.3s infinite; }
        @keyframes bounce {
          0%,100% { transform:translateY(0); }
          50%      { transform:translateY(-5px); }
        }
      `}</style>

      <div className="relative w-full max-w-3xl mx-auto px-4 py-8">
        {/* Background orbs */}
        <div className="absolute top-[-200px] left-[-150px] w-[600px] h-[600px] bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] bg-gradient-to-tl from-cyan-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* ── Header ── */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg p-5 mb-4 flex justify-between items-center border border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#38bdf8] flex items-center justify-center text-sm font-bold text-white shadow-lg">
              NC
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#f0ecff]">NeuralCalm AI</h1>
              <p className="text-xs text-[#6b63a0]">Mental wellness companion · Always available</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium bg-emerald-400/10 px-3 py-1.5 rounded-full border border-emerald-400/20">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" style={{ animation: "blink 2s ease-in-out infinite" }} />
              Always Online
            </div>
            <button
              onClick={() => setShowClearModal(true)}
              className="text-xs text-[#cbd5e1]/60 hover:text-[#cbd5e1] bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition"
            >
              Clear
            </button>
          </div>
        </div>

        {/* ── Crisis Banner ── */}
        {showEmergency && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-sm relative z-10">
            <p className="font-bold mb-1">🚨 You're not alone — help is available right now</p>
            <p>iCall India: <strong>9152987821</strong> &nbsp;·&nbsp; Vandrevala Foundation: <strong>1860-2662-345</strong></p>
            <button onClick={() => setShowEmergency(false)} className="absolute top-3 right-3 text-red-300 hover:text-white text-lg leading-none">×</button>
          </div>
        )}

        {/* ── Chat Area ── */}
        <div
          ref={chatContainerRef}
          className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-lg p-6 mb-4 relative z-10 overflow-y-auto"
          style={{ height: "440px" }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`mb-4 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              style={{ animation: "fadeInUp 360ms ease both", animationDelay: `${Math.min(i * 30, 200)}ms` }}
            >
              {/* AI avatar */}
              {msg.sender === "ai" && (
                <div className="mr-2.5 flex items-end flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#38bdf8] flex items-center justify-center text-xs font-bold text-white shadow">
                    NC
                  </div>
                </div>
              )}

              <div
                title={msg.iso ? new Date(msg.iso).toLocaleString() : ""}
                className={`px-4 py-3 rounded-2xl max-w-sm shadow transition-all ${
                  msg.sender === "user"
                    ? "bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] text-white rounded-br-sm"
                    : "bg-white/10 text-[#c4b5fd] border border-white/10 rounded-bl-sm"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                <p className="text-xs mt-1.5 opacity-50 text-right">{msg.time}</p>
              </div>

              {/* User avatar */}
              {msg.sender === "user" && (
                <div className="ml-2.5 flex items-end flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#38bdf8] flex items-center justify-center text-xs font-bold text-white shadow">
                    {initials}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex justify-start mb-4">
              <div className="mr-2.5 flex items-end">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#38bdf8] flex items-center justify-center text-xs font-bold text-white shadow">
                  NC
                </div>
              </div>
              <div className="bg-white/10 border border-white/10 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                <span className="w-2 h-2 bg-[#a78bfa] rounded-full nc-bounce" />
                <span className="w-2 h-2 bg-[#a78bfa] rounded-full nc-bounce-2" />
                <span className="w-2 h-2 bg-[#a78bfa] rounded-full nc-bounce-3" />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* ── Input Area ── */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-lg p-4 relative z-10">
          {/* Quick replies */}
          <div className="flex flex-wrap gap-2 mb-3">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#7c3aed]/40 rounded-full text-xs text-[#c4b5fd] transition disabled:opacity-40"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Text input row */}
          <div className="flex items-end gap-3">
            <textarea
              ref={inputRef}
              maxLength={500}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share how you're feeling…"
              disabled={loading}
              className="flex-1 px-4 py-3 rounded-xl border border-white/15 bg-white/5 text-[#f0ecff] placeholder-[#6b63a0] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] text-sm resize-none disabled:opacity-50 transition"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className={`px-5 py-3 rounded-xl font-semibold text-sm transition duration-200 flex-shrink-0 ${
                input.trim() && !loading
                  ? "bg-gradient-to-r from-[#7c3aed] to-[#38bdf8] text-white hover:opacity-90 shadow-lg"
                  : "bg-white/10 text-[#6b63a0] cursor-not-allowed"
              }`}
            >
              Send
            </button>
          </div>

          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-[#6b63a0]">{input.length}/500</span>
            <span className="text-xs text-[#6b63a0]/60">Press Enter to send · Shift+Enter for new line</span>
          </div>
        </div>

        {/* ── Clear Chat Modal ── */}
        {showClearModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowClearModal(false)} />
            <div className="bg-[#1a1040] border border-white/10 rounded-2xl p-6 z-10 w-80 shadow-2xl">
              <h3 className="font-bold text-[#f0ecff] mb-2">Clear conversation?</h3>
              <p className="text-sm text-[#a78bfa] mb-5">This will reset the chat back to the welcome message.</p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowClearModal(false)} className="px-4 py-2 text-sm text-[#a78bfa] hover:text-white transition">
                  Cancel
                </button>
                <button onClick={clearChat} className="px-4 py-2 bg-red-500/80 hover:bg-red-500 text-white text-sm rounded-lg transition">
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AiChat;