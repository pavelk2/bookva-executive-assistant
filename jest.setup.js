// Jest setup file
require('dotenv').config({ path: '.env.test' });

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.SUPABASE_URL = 'https://test.supabase.co';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';
process.env.TELEGRAM_BOT_TOKEN = 'test-bot-token';
process.env.OPENAI_API_KEY = 'test-openai-key'; 