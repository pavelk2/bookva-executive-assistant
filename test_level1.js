#!/usr/bin/env node
/**
 * Test script for Bookva.ai Executive Assistant Level 1 MVP (Node.js)
 */

require('dotenv').config();
const userService = require('./src/services/userService');
const aiService = require('./src/services/aiService');
const { testConnection } = require('./src/config/database');
const logger = require('./src/utils/logger');

async function testDatabase() {
  console.log('🧪 Testing database functionality...');
  
  try {
    // Test database connection
    const isConnected = await testConnection();
    if (!isConnected) {
      console.log('❌ Database connection failed');
      return false;
    }
    console.log('✅ Database connection successful');
    
    // Test user service
    const testUser = await userService.getOrCreateUser(123456789, {
      username: 'test_user',
      first_name: 'Test',
      last_name: 'User'
    });
    console.log(`✅ Test user created: ${testUser.telegram_id}`);
    
    // Test personality update
    const updatedUser = await userService.updatePersonality(123456789, {
      chronotype: 'morning',
      adhd: true,
      focus_duration: 30
    });
    console.log(`✅ Personality updated: ${updatedUser.chronotype}, ADHD: ${updatedUser.adhd}`);
    
    // Test goal creation
    const testGoal = await userService.addGoal(123456789, {
      title: 'Test Goal',
      description: 'This is a test goal',
      priority: 'high'
    });
    console.log(`✅ Goal created: ${testGoal.title}`);
    
    // Test goal retrieval
    const goals = await userService.getUserGoals(123456789);
    console.log(`✅ Retrieved ${goals.length} goals`);
    
    return true;
  } catch (error) {
    console.log(`❌ Database test failed: ${error.message}`);
    return false;
  }
}

async function testAIService() {
  console.log('\n🧪 Testing AI service functionality...');
  
  try {
    if (!process.env.OPENAI_API_KEY) {
      console.log('⚠️  OpenAI API key not configured - skipping AI tests');
      return true;
    }
    
    // Test AI response generation
    const response = await aiService.generateResponse(
      'Hello, can you help me with scheduling?',
      123456789
    );
    console.log(`✅ AI response generated: ${response.substring(0, 100)}...`);
    
    // Test personality insights
    const user = await userService.getUserByTelegramId(123456789);
    const insights = aiService.generatePersonalityInsights(user);
    console.log(`✅ Personality insights: ${insights}`);
    
    return true;
  } catch (error) {
    console.log(`❌ AI service test failed: ${error.message}`);
    return false;
  }
}

function testConfiguration() {
  console.log('\n🧪 Testing configuration...');
  
  try {
    console.log(`✅ Node environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`✅ Port: ${process.env.PORT || 3000}`);
    console.log(`✅ Log level: ${process.env.LOG_LEVEL || 'info'}`);
    
    if (process.env.SUPABASE_URL) {
      console.log('✅ Supabase URL configured');
    } else {
      console.log('⚠️  Supabase URL not configured');
    }
    
    if (process.env.SUPABASE_ANON_KEY) {
      console.log('✅ Supabase anon key configured');
    } else {
      console.log('⚠️  Supabase anon key not configured');
    }
    
    if (process.env.TELEGRAM_BOT_TOKEN) {
      console.log('✅ Telegram bot token configured');
    } else {
      console.log('⚠️  Telegram bot token not configured');
    }
    
    if (process.env.OPENAI_API_KEY) {
      console.log('✅ OpenAI API key configured');
    } else {
      console.log('⚠️  OpenAI API key not configured');
    }
    
    if (process.env.GOOGLE_CLIENT_ID) {
      console.log('✅ Google client ID configured');
    } else {
      console.log('⚠️  Google client ID not configured');
    }
    
    return true;
  } catch (error) {
    console.log(`❌ Configuration test failed: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('🚀 Bookva.ai Executive Assistant - Level 1 MVP Tests (Node.js)');
  console.log('=' .repeat(60));
  
  const tests = [
    { name: 'Configuration', fn: testConfiguration },
    { name: 'Database', fn: testDatabase },
    { name: 'AI Service', fn: testAIService }
  ];
  
  let passed = 0;
  const total = tests.length;
  
  for (const test of tests) {
    console.log(`\n🔧 Running ${test.name} test...`);
    const result = await test.fn();
    if (result) {
      passed++;
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`📊 Test Results: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! Level 1 MVP is ready to run.');
    console.log('\n📋 Next steps:');
    console.log('1. Set up your API keys in .env file');
    console.log('2. Run: npm start (for production)');
    console.log('3. Run: npm run dev (for development)');
    console.log('4. Test with your friend!');
  } else {
    console.log('❌ Some tests failed. Please check the configuration.');
  }
  
  return passed === total;
}

// Run tests if this file is executed directly
if (require.main === module) {
  main()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
}

module.exports = { main }; 