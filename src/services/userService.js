const { getSupabaseAdminClient } = require('../config/database');
const logger = require('../utils/logger');

class UserService {
  /**
   * Get or create a user by Telegram ID
   */
  async getOrCreateUser(telegramId, userData = {}) {
    try {
      const supabase = getSupabaseAdminClient();
      // First, try to find existing user
      const { data: existingUser, error: findError } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramId)
        .single();

      if (findError && findError.code !== 'PGRST116') { // PGRST116 = no rows returned
        logger.error('Error finding user:', findError);
        throw new Error('Database error');
      }

      if (existingUser) {
        logger.info(`User found: ${telegramId}`);
        return existingUser;
      }

      // Create new user
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert([{
          telegram_id: telegramId,
          username: userData.username,
          first_name: userData.first_name,
          last_name: userData.last_name
        }])
        .select()
        .single();

      if (createError) {
        logger.error('Error creating user:', createError);
        throw new Error('Failed to create user');
      }

      logger.info(`Created new user: ${telegramId}`);
      return newUser;
    } catch (error) {
      logger.error('Error in getOrCreateUser:', error);
      throw error;
    }
  }

  /**
   * Get user by Telegram ID
   */
  async getUserByTelegramId(telegramId) {
    try {
      const supabase = getSupabaseAdminClient();
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // User not found
        }
        logger.error('Error getting user:', error);
        throw new Error('Database error');
      }

      return user;
    } catch (error) {
      logger.error('Error in getUserByTelegramId:', error);
      throw error;
    }
  }

  /**
   * Update user personality settings
   */
  async updatePersonality(telegramId, personalityData) {
    try {
      const supabase = getSupabaseAdminClient();
      const { data: user, error } = await supabase
        .from('users')
        .update({
          chronotype: personalityData.chronotype,
          adhd: personalityData.adhd,
          ocd: personalityData.ocd,
          focus_duration: personalityData.focus_duration,
          updated_at: new Date().toISOString()
        })
        .eq('telegram_id', telegramId)
        .select()
        .single();

      if (error) {
        logger.error('Error updating personality:', error);
        throw new Error('Failed to update personality');
      }

      logger.info(`Updated personality for user: ${telegramId}`);
      return user;
    } catch (error) {
      logger.error('Error in updatePersonality:', error);
      throw error;
    }
  }

  /**
   * Get user goals
   */
  async getUserGoals(telegramId) {
    try {
      // First get the user
      const user = await this.getUserByTelegramId(telegramId);
      if (!user) {
        return [];
      }

      const supabase = getSupabaseAdminClient();
      const { data: goals, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Error getting goals:', error);
        throw new Error('Database error');
      }

      return goals || [];
    } catch (error) {
      logger.error('Error in getUserGoals:', error);
      throw error;
    }
  }

  /**
   * Add a new goal for a user
   */
  async addGoal(telegramId, goalData) {
    try {
      const user = await this.getUserByTelegramId(telegramId);
      if (!user) {
        throw new Error('User not found');
      }

      const supabase = getSupabaseAdminClient();
      const { data: goal, error } = await supabase
        .from('goals')
        .insert([{
          user_id: user.id,
          title: goalData.title,
          description: goalData.description,
          priority: goalData.priority || 'medium',
          deadline: goalData.deadline,
          status: 'active'
        }])
        .select()
        .single();

      if (error) {
        logger.error('Error adding goal:', error);
        throw new Error('Failed to add goal');
      }

      logger.info(`Added goal for user: ${telegramId}`);
      return goal;
    } catch (error) {
      logger.error('Error in addGoal:', error);
      throw error;
    }
  }

  /**
   * Update a goal
   */
  async updateGoal(goalId, updateData) {
    try {
      const supabase = getSupabaseAdminClient();
      const { data: goal, error } = await supabase
        .from('goals')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', goalId)
        .select()
        .single();

      if (error) {
        logger.error('Error updating goal:', error);
        throw new Error('Failed to update goal');
      }

      return goal;
    } catch (error) {
      logger.error('Error in updateGoal:', error);
      throw error;
    }
  }

  /**
   * Delete a goal
   */
  async deleteGoal(goalId) {
    try {
      const supabase = getSupabaseAdminClient();
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', goalId);

      if (error) {
        logger.error('Error deleting goal:', error);
        throw new Error('Failed to delete goal');
      }

      return true;
    } catch (error) {
      logger.error('Error in deleteGoal:', error);
      throw error;
    }
  }

  /**
   * Save a conversation exchange
   */
  async saveConversation(telegramId, messageId, userMessage, botResponse, context = null) {
    try {
      const user = await this.getUserByTelegramId(telegramId);
      if (!user) {
        throw new Error('User not found');
      }

      const supabase = getSupabaseAdminClient();
      const { data: conversation, error } = await supabase
        .from('conversations')
        .insert([{
          user_id: user.id,
          message_id: messageId,
          user_message: userMessage,
          bot_response: botResponse,
          context: context
        }])
        .select()
        .single();

      if (error) {
        logger.error('Error saving conversation:', error);
        throw new Error('Failed to save conversation');
      }

      return conversation;
    } catch (error) {
      logger.error('Error in saveConversation:', error);
      throw error;
    }
  }

  /**
   * Get recent conversations for context
   */
  async getRecentConversations(telegramId, limit = 10) {
    try {
      const user = await this.getUserByTelegramId(telegramId);
      if (!user) {
        return [];
      }

      const supabase = getSupabaseAdminClient();
      const { data: conversations, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error('Error getting conversations:', error);
        throw new Error('Database error');
      }

      return conversations || [];
    } catch (error) {
      logger.error('Error in getRecentConversations:', error);
      throw error;
    }
  }
}

module.exports = new UserService(); 