const { createClient } = require('@supabase/supabase-js');
const config = require('./index');
const logger = require('../utils/logger');

// Lazy initialization of Supabase clients
let supabase = null;
let supabaseAdmin = null;

function getSupabaseClient() {
  if (!supabase) {
    if (!config.supabase.url || !config.supabase.anonKey) {
      throw new Error('Supabase URL and anon key are required');
    }
    supabase = createClient(
      config.supabase.url,
      config.supabase.anonKey
    );
  }
  return supabase;
}

function getSupabaseAdminClient() {
  if (!supabaseAdmin) {
    if (!config.supabase.url || !config.supabase.serviceRoleKey) {
      throw new Error('Supabase URL and service role key are required');
    }
    supabaseAdmin = createClient(
      config.supabase.url,
      config.supabase.serviceRoleKey
    );
  }
  return supabaseAdmin;
}

// Test database connection
async function testConnection() {
  try {
    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) {
      logger.warn('Database connection test failed:', error.message);
      return false;
    }
    
    logger.info('✅ Database connection successful');
    return true;
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    return false;
  }
}

// Initialize database tables (for development)
async function initializeDatabase() {
  try {
    // This would typically be done with Supabase migrations
    // For Level 1, we'll assume tables are created via Supabase dashboard
    logger.info('Database initialization completed');
    return true;
  } catch (error) {
    logger.error('Database initialization failed:', error);
    return false;
  }
}

module.exports = {
  getSupabaseClient,
  getSupabaseAdminClient,
  testConnection,
  initializeDatabase
}; 