const OpenAI = require('openai');
const config = require('../config');
const logger = require('../utils/logger');
const userService = require('./userService');

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openai.apiKey
    });
    this.model = config.openai.model;
  }

  /**
   * Generate AI response based on user message and personality
   */
  async generateResponse(userMessage, telegramId, context = []) {
    try {
      // Get user profile
      const user = await userService.getUserByTelegramId(telegramId);
      if (!user) {
        return "I'm sorry, I couldn't find your profile. Please start with /start";
      }

      // Build personality context
      const personalityContext = this.buildPersonalityContext(user);

      // Get recent conversations for context
      const recentConversations = await userService.getRecentConversations(telegramId, 5);
      const conversationContext = this.buildConversationContext(recentConversations);

      // Get user goals
      const goals = await userService.getUserGoals(telegramId);
      const goalsContext = this.buildGoalsContext(goals);

      // Build system prompt
      const systemPrompt = this.buildSystemPrompt(personalityContext, goalsContext);

      // Build messages array
      const messages = [
        { role: 'system', content: systemPrompt }
      ];

      // Add conversation context
      if (context && context.length > 0) {
        messages.push(...context);
      }

      // Add recent conversations
      if (conversationContext) {
        messages.push({ role: 'assistant', content: `Recent conversation context: ${conversationContext}` });
      }

      // Add current user message
      messages.push({ role: 'user', content: userMessage });

      // Generate response
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
      });

      const response = completion.choices[0].message.content.trim();
      logger.info(`AI response generated for user ${telegramId}`);
      return response;

    } catch (error) {
      logger.error('Error generating AI response:', error);
      return "I'm sorry, I'm having trouble processing your request right now. Please try again later.";
    }
  }

  /**
   * Build personality context for AI
   */
  buildPersonalityContext(user) {
    const contextParts = [];

    // Chronotype
    if (user.chronotype === 'morning') {
      contextParts.push("You are a morning person who prefers to schedule important tasks early in the day.");
    } else if (user.chronotype === 'evening') {
      contextParts.push("You are an evening person who prefers to schedule important tasks later in the day.");
    }

    // ADHD considerations
    if (user.adhd) {
      contextParts.push("You have ADHD, so you benefit from shorter focus periods, frequent breaks, and clear, structured scheduling.");
    }

    // OCD considerations
    if (user.ocd) {
      contextParts.push("You have OCD, so you prefer consistent, predictable scheduling patterns and detailed planning.");
    }

    // Focus duration
    contextParts.push(`Your optimal focus duration is ${user.focus_duration} minutes.`);

    return contextParts.length > 0 ? contextParts.join(' ') : "You have neutral scheduling preferences.";
  }

  /**
   * Build conversation context from recent messages
   */
  buildConversationContext(conversations) {
    if (!conversations || conversations.length === 0) {
      return '';
    }

    const contextParts = [];
    for (const conv of conversations.slice(0, 3)) { // Last 3 conversations
      contextParts.push(`User: ${conv.user_message.substring(0, 100)}...`);
      contextParts.push(`Assistant: ${conv.bot_response.substring(0, 100)}...`);
    }

    return contextParts.join(' | ');
  }

  /**
   * Build goals context for AI
   */
  buildGoalsContext(goals) {
    if (!goals || goals.length === 0) {
      return "No specific goals set yet.";
    }

    const activeGoals = goals.filter(goal => goal.status === 'active');
    if (activeGoals.length === 0) {
      return "No active goals at the moment.";
    }

    const goalsText = [];
    for (const goal of activeGoals.slice(0, 5)) { // Top 5 goals
      const priorityEmoji = { high: '🔴', medium: '🟡', low: '🟢' }[goal.priority] || '🟡';
      goalsText.push(`${priorityEmoji} ${goal.title}`);
      if (goal.description) {
        goalsText.push(`   Description: ${goal.description}`);
      }
      if (goal.deadline) {
        goalsText.push(`   Deadline: ${goal.deadline}`);
      }
    }

    return goalsText.join('\n');
  }

  /**
   * Build the system prompt for the AI
   */
  buildSystemPrompt(personalityContext, goalsContext) {
    return `You are Bookva, an AI executive assistant designed to help with scheduling and productivity. 

User Profile:
${personalityContext}

Current Goals:
${goalsContext}

Your capabilities:
- Help with scheduling and calendar management
- Provide productivity advice based on personality
- Assist with goal setting and tracking
- Offer scheduling suggestions that align with user preferences
- Respond in a friendly, helpful manner

Guidelines:
- Always consider the user's personality traits when making suggestions
- Be proactive but not overwhelming
- Provide specific, actionable advice
- Keep responses concise but helpful
- Use emojis occasionally to make responses more engaging
- If the user has ADHD, suggest shorter, more frequent breaks
- If the user has OCD, emphasize structure and consistency
- Consider chronotype when suggesting optimal scheduling times

Remember: You're here to help make the user's life more organized and productive while respecting their unique personality and preferences.`;
  }

  /**
   * Generate personality insights
   */
  generatePersonalityInsights(user) {
    const insights = [];

    if (user.chronotype === 'morning') {
      insights.push("🌅 You're a morning person - schedule important tasks early!");
    } else if (user.chronotype === 'evening') {
      insights.push("🌙 You're an evening person - save creative work for later hours!");
    }

    if (user.adhd) {
      insights.push("🧠 With ADHD, try 25-minute focus blocks with 5-minute breaks");
    }

    if (user.ocd) {
      insights.push("📋 Your OCD benefits from structured, predictable scheduling");
    }

    if (user.focus_duration !== 25) {
      insights.push(`⏱️ Your optimal focus duration is ${user.focus_duration} minutes`);
    }

    return insights.length > 0 ? insights.join('\n') : "You have neutral scheduling preferences.";
  }
}

module.exports = new AIService(); 