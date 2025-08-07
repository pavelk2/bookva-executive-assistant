const TelegramBot = require('node-telegram-bot-api');
const config = require('../config');
const logger = require('../utils/logger');
const userService = require('./userService');
const aiService = require('./aiService');

let bot = null;

/**
 * Initialize the Telegram bot
 */
function init() {
  if (!config.telegram.botToken) {
    logger.error('Telegram bot token not configured');
    return null;
  }

  try {
    // Initialize bot with privacy mode disabled to allow group chat access
    bot = new TelegramBot(config.telegram.botToken, { 
      polling: true,
      // Disable privacy mode to allow bot to see all messages in groups
      disablePrivacy: true
    });
    setupHandlers();
    logger.info('Telegram bot initialized successfully');
    return bot;
  } catch (error) {
    logger.error('Failed to initialize Telegram bot:', error);
    return null;
  }
}

/**
 * Setup bot command handlers
 */
function setupHandlers() {
  // Start command
  bot.onText(/\/start/, handleStartCommand);

  // Help command
  bot.onText(/\/help/, handleHelpCommand);

  // Group help command
  bot.onText(/\/grouphelp/, handleGroupHelpCommand);

  // Personality command
  bot.onText(/\/personality/, handlePersonalityCommand);

  // Goals command
  bot.onText(/\/goals/, handleGoalsCommand);

  // Calendar command
  bot.onText(/\/calendar/, handleCalendarCommand);

  // Insights command
  bot.onText(/\/insights/, handleInsightsCommand);

  // Handle callback queries (inline keyboard buttons)
  bot.on('callback_query', handleCallbackQuery);

  // Handle regular text messages
  bot.on('message', handleMessage);

  // Handle errors
  bot.on('error', (error) => {
    logger.error('Telegram bot error:', error);
  });

  logger.info('Telegram bot handlers setup completed');
}

/**
 * Handle /start command
 */
async function handleStartCommand(msg) {
  const chatId = msg.chat.id;
  const user = msg.from;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  try {
    // Get or create user
    await userService.getOrCreateUser(user.id, {
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name
    });

    if (isGroupChat) {
      const botUsername = (await bot.getMe()).username;
      const groupWelcomeMessage = `🎉 Welcome to Bookva, your AI executive assistant!

I'm here to help you with:
📅 Calendar management and scheduling
🎯 Goal setting and tracking
🧠 Personalized productivity advice
⚡ Smart scheduling suggestions

**In group chats, mention me to interact:**
@${botUsername} What's on my calendar today?
@${botUsername} /help - Show all commands
@${botUsername} /grouphelp - Show group instructions

**For personal settings, chat with me privately!** 🤖`;

      await bot.sendMessage(chatId, groupWelcomeMessage);
    } else {
      const welcomeMessage = `🎉 Welcome to Bookva, your AI executive assistant!

I'm here to help you with:
📅 Calendar management and scheduling
🎯 Goal setting and tracking
🧠 Personalized productivity advice
⚡ Smart scheduling suggestions

Let's get started! Use these commands:
/help - Show all available commands
/personality - Set your personality preferences
/goals - Manage your goals
/calendar - View your calendar
/insights - Get personalized insights

Or just chat with me naturally! 🤖`;

      await bot.sendMessage(chatId, welcomeMessage);
    }
    
    logger.info(`User ${user.id} started the bot`);
  } catch (error) {
    logger.error('Error in start command:', error);
    await bot.sendMessage(chatId, 'Sorry, there was an error starting the bot. Please try again.');
  }
}

/**
 * Handle /help command
 */
async function handleHelpCommand(msg) {
  const chatId = msg.chat.id;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  // Check if bot is mentioned in group chats
  if (isGroupChat) {
    const botUsername = (await bot.getMe()).username;
    const isBotMentioned = msg.text.includes(`@${botUsername}`) || 
                           msg.text.includes(`@${botUsername.toLowerCase()}`);
    
    if (!isBotMentioned) {
      return;
    }
  }

  const helpMessage = `🤖 **Bookva Assistant Commands**

**Basic Commands:**
/start - Initialize the assistant
/help - Show this help message
/grouphelp - Show group chat instructions
/personality - Set your personality preferences
/goals - Manage your goals
/calendar - View your calendar
/insights - Get personalized insights

**Natural Language:**
You can also chat with me naturally! Try:
- "What's on my calendar today?"
- "Help me schedule a meeting"
- "What are my goals?"
- "Give me productivity advice"

**Personality Settings:**
- Morning/Evening person preferences
- ADHD/OCD considerations
- Focus duration preferences

I'll adapt my advice based on your personality! 🧠`;

  await bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
}

