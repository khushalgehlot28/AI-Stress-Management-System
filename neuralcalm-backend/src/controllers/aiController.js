import * as aiModel from '../models/aiModel.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const getChatHistory = async (req, res, next) => {
  try {
    const history = await aiModel.getChatHistory(req.user.id);
    return successResponse(res, { history: history.reverse() });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;
    await aiModel.saveChatMessage({ userId, sender: 'user', message });

    if (!process.env.ANTHROPIC_API_KEY) {
      return errorResponse(res, 'Anthropic API key is required.', 500);
    }

    const humanPrompt = `User: ${message}\nAI:`;
    const response = await fetch('https://api.anthropic.com/v1/complete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`
      },
      body: JSON.stringify({
        model: 'claude-2.1',
        prompt: `${humanPrompt}`,
        max_tokens_to_sample: 300,
        temperature: 0.7
      })
    });

    const result = await response.json();
    const aiReply = result?.completion || 'I am here to support you. Please try again later.';
    await aiModel.saveChatMessage({ userId, sender: 'ai', message: aiReply });

    return successResponse(res, { reply: aiReply });
  } catch (error) {
    next(error);
  }
};
