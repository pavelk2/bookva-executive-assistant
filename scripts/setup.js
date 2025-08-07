#!/usr/bin/env node
/**
 * Setup script for Bookva.ai Executive Assistant Level 1 MVP (Node.js)
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function checkNodeVersion() {
  const version = process.version;
  const major = parseInt(version.slice(1).split('.')[0]);
  
  if (major < 18) {
    console.log('❌ Node.js 18.0+ is required');
    return false;
  }
  console.log(`✅ Node.js ${version} detected`);
  return true;
}

function installDependencies() {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully');
    return true;
  } catch (error) {
    console.log('❌ Failed to install dependencies');
    return false;
  }
}

function createEnvFile() {
  const envFile = path.join(process.cwd(), '.env');
  const envExample = path.join(process.cwd(), 'env.example');
  
  if (fs.existsSync(envFile)) {
    console.log('✅ .env file already exists');
    return true;
  }
  
  if (!fs.existsSync(envExample)) {
    console.log('❌ env.example file not found');
    return false;
  }
  
  try {
    // Copy env.example to .env
    fs.copyFileSync(envExample, envFile);
    console.log('✅ Created .env file from template');
    console.log('⚠️  Please edit .env file with your API keys');
    return true;
  } catch (error) {
    console.log('❌ Failed to create .env file:', error.message);
    return false;
  }
}

function runTests() {
  console.log('🧪 Running tests...');
  try {
    execSync('node test_level1.js', { stdio: 'inherit' });
    console.log('✅ Tests passed');
    return true;
  } catch (error) {
    console.log('❌ Tests failed');
    return false;
  }
}

function printNextSteps() {
  console.log('\n' + '='.repeat(60));
  console.log('🎉 Setup completed successfully!');
  console.log('\n📋 Next steps:');
  console.log('1. Edit .env file with your API keys:');
  console.log('   - SUPABASE_URL & SUPABASE_ANON_KEY (from Supabase)');
  console.log('   - TELEGRAM_BOT_TOKEN (from @BotFather)');
  console.log('   - OPENAI_API_KEY (from OpenAI)');
  console.log('   - GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET (optional)');
  console.log('\n2. Set up Supabase database:');
  console.log('   - Create a new Supabase project');
  console.log('   - Run the SQL schema from supabase/schema.sql');
  console.log('   - Copy your Supabase URL and keys to .env');
  console.log('\n3. Test the application:');
  console.log('   node test_level1.js');
  console.log('\n4. Run the application:');
  console.log('   npm start          # Production');
  console.log('   npm run dev        # Development');
  console.log('\n5. Start chatting with your bot on Telegram!');
  console.log('\n📚 For more information, see README.md');
}

function main() {
  console.log('🚀 Bookva.ai Executive Assistant - Level 1 MVP Setup (Node.js)');
  console.log('='.repeat(60));
  
  const steps = [
    { name: 'Checking Node.js version', fn: checkNodeVersion },
    { name: 'Installing dependencies', fn: installDependencies },
    { name: 'Creating environment file', fn: createEnvFile },
    { name: 'Running tests', fn: runTests }
  ];
  
  for (const step of steps) {
    console.log(`\n🔧 ${step.name}...`);
    if (!step.fn()) {
      console.log(`❌ Setup failed at: ${step.name}`);
      return false;
    }
  }
  
  printNextSteps();
  return true;
}

if (require.main === module) {
  const success = main();
  process.exit(success ? 0 : 1);
}

module.exports = { main }; 