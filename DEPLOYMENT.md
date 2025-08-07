# Deployment Guide

## Overview
This guide covers deployment options for the Bookva.ai Executive Assistant Telegram bot.

## Platform Recommendations

### 🚀 Railway (Recommended)
**Best for: Long-running processes, Telegram bots**

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login and deploy:**
   ```bash
   railway login
   railway init
   railway up
   ```

3. **Set environment variables:**
   ```bash
   railway variables set SUPABASE_URL=your_supabase_url
   railway variables set SUPABASE_ANON_KEY=your_anon_key
   railway variables set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   railway variables set TELEGRAM_BOT_TOKEN=your_bot_token
   railway variables set OPENAI_API_KEY=your_openai_key
   ```

### 🌐 Render
**Good for: Web services with persistent connections**

1. Connect your GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add environment variables in the dashboard

### ☁️ DigitalOcean App Platform
**Good for: Containerized applications**

1. Connect your GitHub repository
2. Choose Node.js as the environment
3. Set build command: `npm install`
4. Set run command: `npm start`

## Vercel Deployment (Limited)

⚠️ **Warning**: Vercel is not ideal for Telegram bots due to:
- Function timeout limits (10-60 seconds)
- No persistent connections
- No background processes

If you still want to try Vercel:

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

3. **Set environment variables:**
   ```bash
   vercel env add SUPABASE_URL
   vercel env add SUPABASE_ANON_KEY
   vercel env add SUPABASE_SERVICE_ROLE_KEY
   vercel env add TELEGRAM_BOT_TOKEN
   vercel env add OPENAI_API_KEY
   ```

## Environment Variables Required

```bash
# Supabase
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Telegram
TELEGRAM_BOT_TOKEN=your_telegram_bot_token

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Optional
NODE_ENV=production
PORT=3000
LOG_LEVEL=info
```

## Health Check

Your application includes health check endpoints:
- `GET /` - Basic status
- `GET /health` - Detailed health status

## Monitoring

After deployment, monitor your application:
1. Check logs for any errors
2. Test the bot functionality
3. Monitor database connections
4. Verify environment variables are set correctly

## Troubleshooting

### Common Issues:

1. **RLS Policy Violations**: Ensure `SUPABASE_SERVICE_ROLE_KEY` is set
2. **Bot Not Responding**: Check `TELEGRAM_BOT_TOKEN` is correct
3. **Database Connection**: Verify Supabase credentials
4. **Function Timeouts**: Use Railway or Render instead of Vercel

### Logs:
- Railway: `railway logs`
- Render: Dashboard → Logs
- Vercel: `vercel logs`

## Security Notes

- Never commit `.env` files
- Use environment variables for all secrets
- Enable RLS policies in Supabase
- Use service role key only for backend operations 