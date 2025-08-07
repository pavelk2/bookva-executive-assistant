const express = require('express');
const router = express.Router();
const userService = require('../services/userService');
const aiService = require('../services/aiService');
const logger = require('../utils/logger');

// Validation middleware
const validateUserCreate = (req, res, next) => {
  const { telegram_id } = req.body;
  if (!telegram_id) {
    return res.status(400).json({ error: 'telegram_id is required' });
  }
  next();
};

const validatePersonalityUpdate = (req, res, next) => {
  const { chronotype, adhd, ocd, focus_duration } = req.body;
  if (chronotype && !['morning', 'evening', 'neutral'].includes(chronotype)) {
    return res.status(400).json({ error: 'chronotype must be morning, evening, or neutral' });
  }
  if (focus_duration && (focus_duration < 5 || focus_duration > 120)) {
    return res.status(400).json({ error: 'focus_duration must be between 5 and 120 minutes' });
  }
  next();
};

const validateGoalCreate = (req, res, next) => {
  const { title, priority } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }
  if (priority && !['high', 'medium', 'low'].includes(priority)) {
    return res.status(400).json({ error: 'priority must be high, medium, or low' });
  }
  next();
};

const validateMessageRequest = (req, res, next) => {
  const { message, telegram_id } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'message is required' });
  }
  if (!telegram_id) {
    return res.status(400).json({ error: 'telegram_id is required' });
  }
  next();
};

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'bookva-assistant-api',
    timestamp: new Date().toISOString()
  });
});

// User management endpoints
router.post('/users', validateUserCreate, async (req, res) => {
  try {
    const user = await userService.getOrCreateUser(req.body.telegram_id, {
      username: req.body.username,
      first_name: req.body.first_name,
      last_name: req.body.last_name
    });

    res.status(201).json({
      id: user.id,
      telegram_id: user.telegram_id,
      username: user.username,
      chronotype: user.chronotype,
      adhd: user.adhd,
      ocd: user.ocd,
      focus_duration: user.focus_duration
    });
  } catch (error) {
    logger.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

router.get('/users/:telegramId', async (req, res) => {
  try {
    const user = await userService.getUserByTelegramId(parseInt(req.params.telegramId));
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      telegram_id: user.telegram_id,
      username: user.username,
      chronotype: user.chronotype,
      adhd: user.adhd,
      ocd: user.ocd,
      focus_duration: user.focus_duration
    });
  } catch (error) {
    logger.error('Error getting user:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

router.put('/users/:telegramId/personality', validatePersonalityUpdate, async (req, res) => {
  try {
    const user = await userService.updatePersonality(parseInt(req.params.telegramId), {
      chronotype: req.body.chronotype,
      adhd: req.body.adhd,
      ocd: req.body.ocd,
      focus_duration: req.body.focus_duration
    });

    res.json({
      id: user.id,
      telegram_id: user.telegram_id,
      chronotype: user.chronotype,
      adhd: user.adhd,
      ocd: user.ocd,
      focus_duration: user.focus_duration
    });
  } catch (error) {
    logger.error('Error updating personality:', error);
    res.status(500).json({ error: 'Failed to update personality' });
  }
});

// Goal management endpoints
router.get('/users/:telegramId/goals', async (req, res) => {
  try {
    const goals = await userService.getUserGoals(parseInt(req.params.telegramId));
    
    res.json(goals.map(goal => ({
      id: goal.id,
      title: goal.title,
      description: goal.description,
      priority: goal.priority,
      status: goal.status,
      deadline: goal.deadline,
      created_at: goal.created_at
    })));
  } catch (error) {
    logger.error('Error getting goals:', error);
    res.status(500).json({ error: 'Failed to get goals' });
  }
});

router.post('/users/:telegramId/goals', validateGoalCreate, async (req, res) => {
  try {
    const goal = await userService.addGoal(parseInt(req.params.telegramId), {
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority || 'medium',
      deadline: req.body.deadline
    });

    res.status(201).json({
      id: goal.id,
      title: goal.title,
      description: goal.description,
      priority: goal.priority,
      status: goal.status,
      deadline: goal.deadline,
      created_at: goal.created_at
    });
  } catch (error) {
    logger.error('Error creating goal:', error);
    res.status(500).json({ error: 'Failed to create goal' });
  }
});

router.put('/goals/:goalId', async (req, res) => {
  try {
    const goal = await userService.updateGoal(req.params.goalId, req.body);
    
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({
      id: goal.id,
      title: goal.title,
      description: goal.description,
      priority: goal.priority,
      status: goal.status,
      deadline: goal.deadline,
      updated_at: goal.updated_at
    });
  } catch (error) {
    logger.error('Error updating goal:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
});

router.delete('/goals/:goalId', async (req, res) => {
  try {
    const success = await userService.deleteGoal(req.params.goalId);
    
    if (!success) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    logger.error('Error deleting goal:', error);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
});

// AI interaction endpoint
router.post('/ai/chat', validateMessageRequest, async (req, res) => {
  try {
    const response = await aiService.generateResponse(
      req.body.message,
      req.body.telegram_id,
      req.body.context
    );

    res.json({ response });
  } catch (error) {
    logger.error('Error in AI chat:', error);
    res.status(500).json({ error: 'Failed to process AI request' });
  }
});

// Calendar endpoints (read-only for Level 1)
router.get('/users/:telegramId/calendar/today', async (req, res) => {
  try {
    // For Level 1, calendar integration is not fully implemented
    res.json({ 
      events: [],
      message: 'Calendar integration will be available in Level 2'
    });
  } catch (error) {
    logger.error('Error getting calendar events:', error);
    res.status(500).json({ error: 'Failed to get calendar events' });
  }
});

router.get('/users/:telegramId/calendar/week', async (req, res) => {
  try {
    // For Level 1, calendar integration is not fully implemented
    res.json({ 
      events: [],
      message: 'Calendar integration will be available in Level 2'
    });
  } catch (error) {
    logger.error('Error getting calendar events:', error);
    res.status(500).json({ error: 'Failed to get calendar events' });
  }
});

// Error handling for unmatched routes
router.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested API endpoint was not found'
  });
});

module.exports = router; 