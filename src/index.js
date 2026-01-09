import TelegramBot from 'node-telegram-bot-api';
import { config } from './config.js';
import { analyzeImage, analyzeText } from './openai.js';
import { mainMenuKeyboard, afterVerdictKeyboard } from './keyboards.js';
import {
  WELCOME_MESSAGE,
  HOW_IT_WORKS_MESSAGE,
  SCAN_PHOTO_INSTRUCTION,
  DESCRIBE_SITUATION_INSTRUCTION,
  ERROR_MESSAGE,
} from './messages.js';
import {
  showProcessingAnimation,
  deleteMessage,
  setUserState,
  getUserState,
  clearUserState,
} from './utils.js';
import {
  upsertUser,
  incrementUserRequests,
  saveRequest,
} from './database.js';

// Initialize bot with improved polling configuration
const bot = new TelegramBot(config.telegramToken, {
  polling: {
    interval: 300,
    autoStart: true,
    params: {
      timeout: 10,
    },
  },
  request: {
    agentOptions: {
      keepAlive: true,
      family: 4, // Use IPv4 instead of IPv6
    },
  },
});

console.log('🚩 Red Flag Scanner bot is running...');

// User states
const STATE = {
  IDLE: 'idle',
  WAITING_FOR_PHOTO: 'waiting_for_photo',
  WAITING_FOR_TEXT: 'waiting_for_text',
};

// ===========================
// Command Handlers
// ===========================

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const username = msg.from.username || null;
  const firstName = msg.from.first_name || 'User';

  // Сохраняем или обновляем пользователя в БД
  upsertUser(chatId, username, firstName);

  clearUserState(chatId);

  await bot.sendMessage(chatId, WELCOME_MESSAGE, {
    reply_markup: mainMenuKeyboard,
    parse_mode: 'Markdown',
  });
});

// ===========================
// Callback Query Handlers
// ===========================

bot.on('callback_query', async (callbackQuery) => {
  const message = callbackQuery.message;
  const chatId = message.chat.id;
  const data = callbackQuery.data;

  // Answer callback to remove loading state
  await bot.answerCallbackQuery(callbackQuery.id);

  switch (data) {
    case 'scan_photo':
      setUserState(chatId, STATE.WAITING_FOR_PHOTO);
      await bot.sendMessage(chatId, SCAN_PHOTO_INSTRUCTION, {
        parse_mode: 'Markdown',
      });
      break;

    case 'describe_situation':
      setUserState(chatId, STATE.WAITING_FOR_TEXT);
      await bot.sendMessage(chatId, DESCRIBE_SITUATION_INSTRUCTION, {
        parse_mode: 'Markdown',
      });
      break;

    case 'how_it_works':
      await bot.sendMessage(chatId, HOW_IT_WORKS_MESSAGE, {
        reply_markup: mainMenuKeyboard,
        parse_mode: 'Markdown',
      });
      break;

    case 'new_analysis':
      clearUserState(chatId);
      await bot.sendMessage(chatId, WELCOME_MESSAGE, {
        reply_markup: mainMenuKeyboard,
        parse_mode: 'Markdown',
      });
      break;
  }
});

// ===========================
// Photo Handler
// ===========================

bot.on('photo', async (msg) => {
  const chatId = msg.chat.id;
  const userState = getUserState(chatId);

  // Check if we're expecting a photo
  if (userState !== STATE.WAITING_FOR_PHOTO) {
    await bot.sendMessage(
      chatId,
      'Сначала выбери "📸 Сканировать скрин" из меню.',
      {
        reply_markup: mainMenuKeyboard,
      }
    );
    return;
  }

  try {
    console.log(`[Photo] Получено фото от пользователя ${chatId}`);

    // Get the highest quality photo
    const photo = msg.photo[msg.photo.length - 1];
    const fileId = photo.file_id;

    console.log(`[Photo] Получение файла от Telegram API...`);
    // Get file link
    const file = await bot.getFile(fileId);
    const fileUrl = `https://api.telegram.org/file/bot${config.telegramToken}/${file.file_path}`;
    console.log(`[Photo] URL файла: ${file.file_path}`);

    console.log(`[Photo] Показ анимации обработки...`);
    // Show processing animation
    const processingMsgId = await showProcessingAnimation(bot, chatId);

    console.log(`[Photo] Отправка на анализ в OpenAI...`);
    // Analyze image with OpenAI
    const verdict = await analyzeImage(fileUrl);

    console.log(`[Photo] Удаление сообщения обработки...`);
    // Delete processing message
    await deleteMessage(bot, chatId, processingMsgId);

    console.log(`[Photo] Отправка вердикта пользователю...`);
    // Send verdict
    await bot.sendMessage(chatId, verdict, {
      parse_mode: 'Markdown',
      reply_markup: afterVerdictKeyboard,
    });

    console.log(`[Photo] Сохранение в базу данных...`);
    // Save to database
    saveRequest(chatId, 'photo', 'Screenshot', verdict);
    incrementUserRequests(chatId);

    console.log(`[Photo] Обработка завершена успешно`);
    // Clear state
    clearUserState(chatId);
  } catch (error) {
    console.error(`[Photo] Ошибка при обработке:`, error);
    await bot.sendMessage(chatId, ERROR_MESSAGE);
    clearUserState(chatId);
  }
});

// ===========================
// Text Handler
// ===========================

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Ignore commands and photos
  if (!text || text.startsWith('/') || msg.photo) {
    return;
  }

  const userState = getUserState(chatId);

  // Check if we're expecting text
  if (userState !== STATE.WAITING_FOR_TEXT) {
    await bot.sendMessage(
      chatId,
      'Сначала выбери "🗣 Описать ситуацию" из меню.',
      {
        reply_markup: mainMenuKeyboard,
      }
    );
    return;
  }

  try {
    console.log(`[Text] Получен текст от пользователя ${chatId}, длина: ${text.length}`);

    // Show processing animation
    const processingMsgId = await showProcessingAnimation(bot, chatId);

    // Analyze text with OpenAI
    const verdict = await analyzeText(text);

    // Delete processing message
    await deleteMessage(bot, chatId, processingMsgId);

    // Send verdict
    await bot.sendMessage(chatId, verdict, {
      parse_mode: 'Markdown',
      reply_markup: afterVerdictKeyboard,
    });

    // Save to database
    const preview = text.length > 100 ? text.substring(0, 100) + '...' : text;
    saveRequest(chatId, 'text', preview, verdict);
    incrementUserRequests(chatId);

    console.log(`[Text] Обработка завершена успешно`);
    // Clear state
    clearUserState(chatId);
  } catch (error) {
    console.error(`[Text] Ошибка при обработке:`, error);
    await bot.sendMessage(chatId, ERROR_MESSAGE);
    clearUserState(chatId);
  }
});

// ===========================
// Error Handling
// ===========================

bot.on('polling_error', (error) => {
  console.error('Polling error:', error.code, error.message);

  // Ignore ECONNRESET and EFATAL - bot will auto-reconnect
  if (error.code === 'EFATAL' || error.code === 'ECONNRESET') {
    console.log('Переподключение к Telegram API...');
    return;
  }

  // For other errors show full stack
  console.error(error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});
