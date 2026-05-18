import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

/* ─────────────────────────────────────────────────────────────
   OFFLINE RESPONSE ENGINE
───────────────────────────────────────────────────────────── */

const RULES = [
  {
    keys: ["suicide", "kill myself", "end my life", "want to die", "i want to die", "hurt myself", "self-harm", "self harm", "cutting myself", "no reason to live"],
    replies: [
      "You matter deeply, and I'm so glad you reached out right now. Please contact iCall India: 9152987821 or Vandrevala Foundation: 1860-2662-345 — they are available 24/7. You don't have to face this alone.",
      "What you're feeling is real and it's serious — please reach out to a crisis line immediately. iCall India: 9152987821 or Vandrevala Foundation: 1860-2662-345. Your life has enormous value.",
    ],
    crisis: true,
  },
  {
    keys: ["hello", "hi", "hey", "good morning", "good evening", "good afternoon", "howdy", "what's up", "sup"],
    replies: [
      "Hello! 👋 I'm your NeuralCalm AI companion — always here, always offline. How are you feeling right now?",
      "Hi there! I'm glad you stopped by. This is a safe, private space just for you. What's on your mind today?",
      "Hey! Welcome back. Whether it's stress, anxiety, or just needing someone to talk to — I'm here. How are you doing?",
    ],
  },
  {
    keys: ["how are you", "how r u", "are you okay", "who are you", "what are you", "what can you do"],
    replies: [
      "I'm your always-on wellness companion — calm, patient, and fully private. I'm here to listen, guide breathing exercises, and offer coping strategies. How are YOU doing today?",
      "I'm doing great, thank you for asking! I'm NeuralCalm AI — built to support your mental wellness anytime, anywhere. What would you like to talk about?",
    ],
  },
  {
    keys: ["anxious", "anxiety", "worried", "worry", "nervous", "scared", "fear", "panic attack", "panicking", "heart racing", "chest tight", "chest pain", "hyperventilat"],
    replies: [
      "Anxiety is your mind trying to protect you — but right now it's working overtime. Try the 5-4-3-2-1 grounding method: name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This brings you back to the present moment.",
      "You're safe right now, even if it doesn't feel that way. Let's breathe together: inhale slowly for 4 counts... hold for 7... exhale completely for 8 counts. Repeat this 3 times. This activates your parasympathetic nervous system and calms the body.",
      "Panic and anxiety peak within 10 minutes and then start to drop — you will get through this. Feel your feet flat on the floor. Take one slow breath. You are here, you are safe, and this will pass.",
    ],
  },
  {
    keys: ["stressed", "stress", "overwhelmed", "overwhelm", "too much", "can't handle", "cannot handle", "falling apart", "breaking down", "burnt out", "burnout", "exhausted"],
    replies: [
      "When everything feels like too much, the answer is always: do LESS, not more. Pick just ONE thing you can do in the next 30 minutes. Leave everything else. Progress beats perfection every single time.",
      "Overwhelm is a signal, not a verdict. Your brain is telling you it needs a reset. Try this: stand up, shake your hands out, take 3 deep breaths, drink a glass of water. Seriously — those four steps change your body chemistry.",
      "You don't have to solve everything today. Write down the top 3 things stressing you, then cross out the ones you can't control. Only work on what's left. Small wins compound into big relief.",
    ],
  },
  {
    keys: ["sleep", "can't sleep", "cannot sleep", "insomnia", "sleepless", "tired", "fatigued", "fatigue", "awake at night", "can't rest", "rest"],
    replies: [
      "Sleep struggles are exhausting (literally). Try this tonight: dim all lights 30 mins before bed, set your phone face-down, and practice 4-7-8 breathing — inhale 4s, hold 7s, exhale 8s. Do it 4 times. It's backed by science for sleep onset.",
      "Your body wants to sleep — sometimes the mind just won't cooperate. Try the military sleep method: relax your face muscles, drop your shoulders, breathe out slowly, and picture yourself in a calm place. Most people fall asleep within 2 minutes of practice.",
      "Tiredness and insomnia are often caused by an overactive mind. Try the 'cognitive shuffle' — picture random, unconnected images rapidly (a red kite, a spoon, a mountain). This confuses your brain's threat detection and allows sleep to come.",
    ],
  },
  {
    keys: ["sad", "sadness", "depressed", "depression", "hopeless", "empty", "worthless", "numb", "crying", "cry", "tears", "low", "miserable", "unhappy", "no motivation", "don't care"],
    replies: [
      "What you're feeling is completely valid. Depression lies — it tells you things won't improve when they can and do. One tiny action can shift your mood: go outside for 5 minutes, text someone you trust, or put on a song you love. Just one small thing.",
      "Feeling low doesn't mean you are broken. It means you are human. Be as kind to yourself as you would be to a friend going through this. What's one thing — however small — that brought you even a flicker of comfort recently?",
      "I hear you. These feelings are real and they're heavy. You don't have to perform happiness right now. But please don't isolate — connection is one of the most powerful antidepressants that exists. Is there one person you could reach out to today?",
    ],
  },
  {
    keys: ["angry", "anger", "furious", "frustrated", "frustration", "rage", "mad", "irritated", "annoyed", "pissed", "livid"],
    replies: [
      "Anger is energy — it needs somewhere to go. Try this: squeeze your fists as hard as you can for 5 seconds, then release completely. Repeat 3 times. This physically discharges the tension your body is holding.",
      "It's absolutely okay to feel angry. Before you act on it, try this: Take 3 deep breaths through your nose. Count to 10 slowly. Ask yourself: 'Will this matter in a week?' If not, let yourself step away. If yes, address it calmly when the heat passes.",
      "Frustration often means you care deeply about something. That's not a weakness — it's a sign of your values. What's actually underneath the anger? Sometimes naming it takes away its power.",
    ],
  },
  {
    keys: ["lonely", "loneliness", "alone", "isolated", "no one", "nobody", "no friends", "nobody cares", "no one cares", "feel disconnected"],
    replies: [
      "Loneliness is one of the most painful human experiences — and one of the most common. You are not alone in feeling alone. Even a brief connection helps: text someone just to say hi, join an online community, or talk to me right here.",
      "The feeling of loneliness doesn't mean you are unlovable — it means your need for connection isn't being met right now. Small steps help: smile at a stranger, comment on something online, or call a family member. Each tiny connection rewires the brain.",
      "I'm here with you right now, and I'm glad you reached out. Loneliness tends to shrink when we talk about it. What's making you feel disconnected lately?",
    ],
  },
  {
    keys: ["breakup", "break up", "heartbreak", "heartbroken", "relationship", "partner", "boyfriend", "girlfriend", "divorce", "rejected", "rejection", "cheated", "betrayed"],
    replies: [
      "Heartbreak genuinely hurts — neuroscience shows it activates the same brain regions as physical pain. Allow yourself to grieve. Don't rush the process, don't numb it. Cry if you need to. Then, when ready, focus on rediscovering who you are outside of that relationship.",
      "Breakups can shatter your sense of identity, and that's completely normal. Give yourself permission to feel all of it. Then, bit by bit: reconnect with friends, revisit hobbies you dropped, and remember that your worth isn't determined by any one relationship.",
    ],
  },
  {
    keys: ["work", "job", "boss", "colleague", "coworker", "study", "exam", "deadline", "assignment", "university", "college", "school", "failing", "fail", "grades", "pressure"],
    replies: [
      "Work and study stress are real. Your brain performs best in short focused bursts — try the Pomodoro method: work for 25 minutes, rest for 5, repeat. One task at a time. Your productivity will increase and your stress will decrease.",
      "Remember: you are not your grades, your job title, or your productivity. Those are things you do — not who you are. Take a 10-minute break right now. Step away, breathe, hydrate. You'll return sharper.",
      "When you're overwhelmed with work or study, try the 2-minute rule: if a task takes less than 2 minutes, do it now. For bigger tasks, just commit to starting for 5 minutes. Starting is almost always the hardest part.",
    ],
  },
  {
    keys: ["breathe", "breathing", "breath", "breathwork", "box breathing", "calm down", "help me breathe"],
    replies: [
      "Let's breathe together right now:\n\n🟣 Box Breathing (great for stress):\n• Inhale for 4 counts\n• Hold for 4 counts\n• Exhale for 4 counts\n• Hold for 4 counts\n• Repeat 4 times\n\nThis balances your nervous system within minutes.",
      "Here's the 4-7-8 technique — one of the most effective for anxiety and sleep:\n\n• Inhale through your nose for 4 seconds\n• Hold your breath for 7 seconds\n• Exhale completely through your mouth for 8 seconds\n\nDo this 3–4 times. You should feel calmer within 2 minutes.",
      "Try coherent breathing — the simplest and most powerful:\n\n• Breathe in for 5 seconds\n• Breathe out for 5 seconds\n• Repeat for 3–5 minutes\n\nThis syncs your heart rate variability and activates your calm response. Ready? Breathe in... 1... 2... 3... 4... 5...",
    ],
  },
  {
    keys: ["meditat", "mindful", "mindfulness", "present", "awareness", "grounding", "ground"],
    replies: [
      "Try this 1-minute mindfulness reset:\n\n1. Close your eyes (or soften your gaze)\n2. Notice 3 sounds around you — don't judge them, just notice\n3. Feel 3 physical sensations — your feet on the floor, air on your skin\n4. Take one slow, deliberate breath\n\nYou're now in the present moment.",
      "Mindfulness doesn't require silence or 30 minutes. Right now: look at one object near you. Notice its color, texture, shape. Really look at it for 20 seconds. Your mind will stop racing. This is mindfulness.",
    ],
  },
  {
    keys: ["exercise", "workout", "walk", "walking", "yoga", "movement", "gym", "run", "running", "physical", "body"],
    replies: [
      "Movement is medicine — even 10 minutes of walking raises dopamine and serotonin. You don't need a gym. Step outside, do 10 jumping jacks, stretch for 5 minutes, or dance to one song. Any movement counts and all of it helps.",
      "Physical activity is one of the fastest ways to shift your mental state. When you move your body, you signal to your brain that you're safe and capable. Start small: stand up, roll your shoulders, take 5 deep breaths, and go from there.",
    ],
  },
  {
    keys: ["good", "grateful", "gratitude", "thankful", "happy", "excited", "great", "wonderful", "amazing", "better", "improved", "progress", "positive"],
    replies: [
      "That's genuinely wonderful to hear! 🌟 Positive moments are worth anchoring. Take a second to really let this feeling settle in — your brain needs to register good experiences, it doesn't do so automatically. What's making things feel better?",
      "I love hearing this! Gratitude literally rewires your brain over time. Keep a note of this moment — even a one-line journal entry. What's one thing or person you're especially grateful for right now?",
    ],
  },
  {
    keys: ["confidence", "confident", "self-esteem", "self esteem", "insecure", "worthless", "not good enough", "failure", "loser", "ugly", "hate myself"],
    replies: [
      "Your inner critic is loud right now — but it's not telling the truth. Every person you admire has felt exactly this way at some point. You are enough, right now, as you are. What's one thing you've done well this week, however small?",
      "Low self-worth often comes from comparing your insides to other people's outsides. The comparison is never fair. Focus on your own growth: where were you 6 months ago vs today? Progress is happening, even when you can't see it.",
    ],
  },
  {
    keys: ["grief", "grieving", "loss", "lost someone", "died", "death", "funeral", "miss them", "missing someone", "passed away"],
    replies: [
      "Grief has no timeline and no right way to look. Whatever you're feeling — numbness, sadness, anger, guilt, relief — all of it is valid. Loss is love with nowhere to go. Be gentle with yourself through this.",
      "I'm so sorry for your loss. Grief is exhausting in a way that's hard to explain to people who haven't experienced it. Please don't try to rush through it or 'be strong.' Cry when you need to. Rest. Accept support when it's offered.",
    ],
  },
  {
    keys: ["trauma", "traumatic", "abuse", "abused", "ptsd", "flashback", "nightmare", "bad memory", "assault", "violence"],
    replies: [
      "What you've been through is real and it matters. Trauma responses — flashbacks, avoidance, hypervigilance — are your nervous system trying to protect you. You are not broken. Please consider speaking with a trauma-informed therapist when you're ready.",
      "I hear you, and I want you to know: what happened to you was not your fault. Your reactions since are completely normal responses to abnormal experiences. You deserve proper support — talking to a professional can make a real difference.",
    ],
  },
  {
    keys: ["focus", "concentrate", "distracted", "distraction", "adhd", "attention", "procrastinat", "can't start", "cannot start"],
    replies: [
      "When focus feels impossible, your brain often needs novelty or urgency. Try: set a 10-minute timer and commit to only ONE task until it rings. No multitasking. Often you'll want to keep going once you've started — starting is the hard part.",
      "Distraction is your brain looking for dopamine hits. Give it a healthy one first: splash cold water on your face, do 10 jumping jacks, or drink a glass of water. Then sit down, put your phone in another room, and work for just 15 minutes.",
    ],
  },
  {
    keys: ["need to talk", "want to talk", "just venting", "vent", "listen to me", "no one listens", "nobody listens", "feeling lost", "don't know what to do"],
    replies: [
      "I'm here and I'm listening — completely. You don't need to have it figured out or make sense of it. Just say what's on your mind. I'll be here for as long as you need.",
      "Sometimes you just need to get it out — and that's completely valid. Talk to me. I won't judge, I won't rush you. What's been weighing on you?",
    ],
  },
  {
    keys: ["cope", "coping", "manage", "strategies", "tips", "advice", "how to feel better", "what should i do", "what can i do"],
    replies: [
      "Here are 5 evidence-backed coping strategies:\n\n1. 🌬️ Box breathing (4-4-4-4)\n2. 🚶 10-minute walk outside\n3. 📓 Write 3 things you're grateful for\n4. 💧 Drink a full glass of water\n5. 📞 Text or call one person you trust\n\nWhich feels most doable right now?",
      "Reliable coping tools that actually work: journaling (dumps the mental load), physical movement (resets body chemistry), talking to someone (connection heals), creative outlets (redirects mental energy), and time in nature (calms the nervous system). Which one resonates with where you are right now?",
    ],
  },
  {
    keys: ["tell me more", "more", "continue", "go on", "what else", "and then", "explain"],
    replies: [
      "Of course. I want you to know that everything you share here stays private — this is your space. Keep going; I'm listening.",
      "Please continue — I'm fully here with you. Sometimes just putting things into words is itself a form of relief.",
    ],
  },
  {
    keys: ["thank you", "thanks", "that helped", "helpful", "this helped", "appreciate", "you're great", "you are great"],
    replies: [
      "I'm really glad that helped 💜 You did the hard part by reaching out and engaging. How are you feeling now?",
      "You're very welcome. Remember — the strength was already in you. I just helped you access it. Come back anytime.",
    ],
  },
  {
    keys: ["bye", "goodbye", "see you", "later", "take care", "good night", "goodnight", "cya"],
    replies: [
      "Take care of yourself 💜 Remember: you can always come back here whenever you need. You're not alone.",
      "Goodbye for now! Be gentle with yourself today. You've got this — and I'll be right here whenever you need me.",
    ],
  },
];

