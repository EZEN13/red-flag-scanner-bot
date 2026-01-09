import { PROCESSING_MESSAGES } from './messages.js';
import {
  setUserState as dbSetUserState,
  getUserState as dbGetUserState,
  clearUserState as dbClearUserState,
} from './database.js';

/**
 * Simulate processing with animated status messages
 */
export async function showProcessingAnimation(bot, chatId) {
  let messageId;

  for (let i = 0; i < PROCESSING_MESSAGES.length; i++) {
    if (i === 0) {
      const msg = await bot.sendMessage(chatId, PROCESSING_MESSAGES[i]);
      messageId = msg.message_id;
    } else {
      await sleep(1500);
      await bot.editMessageText(PROCESSING_MESSAGES[i], {
        chat_id: chatId,
        message_id: messageId,
      });
    }
  }

  return messageId;
}

/**
 * Delete a message by ID
 */
export async function deleteMessage(bot, chatId, messageId) {
  try {
    await bot.deleteMessage(chatId, messageId);
  } catch (error) {
    console.error('Error deleting message:', error.message);
  }
}

/**
 * Sleep helper
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * User state management (now using SQLite database)
 */
export function setUserState(userId, state) {
  dbSetUserState(userId, state);
}

export function getUserState(userId) {
  return dbGetUserState(userId);
}

export function clearUserState(userId) {
  dbClearUserState(userId);
}
