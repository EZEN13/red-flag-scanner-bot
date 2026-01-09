import dotenv from 'dotenv';

dotenv.config();

export const config = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN,
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o',
};

// Validate configuration
if (!config.telegramToken) {
  throw new Error('TELEGRAM_BOT_TOKEN is not set in .env file');
}

if (!config.openaiApiKey) {
  throw new Error('OPENAI_API_KEY is not set in .env file');
}