const ruleCounters = new Array(RULES.length).fill(0);

function getOfflineReply(text) {
  const t = text.toLowerCase();
  for (let i = 0; i < RULES.length; i++) {
    const rule = RULES[i];
    if (rule.keys.some((k) => t.includes(k))) {
      const reply = rule.replies[ruleCounters[i] % rule.replies.length];
      ruleCounters[i]++;
      return { text: reply, crisis: !!rule.crisis };
    }
  }
  const fallbacks = [
    "I hear you. That sounds like it really matters. Can you tell me a little more about what you're going through?",
    "Thank you for sharing that with me. I want to understand better — what's weighing on you the most right now?",
    "I'm here and I'm listening. Sometimes just expressing something out loud helps. What's on your mind?",
    "That's worth talking about. You've taken the first step by reaching out. What would feel most helpful to explore right now?",
    "I may not have all the answers, but I'm fully here with you. Tell me more — I'm not going anywhere.",
  ];
  return { text: fallbacks[Math.floor(Math.random() * fallbacks.length)], crisis: false };
}

function containsCrisis(text = "") {
  const r = RULES.find((r) => r.crisis);
  return r?.keys.some((k) => text.toLowerCase().includes(k)) ?? false;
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

  useEffect(() => {
    const el = chatContainerRef.current;
    if (!el) return;
    const onScroll = () =>
      setIsAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isAtBottom) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isAtBottom]);

  const pushMessage = (msg) => setMessages((prev) => [...prev, msg]);

  const handleSend = async (manualText) => {
    const text = (manualText ?? input).trim();
    if (!text || loading || text.length > 500) return;

    const nowIso = new Date().toISOString();
    pushMessage({
      sender: "user",
      text,
      time: new Date(nowIso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      iso: nowIso,
    });
    setInput("");
    if (containsCrisis(text)) setShowEmergency(true);

    setLoading(true);
    const { text: reply, crisis } = getOfflineReply(text);
    await new Promise((r) => setTimeout(r, estimateTypingDelay(reply)));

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
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const clearChat = () => {
    setMessages([WELCOME]);
    setShowEmergency(false);
    setShowClearModal(false);
  };

  const initials = (user?.name || "U")
    .split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  /* ── palette tokens for easy reading ── */
  const C = {
    violet:       "#7C3AED",
    deepPlum:     "#5B2D8E",
    orchid:       "#A855F7",
    pink:         "#EC4899",
    lavenderFog:  "#F3E8FF",
    textDark:     "#3B1366",
    textMid:      "rgba(91,45,142,0.65)",
    textSoft:     "rgba(124,58,237,0.42)",
    glassBg:      "rgba(255,255,255,0.65)",
    glassBorder:  "rgba(168,85,247,0.18)",
  };

  return (
    /* ────────────────────────────────────────────────────────
       PAGE — soft lavender-white light background
    ──────────────────────────────────────────────────────── */
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "linear-gradient(145deg,#f8f4ff 0%,#f0e7ff 38%,#fce7f8 72%,#f8f4ff 100%)" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap');

        .nc-all  { font-family:'DM Sans',sans-serif; }
        .nc-head { font-family:'Syne',sans-serif; }

        /* ── Animations ── */
        @keyframes ncFadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes ncBlink   { 0%,100%{opacity:1} 50%{opacity:.28} }
        @keyframes ncFloat   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes ncSpin    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes ncShimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes ncPulse   { 0%,100%{box-shadow:0 0 0 3px rgba(168,85,247,.14),0 4px 18px rgba(168,85,247,.18)} 50%{box-shadow:0 0 0 5px rgba(168,85,247,.26),0 6px 26px rgba(168,85,247,.32)} }
        @keyframes ncDrift   { 0%,100%{transform:translateY(0) translateX(0);opacity:.22} 40%{transform:translateY(-16px) translateX(8px);opacity:.5} 70%{transform:translateY(-8px) translateX(-6px);opacity:.3} }
        @keyframes ncScan    { 0%{top:0%;opacity:0} 8%{opacity:1} 92%{opacity:1} 100%{top:100%;opacity:0} }
        @keyndef ncBounce    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes ncBounce  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes ncOrbPop  { 0%,100%{transform:scale(1);opacity:.5} 50%{transform:scale(1.07);opacity:.7} }

        .nc-bounce-1 { animation:ncBounce 1s          infinite; }
        .nc-bounce-2 { animation:ncBounce 1s  .15s    infinite; }
        .nc-bounce-3 { animation:ncBounce 1s  .30s    infinite; }
        .nc-float-hdr{ animation:ncFloat  4.5s ease-in-out infinite; }

        /* ── Glass panels ── */
        .nc-glass {
          background:rgba(255,255,255,.66);
          backdrop-filter:blur(24px);
          -webkit-backdrop-filter:blur(24px);
          border:1px solid rgba(168,85,247,.18);
          box-shadow:0 8px 36px rgba(124,58,237,.09),0 1px 0 rgba(255,255,255,.92) inset;
        }
        .nc-glass-chat {
          background:rgba(255,255,255,.52);
          backdrop-filter:blur(20px);
          -webkit-backdrop-filter:blur(20px);
          border:1px solid rgba(168,85,247,.13);
          box-shadow:0 6px 32px rgba(124,58,237,.07),0 1px 0 rgba(255,255,255,.9) inset;
        }

        /* ── Shimmer title ── */
        .nc-title {
          background:linear-gradient(90deg,#7C3AED,#A855F7,#EC4899,#7C3AED);
          background-size:200% auto;
          -webkit-background-clip:text;
          -webkit-text-fill-color:transparent;
          background-clip:text;
          animation:ncShimmer 3.5s linear infinite;
        }

        /* ── CTA button ── */
        .nc-send-btn {
          background:linear-gradient(135deg,#7C3AED,#A855F7,#EC4899);
          box-shadow:0 4px 18px rgba(168,85,247,.4);
          transition:all .22s ease;
          letter-spacing:.02em;
        }
        .nc-send-btn:hover { transform:translateY(-2px); box-shadow:0 8px 28px rgba(168,85,247,.52); }
        .nc-send-btn:active{ transform:translateY(0); }

        /* ── Quick-reply pills ── */
        .nc-pill {
          background:rgba(168,85,247,.08);
          border:1px solid rgba(168,85,247,.22);
          color:#7C3AED;
          transition:all .2s ease;
          letter-spacing:.01em;
        }
        .nc-pill:hover {
          background:rgba(168,85,247,.16);
          border-color:rgba(168,85,247,.4);
          color:#5B2D8E;
          transform:translateY(-1px);
          box-shadow:0 4px 12px rgba(124,58,237,.16);
        }

        /* ── Avatar pulse ring ── */
        .nc-avatar { animation:ncPulse 3s ease-in-out infinite; }

        /* ── Scrollbar ── */
        .nc-scroll::-webkit-scrollbar       { width:4px; }
        .nc-scroll::-webkit-scrollbar-track { background:transparent; }
        .nc-scroll::-webkit-scrollbar-thumb { background:rgba(168,85,247,.22); border-radius:99px; }

        /* ── Chat bubbles ── */
        .nc-bubble-user {
          background:linear-gradient(135deg,#7C3AED 0%,#A855F7 55%,#EC4899 100%);
          box-shadow:0 4px 18px rgba(168,85,247,.32);
          color:#fff;
        }
        .nc-bubble-ai {
          background:rgba(255,255,255,.76);
          border:1px solid rgba(168,85,247,.17);
          color:#3B1366;
          backdrop-filter:blur(12px);
          box-shadow:0 2px 10px rgba(124,58,237,.06);
          transition:all .2s ease;
        }
        .nc-bubble-ai:hover { border-color:rgba(168,85,247,.3); background:rgba(255,255,255,.9); }

        /* ── Textarea ── */
        .nc-input {
          background:rgba(255,255,255,.72);
          border:1px solid rgba(168,85,247,.2);
          color:#3B1366;
          transition:all .2s ease;
        }
        .nc-input::placeholder { color:rgba(168,85,247,.36); }
        .nc-input:focus {
          outline:none;
          border-color:rgba(168,85,247,.48);
          background:rgba(255,255,255,.92);
          box-shadow:0 0 0 3px rgba(168,85,247,.1),0 2px 14px rgba(168,85,247,.07);
        }

        /* ── Particle ── */
        .nc-dot {
          position:absolute;
          width:4px; height:4px;
          border-radius:50%;
          pointer-events:none;
        }
      `}</style>

      {/* ── Ambient orbs ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex:0 }}>
        <div style={{ position:"absolute", top:"-12%", left:"-9%", width:"680px", height:"680px",
          background:"radial-gradient(circle,rgba(168,85,247,.13) 0%,transparent 68%)",
          borderRadius:"50%", filter:"blur(32px)", animation:"ncOrbPop 7s ease-in-out infinite" }} />
        <div style={{ position:"absolute", bottom:"-10%", right:"-9%", width:"600px", height:"600px",
          background:"radial-gradient(circle,rgba(236,72,153,.11) 0%,transparent 68%)",
          borderRadius:"50%", filter:"blur(32px)", animation:"ncOrbPop 9s ease-in-out 1.2s infinite" }} />
        <div style={{ position:"absolute", top:"42%", left:"50%", transform:"translate(-50%,-50%)",
          width:"420px", height:"420px",
          background:"radial-gradient(circle,rgba(124,58,237,.07) 0%,transparent 70%)",
          borderRadius:"50%", filter:"blur(50px)" }} />

        {/* particles */}
        {[
          { top:"10%",  left:"16%", delay:"0s",   c:"rgba(168,85,247,.48)" },
          { top:"23%",  left:"73%", delay:"1.2s", c:"rgba(236,72,153,.42)" },
          { top:"53%",  left:"6%",  delay:"0.7s", c:"rgba(168,85,247,.38)" },
          { top:"68%",  left:"83%", delay:"1.8s", c:"rgba(236,72,153,.38)" },
          { top:"38%",  left:"90%", delay:"0.3s", c:"rgba(124,58,237,.42)" },
          { top:"78%",  left:"28%", delay:"2.1s", c:"rgba(168,85,247,.33)" },
          { top:"13%",  left:"58%", delay:"1.5s", c:"rgba(236,72,153,.38)" },
        ].map((p, i) => (
          <div key={i} className="nc-dot" style={{
            top:p.top, left:p.left, background:p.c,
            animation:`ncDrift ${4.5+i*.4}s ease-in-out ${p.delay} infinite`,
          }} />
        ))}
      </div>

      {/* ── Content wrapper ── */}
      <div className="nc-all relative w-full max-w-3xl mx-auto px-4 py-8" style={{ zIndex:1 }}>

        {/* ════════════════════ HEADER ════════════════════ */}
        <div className="nc-glass nc-float-hdr rounded-3xl p-5 mb-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="nc-head nc-avatar w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold text-white"
                style={{
                  background:"linear-gradient(135deg,#5B2D8E,#7C3AED,#A855F7)",
                  letterSpacing:".05em",
                }}>
                NC
              </div>
              {/* spinning halo */}
              <div style={{
                position:"absolute", inset:"-4px",
                border:"1.5px solid transparent",
                borderTopColor:"rgba(168,85,247,.65)",
                borderRightColor:"rgba(236,72,153,.3)",
                borderRadius:"18px",
                animation:"ncSpin 3s linear infinite",
              }} />
            </div>

            <div>
              <h1 className="nc-head nc-title text-lg font-bold leading-tight" style={{ letterSpacing:".02em" }}>
                NeuralCalm AI
              </h1>
              <p className="text-xs mt-0.5" style={{ color:"rgba(124,58,237,.48)", letterSpacing:".01em" }}>
                Mental wellness companion · Always available
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Online badge */}
            <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full" style={{
              color:"#059669",
              background:"rgba(5,150,105,.07)",
              border:"1px solid rgba(5,150,105,.2)",
              letterSpacing:".02em",
            }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{
                background:"#10B981",
                boxShadow:"0 0 5px #10B981",
                animation:"ncBlink 2s ease-in-out infinite",
              }} />
              Always Online
            </div>

            <button
              onClick={() => setShowClearModal(true)}
              className="text-xs px-3 py-1.5 rounded-xl"
              style={{
                color:"rgba(124,58,237,.48)",
                background:"rgba(168,85,247,.06)",
                border:"1px solid rgba(168,85,247,.14)",
                transition:"all .2s",
              }}
              onMouseEnter={e=>{ e.currentTarget.style.color="#5B2D8E"; e.currentTarget.style.background="rgba(168,85,247,.12)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.color="rgba(124,58,237,.48)"; e.currentTarget.style.background="rgba(168,85,247,.06)"; }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* ════════════════════ CRISIS BANNER ════════════════════ */}
        {showEmergency && (
          <div className="mb-4 p-4 rounded-2xl relative" style={{
            background:"rgba(239,68,68,.07)",
            border:"1px solid rgba(239,68,68,.22)",
            backdropFilter:"blur(12px)",
            boxShadow:"0 4px 18px rgba(239,68,68,.09)",
            animation:"ncFadeUp 300ms ease both",
          }}>
            <p className="nc-head font-bold mb-1" style={{ color:"#DC2626" }}>
              🚨 You're not alone — help is available right now
            </p>
            <p className="text-sm" style={{ color:"#B91C1C" }}>
              iCall India: <strong>9152987821</strong> &nbsp;·&nbsp; Vandrevala Foundation: <strong>1860-2662-345</strong>
            </p>
            <button
              onClick={() => setShowEmergency(false)}
              className="absolute top-3 right-4 text-lg leading-none"
              style={{ color:"rgba(220,38,38,.5)", transition:"color .2s" }}
              onMouseEnter={e=>e.currentTarget.style.color="#DC2626"}
              onMouseLeave={e=>e.currentTarget.style.color="rgba(220,38,38,.5)"}
            >×</button>
          </div>
        )}

        {/* ════════════════════ CHAT AREA ════════════════════ */}
        <div
          ref={chatContainerRef}
          className="nc-glass-chat nc-scroll rounded-3xl p-6 mb-4 relative overflow-y-auto"
          style={{ height:"440px" }}
        >
          {/* scan line */}
          <div style={{
            position:"absolute", left:0, right:0, height:"1px",
            background:"linear-gradient(90deg,transparent,rgba(168,85,247,.18),transparent)",
            animation:"ncScan 10s linear infinite",
            pointerEvents:"none", zIndex:1,
          }} />

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`mb-5 flex ${msg.sender==="user" ? "justify-end" : "justify-start"}`}
              style={{ animation:"ncFadeUp 360ms ease both", animationDelay:`${Math.min(i*30,200)}ms` }}
            >
              {/* AI avatar */}
              {msg.sender==="ai" && (
                <div className="mr-3 flex items-end flex-shrink-0">
                  <div className="nc-head w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                    style={{ background:"linear-gradient(135deg,#5B2D8E,#7C3AED,#A855F7)", boxShadow:"0 2px 10px rgba(124,58,237,.28)" }}>
                    NC
                  </div>
                </div>
              )}

              <div
                title={msg.iso ? new Date(msg.iso).toLocaleString() : ""}
                className={`px-5 py-3.5 ${msg.sender==="user" ? "nc-bubble-user rounded-3xl rounded-br-lg" : "nc-bubble-ai rounded-3xl rounded-bl-lg"}`}
                style={{ maxWidth:"75%" }}
              >
                <p className="text-sm whitespace-pre-wrap leading-relaxed" style={{ letterSpacing:".01em" }}>
                  {msg.text}
                </p>
                <p className="text-xs mt-2 text-right" style={{ opacity: msg.sender==="user" ? .55 : .38 }}>
                  {msg.time}
                </p>
              </div>

              {/* User avatar */}
              {msg.sender==="user" && (
                <div className="ml-3 flex items-end flex-shrink-0">
                  <div className="nc-head w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                    style={{ background:"linear-gradient(135deg,#A855F7,#EC4899)", boxShadow:"0 2px 10px rgba(236,72,153,.28)" }}>
                    {initials}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Typing dots */}
          {loading && (
            <div className="flex justify-start mb-4" style={{ animation:"ncFadeUp 300ms ease both" }}>
              <div className="mr-3 flex items-end">
                <div className="nc-head w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white"
                  style={{ background:"linear-gradient(135deg,#5B2D8E,#7C3AED,#A855F7)", boxShadow:"0 2px 10px rgba(124,58,237,.28)" }}>
                  NC
                </div>
              </div>
              <div className="nc-bubble-ai px-5 py-4 rounded-3xl rounded-bl-lg flex items-center gap-2">
                <span className="w-2 h-2 rounded-full nc-bounce-1" style={{ background:"rgba(168,85,247,.65)" }} />
                <span className="w-2 h-2 rounded-full nc-bounce-2" style={{ background:"rgba(168,85,247,.65)" }} />
                <span className="w-2 h-2 rounded-full nc-bounce-3" style={{ background:"rgba(168,85,247,.65)" }} />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* ════════════════════ INPUT AREA ════════════════════ */}
        <div className="nc-glass rounded-3xl p-5">
          {/* Quick pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="nc-pill px-3.5 py-1.5 rounded-full text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input row */}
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
              className="nc-input flex-1 px-4 py-3 rounded-2xl text-sm resize-none disabled:opacity-50"
              style={{ letterSpacing:".01em" }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className={`px-6 py-3 rounded-2xl font-semibold text-sm flex-shrink-0 ${input.trim()&&!loading ? "nc-send-btn text-white" : "cursor-not-allowed"}`}
              style={!input.trim()||loading ? {
                background:"rgba(168,85,247,.08)",
                color:"rgba(168,85,247,.32)",
                border:"1px solid rgba(168,85,247,.14)",
              } : {}}
            >
              Send
            </button>
          </div>

          <div className="flex justify-between items-center mt-3">
            <span className="text-xs" style={{ color:"rgba(124,58,237,.38)" }}>{input.length}/500</span>
            <span className="text-xs" style={{ color:"rgba(124,58,237,.28)", letterSpacing:".01em" }}>
              Enter to send · Shift+Enter for new line
            </span>
          </div>
        </div>

        {/* ════════════════════ CLEAR MODAL ════════════════════ */}
        {showClearModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ animation:"ncFadeUp 200ms ease both" }}>
            <div
              className="absolute inset-0"
              style={{ background:"rgba(91,45,142,.15)", backdropFilter:"blur(8px)" }}
              onClick={() => setShowClearModal(false)}
            />
            <div className="relative z-10 w-80 rounded-3xl p-7" style={{
              background:"rgba(255,255,255,.9)",
              backdropFilter:"blur(24px)",
              border:"1px solid rgba(168,85,247,.2)",
              boxShadow:"0 20px 56px rgba(124,58,237,.16),0 1px 0 rgba(255,255,255,.95) inset",
            }}>
              <h3 className="nc-head font-bold text-lg mb-2" style={{ color:"#3B1366" }}>
                Clear conversation?
              </h3>
              <p className="text-sm mb-6" style={{ color:"rgba(91,45,142,.6)", lineHeight:1.65 }}>
                This will reset the chat back to the welcome message.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowClearModal(false)}
                  className="px-4 py-2 text-sm rounded-xl"
                  style={{
                    color:"rgba(124,58,237,.58)",
                    background:"rgba(168,85,247,.07)",
                    border:"1px solid rgba(168,85,247,.16)",
                    transition:"all .2s",
                  }}
                  onMouseEnter={e=>e.currentTarget.style.color="#5B2D8E"}
                  onMouseLeave={e=>e.currentTarget.style.color="rgba(124,58,237,.58)"}
                >
                  Cancel
                </button>
                <button
                  onClick={clearChat}
                  className="px-4 py-2 text-sm rounded-xl text-white font-medium"
                  style={{
                    background:"rgba(239,68,68,.72)",
                    border:"1px solid rgba(239,68,68,.28)",
                    boxShadow:"0 4px 12px rgba(239,68,68,.18)",
                    transition:"background .2s",
                  }}
                  onMouseEnter={e=>e.currentTarget.style.background="rgba(239,68,68,.9)"}
                  onMouseLeave={e=>e.currentTarget.style.background="rgba(239,68,68,.72)"}
                >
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