/**
 * Handle /grouphelp command
 */
async function handleGroupHelpCommand(msg) {
  const chatId = msg.chat.id;
  const botUsername = (await bot.getMe()).username;

  const groupHelpMessage = `🤖 **Using Bookva in Group Chats**

**How to interact with me in groups:**

1. **Mention me** to get my attention:
   \`@${botUsername} What's on my calendar today?\`

2. **Available commands in groups:**
   - \`@${botUsername} /help\` - Show help
   - \`@${botUsername} /goals\` - Manage goals
   - \`@${botUsername} /calendar\` - View calendar
   - \`@${botUsername} /insights\` - Get insights

3. **Natural conversation:**
   - \`@${botUsername} Help me schedule a meeting\`
   - \`@${botUsername} What are my goals?\`
   - \`@${botUsername} Give me productivity advice\`

**Privacy:** I only respond when mentioned to avoid spam! 🛡️

**Note:** For personal settings like personality preferences, chat with me privately using /start`;

  await bot.sendMessage(chatId, groupHelpMessage, { parse_mode: 'Markdown' });
}

/**
 * Handle /personality command
 */
async function handlePersonalityCommand(msg) {
  const chatId = msg.chat.id;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  // Check if bot is mentioned in group chats
  if (isGroupChat) {
    const botUsername = (await bot.getMe()).username;
    const isBotMentioned = msg.text.includes(`@${botUsername}`) || 
                           msg.text.includes(`@${botUsername.toLowerCase()}`);
    
    if (!isBotMentioned) {
      return;
    }
  }

  // For group chats, suggest private chat for personality settings
  if (isGroupChat) {
    await bot.sendMessage(chatId, 
      '🎭 **Personality Settings**\n\nFor privacy, please chat with me privately to set your personality preferences!\n\nSend me a private message with /start to configure your settings.',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  const keyboard = {
    inline_keyboard: [
      [
        { text: '🌅 Morning Person', callback_data: 'personality_morning' },
        { text: '🌙 Evening Person', callback_data: 'personality_evening' }
      ],
      [
        { text: '🧠 ADHD', callback_data: 'personality_adhd' },
        { text: '📋 OCD', callback_data: 'personality_ocd' }
      ],
      [
        { text: '⏱️ Focus Duration', callback_data: 'personality_focus' }
      ]
    ]
  };

  await bot.sendMessage(chatId, 
    '🎭 **Set Your Personality Preferences**\n\nChoose your traits to get personalized advice:',
    { 
      parse_mode: 'Markdown',
      reply_markup: keyboard 
    }
  );
}

/**
 * Handle /goals command
 */
async function handleGoalsCommand(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  // Check if bot is mentioned in group chats
  if (isGroupChat) {
    const botUsername = (await bot.getMe()).username;
    const isBotMentioned = msg.text.includes(`@${botUsername}`) || 
                           msg.text.includes(`@${botUsername.toLowerCase()}`);
    
    if (!isBotMentioned) {
      return;
    }
  }

  try {
    const goals = await userService.getUserGoals(userId);

    if (!goals || goals.length === 0) {
      const keyboard = {
        inline_keyboard: [
          [{ text: '➕ Add Goal', callback_data: 'goal_add' }]
        ]
      };

      await bot.sendMessage(chatId,
        '🎯 **Your Goals**\n\nNo goals set yet. Add your first goal!',
        { 
          parse_mode: 'Markdown',
          reply_markup: keyboard 
        }
      );
    } else {
      let goalsText = '🎯 **Your Goals:**\n\n';
      const keyboard = { inline_keyboard: [] };

      for (let i = 0; i < Math.min(goals.length, 5); i++) {
        const goal = goals[i];
        const priorityEmoji = { high: '🔴', medium: '🟡', low: '🟢' }[goal.priority] || '🟡';
        const statusEmoji = { active: '✅', completed: '🎉', archived: '📁' }[goal.status] || '✅';

        goalsText += `${priorityEmoji} ${statusEmoji} **${goal.title}**\n`;
        if (goal.description) {
          goalsText += `   📝 ${goal.description}\n`;
        }
        if (goal.deadline) {
          goalsText += `   📅 Deadline: ${goal.deadline}\n`;
        }
        goalsText += '\n';

        keyboard.inline_keyboard.push([
          { text: `Edit: ${goal.title.substring(0, 20)}`, callback_data: `goal_edit_${goal.id}` }
        ]);
      }

      keyboard.inline_keyboard.push([{ text: '➕ Add New Goal', callback_data: 'goal_add' }]);

      await bot.sendMessage(chatId, goalsText, {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });
    }
  } catch (error) {
    logger.error('Error in goals command:', error);
    await bot.sendMessage(chatId, 'Sorry, there was an error loading your goals.');
  }
}

/**
 * Handle /calendar command
 */
async function handleCalendarCommand(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  // Check if bot is mentioned in group chats
  if (isGroupChat) {
    const botUsername = (await bot.getMe()).username;
    const isBotMentioned = msg.text.includes(`@${botUsername}`) || 
                           msg.text.includes(`@${botUsername.toLowerCase()}`);
    
    if (!isBotMentioned) {
      return;
    }
  }

  try {
    const user = await userService.getUserByTelegramId(userId);
    const isConnected = user && user.google_access_token;

    if (!isConnected) {
      const keyboard = {
        inline_keyboard: [
          [{ text: '🔗 Connect Google Calendar', callback_data: 'calendar_connect' }]
        ]
      };

      await bot.sendMessage(chatId,
        '📅 **Calendar**\n\nConnect your Google Calendar to view your events!',
        { 
          parse_mode: 'Markdown',
          reply_markup: keyboard 
        }
      );
    } else {
      const keyboard = {
        inline_keyboard: [
          [
            { text: '📅 Today', callback_data: 'calendar_today' },
            { text: '📆 This Week', callback_data: 'calendar_week' }
          ],
          [
            { text: '🕐 Free Time', callback_data: 'calendar_free' }
          ]
        ]
      };

      await bot.sendMessage(chatId,
        '📅 **Calendar Options**\n\nWhat would you like to see?',
        { 
          parse_mode: 'Markdown',
          reply_markup: keyboard 
        }
      );
    }
  } catch (error) {
    logger.error('Error in calendar command:', error);
    await bot.sendMessage(chatId, 'Sorry, there was an error loading your calendar.');
  }
}

/**
 * Handle /insights command
 */
async function handleInsightsCommand(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  // Check if bot is mentioned in group chats
  if (isGroupChat) {
    const botUsername = (await bot.getMe()).username;
    const isBotMentioned = msg.text.includes(`@${botUsername}`) || 
                           msg.text.includes(`@${botUsername.toLowerCase()}`);
    
    if (!isBotMentioned) {
      return;
    }
  }

  try {
    const user = await userService.getUserByTelegramId(userId);
    if (!user) {
      await bot.sendMessage(chatId, 'Please start with /start first!');
      return;
    }

    const insights = aiService.generatePersonalityInsights(user);
    const goals = await userService.getUserGoals(userId);

    let message = `🧠 **Your Personalized Insights**\n\n${insights}\n\n`;

    if (goals && goals.length > 0) {
      const activeGoals = goals.filter(g => g.status === 'active');
      if (activeGoals.length > 0) {
        message += `🎯 **Active Goals:** ${activeGoals.length}\n`;
        for (const goal of activeGoals.slice(0, 3)) {
          message += `• ${goal.title}\n`;
        }
      }
    }

    await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Error in insights command:', error);
    await bot.sendMessage(chatId, 'Sorry, there was an error generating insights.');
  }
}

/**
 * Handle callback queries (inline keyboard buttons)
 */
async function handleCallbackQuery(callbackQuery) {
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;

  try {
    await bot.answerCallbackQuery(callbackQuery.id);

    if (data.startsWith('personality_')) {
      await handlePersonalityCallback(chatId, data);
    } else if (data.startsWith('goal_')) {
      await handleGoalCallback(chatId, data);
    } else if (data.startsWith('calendar_')) {
      await handleCalendarCallback(chatId, data);
    }
  } catch (error) {
    logger.error('Error handling callback query:', error);
    await bot.sendMessage(chatId, 'Sorry, there was an error processing your request.');
  }
}

/**
 * Handle personality setting callbacks
 */
async function handlePersonalityCallback(chatId, data) {
  const userId = (await bot.getChat(chatId)).id;

  try {
    if (data === 'personality_morning') {
      await userService.updatePersonality(userId, { chronotype: 'morning' });
      await bot.sendMessage(chatId, '🌅 Set as morning person! I\'ll suggest important tasks early in the day.');
    } else if (data === 'personality_evening') {
      await userService.updatePersonality(userId, { chronotype: 'evening' });
      await bot.sendMessage(chatId, '🌙 Set as evening person! I\'ll suggest creative work for later hours.');
    } else if (data === 'personality_adhd') {
      const user = await userService.getUserByTelegramId(userId);
      const newAdhd = !user.adhd;
      await userService.updatePersonality(userId, { adhd: newAdhd });
      const status = newAdhd ? 'enabled' : 'disabled';
      await bot.sendMessage(chatId, `🧠 ADHD considerations ${status}! I'll suggest shorter focus periods and frequent breaks.`);
    } else if (data === 'personality_ocd') {
      const user = await userService.getUserByTelegramId(userId);
      const newOcd = !user.ocd;
      await userService.updatePersonality(userId, { ocd: newOcd });
      const status = newOcd ? 'enabled' : 'disabled';
      await bot.sendMessage(chatId, `📋 OCD considerations ${status}! I'll emphasize structure and consistency.`);
    }
  } catch (error) {
    logger.error('Error in personality callback:', error);
    await bot.sendMessage(chatId, 'Sorry, there was an error updating your personality settings.');
  }
}

/**
 * Handle goal management callbacks
 */
async function handleGoalCallback(chatId, data) {
  if (data === 'goal_add') {
    await bot.sendMessage(chatId,
      '🎯 **Add New Goal**\n\nPlease send me your goal in this format:\n' +
      'Goal: [Your goal title]\n' +
      'Description: [Optional description]\n' +
      'Priority: [high/medium/low]\n' +
      'Deadline: [Optional deadline]',
      { parse_mode: 'Markdown' }
    );
  } else {
    await bot.sendMessage(chatId, 'Goal management coming soon!');
  }
}

/**
 * Handle calendar callbacks
 */
async function handleCalendarCallback(chatId, data) {
  if (data === 'calendar_connect') {
    await bot.sendMessage(chatId,
      '🔗 **Connect Google Calendar**\n\n' +
      'Calendar integration will be available in Level 2!\n' +
      'For now, you can chat with me about scheduling.',
      { parse_mode: 'Markdown' }
    );
  } else {
    await bot.sendMessage(chatId, 'Calendar features coming soon!');
  }
}

/**
 * Handle regular text messages
 */
async function handleMessage(msg) {
  // Skip commands
  if (msg.text && msg.text.startsWith('/')) {
    return;
  }

  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const userMessage = msg.text;
  const isGroupChat = msg.chat.type === 'group' || msg.chat.type === 'supergroup';

  if (!userMessage) {
    return;
  }

  // For group chats, only respond if bot is mentioned or in private messages
  if (isGroupChat) {
    const botUsername = (await bot.getMe()).username;
    const isBotMentioned = userMessage.includes(`@${botUsername}`) || 
                           userMessage.includes(`@${botUsername.toLowerCase()}`);
    
    // If not mentioned, don't respond in group chats
    if (!isBotMentioned) {
      return;
    }
    
    // Remove the mention from the message for processing
    const cleanMessage = userMessage.replace(new RegExp(`@${botUsername}`, 'gi'), '').trim();
    if (!cleanMessage) {
      return;
    }
    
    try {
      // Generate AI response
      const aiResponse = await aiService.generateResponse(cleanMessage, userId);

      // Save conversation
      await userService.saveConversation(userId, msg.message_id, cleanMessage, aiResponse);

      // Send response
      await bot.sendMessage(chatId, aiResponse);
    } catch (error) {
      logger.error('Error handling group message:', error);
      await bot.sendMessage(chatId, 'Sorry, I\'m having trouble processing your message right now.');
    }
  } else {
    // Private chat - handle normally
    try {
      // Generate AI response
      const aiResponse = await aiService.generateResponse(userMessage, userId);

      // Save conversation
      await userService.saveConversation(userId, msg.message_id, userMessage, aiResponse);

      // Send response
      await bot.sendMessage(chatId, aiResponse);
    } catch (error) {
      logger.error('Error handling message:', error);
      await bot.sendMessage(chatId, 'Sorry, I\'m having trouble processing your message right now.');
    }
  }
}

module.exports = {
  init,
  bot: () => bot
}; 