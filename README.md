# Bookva.ai Executive Assistant - Level 1 MVP

An AI-powered executive assistant that integrates with Telegram, Google Calendar, and provides personality-aware scheduling assistance.

## Features (Level 1)

- 🤖 Basic Telegram bot with simple commands
- 📅 Google Calendar read-only access
- 🎯 Manual goal entry (no Notion integration yet)
- 👤 Simple personality settings (morning/evening person)
- 💬 Basic reactive responses to user messages
- 🧠 OpenAI GPT-4.1-mini integration
- 🗄️ Supabase database integration

## Quick Start

### Prerequisites

1. Node.js 18.0+
2. Supabase account and project
3. Telegram Bot Token (from @BotFather)
4. OpenAI API Key
5. Google Calendar API credentials

### Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd bookva-executive-assistant
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env with your API keys
   ```

3. **Set up Supabase database:**
   - Create a new Supabase project
   - Run the SQL schema from `supabase/schema.sql` in your Supabase SQL editor
   - Copy your Supabase URL and keys to `.env`

4. **Run the application:**
   ```bash
   npm start          # Production
   npm run dev        # Development with hot reload
   ```

### Environment Variables

Copy `env.example` to `.env` and fill in your API keys:

- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key
- `TELEGRAM_BOT_TOKEN`: Get from @BotFather on Telegram
- `OPENAI_API_KEY`: Get from OpenAI platform
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Get from Google Cloud Console

## Usage

1. Start a conversation with your bot on Telegram
2. Use commands like:
   - `/start` - Initialize the assistant
   - `/help` - Show available commands
   - `/personality` - Set your personality preferences
   - `/goals` - Manage your goals
   - `/calendar` - View your calendar

## Project Structure

```
bookva-executive-assistant/
├── src/
│   ├── index.js               # Main application entry point
│   ├── config/
│   │   ├── index.js          # Configuration settings
│   │   └── database.js       # Supabase configuration
│   ├── services/
│   │   ├── telegramBot.js    # Telegram bot service
│   │   ├── aiService.js      # OpenAI integration
│   │   ├── calendarService.js # Google Calendar integration
│   │   └── userService.js    # User management
│   ├── routes/
│   │   └── api.js           # Express.js API routes
│   └── utils/
│       └── logger.js         # Winston logging
├── supabase/
│   └── schema.sql           # Database schema
├── package.json
├── env.example
└── README.md
```

## Development

### Running in Development Mode

```bash
npm run dev
```

### Testing

```bash
npm test
node test_level1.js
```

## Next Steps (Level 2)

- Notion API integration for goals
- Write access to Google Calendar
- Basic proactive notifications
- Conversation history
- Enhanced personality settings

## Contributing

This is Level 1 MVP - basic functionality for testing with friends. See `roadmap.md` for the full development plan. 