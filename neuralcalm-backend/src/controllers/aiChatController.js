import * as aiModel from '../models/aiModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * System prompt for Anthropic
 */
const SYSTEM_PROMPT = `You are NeuralCalm AI, a compassionate mental wellness assistant. You help users manage stress, anxiety, and emotional wellbeing. You provide evidence-based advice on meditation, breathing techniques, sleep hygiene, and coping strategies. You are warm, empathetic, and non-judgmental. You never diagnose medical conditions. If someone expresses thoughts of self-harm, you immediately provide crisis resources (iCall India: 9152987821, Vandrevala Foundation: 1860-2662-345). Keep responses concise (under 120 words) and conversational. Always end with an encouraging micro-action the user can take right now.`;

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'self-harm', 'end my life', 'hurt myself', 'want to die'
];

const containsCrisis = (text = '') => {
  const t = text.toLowerCase();
  return CRISIS_KEYWORDS.some(k => t.includes(k));
};

/**
 * POST /api/ai/message
 * Receives user message, calls Anthropic, saves both messages, and returns reply.
 */
export const sendMessage = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { message } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return errorResponse(res, 'Message is required.', 400);
    }

    // Fetch last 10 messages for context window
    const rawHistory = await aiModel.getChatHistory(userId, 10);
    const history = Array.isArray(rawHistory) ? rawHistory.slice().reverse() : [];

    // Build prompt: system + history + user
    let promptParts = [SYSTEM_PROMPT, '\n\n'];
    for (const h of history) {
      if (h.sender === 'user') promptParts.push(`User: ${h.message}\n`);
      else promptParts.push(`Assistant: ${h.message}\n`);
    }
    promptParts.push(`User: ${message}\nAssistant:`);
    const prompt = promptParts.join('');

    // Save user message first
    await aiModel.saveChatMessage({ userId, sender: 'user', message });

    if (!process.env.ANTHROPIC_API_KEY) {
      return errorResponse(res, 'Anthropic API key is not configured.', 500);
    }

    // Call Anthropic completion endpoint
    const resp = await fetch('https://api.anthropic.com/v1/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        prompt,
        max_tokens_to_sample: 300,
        temperature: 0.7
      })
    });

    const data = await resp.json();
    const reply = (data?.completion || data?.completion_text || data?.text || '').toString().trim();
    const timestamp = new Date().toISOString();

    // Save AI response
    await aiModel.saveChatMessage({ userId, sender: 'ai', message: reply });

    const isCrisis = containsCrisis(reply);

    return successResponse(res, { reply, timestamp, isCrisis });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ai/history
 * Return last 50 messages (route already implemented in model layer)
 */
export const getHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const rows = await aiModel.getChatHistory(userId, 50);
    // normalize to chronological order
    const history = (rows || []).slice().reverse().map(r => ({
      sender: r.sender,
      text: r.message,
      sent_at: r.sent_at
    }));
    return successResponse(res, { history });
  } catch (error) {
    next(error);
  }
};

export default { sendMessage, getHistory };
