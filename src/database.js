import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Создаём папку data, если её нет
const dataDir = join(__dirname, '..', 'data');
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

// Подключаемся к базе данных
const dbPath = join(dataDir, 'bot.db');
const db = new Database(dbPath);

console.log(`📁 База данных SQLite: ${dbPath}`);

// Включаем поддержку foreign keys
db.pragma('foreign_keys = ON');

// ===========================
// СОЗДАНИЕ ТАБЛИЦ
// ===========================

// Таблица пользователей
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    telegram_id INTEGER PRIMARY KEY,
    username TEXT,
    first_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_requests INTEGER DEFAULT 0
  )
`);

// Таблица запросов (история)
db.exec(`
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    telegram_id INTEGER NOT NULL,
    request_type TEXT NOT NULL CHECK(request_type IN ('photo', 'text')),
    content_preview TEXT,
    verdict TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id) ON DELETE CASCADE
  )
`);

// Таблица состояний пользователей
db.exec(`
  CREATE TABLE IF NOT EXISTS user_states (
    telegram_id INTEGER PRIMARY KEY,
    state TEXT NOT NULL DEFAULT 'idle',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (telegram_id) REFERENCES users(telegram_id) ON DELETE CASCADE
  )
`);

console.log('✅ Таблицы базы данных готовы');

// ===========================
// ФУНКЦИИ ДЛЯ РАБОТЫ С ПОЛЬЗОВАТЕЛЯМИ
// ===========================

/**
 * Создаёт или обновляет пользователя
 */
export function upsertUser(telegramId, username, firstName) {
  const stmt = db.prepare(`
    INSERT INTO users (telegram_id, username, first_name)
    VALUES (?, ?, ?)
    ON CONFLICT(telegram_id) DO UPDATE SET
      username = excluded.username,
      first_name = excluded.first_name
  `);

  stmt.run(telegramId, username, firstName);
}

/**
 * Увеличивает счётчик запросов пользователя
 */
export function incrementUserRequests(telegramId) {
  const stmt = db.prepare(`
    UPDATE users
    SET total_requests = total_requests + 1
    WHERE telegram_id = ?
  `);

  stmt.run(telegramId);
}

/**
 * Получает информацию о пользователе
 */
export function getUser(telegramId) {
  const stmt = db.prepare(`
    SELECT * FROM users WHERE telegram_id = ?
  `);

  return stmt.get(telegramId);
}

// ===========================
// ФУНКЦИИ ДЛЯ РАБОТЫ С ЗАПРОСАМИ
// ===========================

/**
 * Сохраняет запрос в историю
 */
export function saveRequest(telegramId, requestType, contentPreview, verdict) {
  const stmt = db.prepare(`
    INSERT INTO requests (telegram_id, request_type, content_preview, verdict)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(telegramId, requestType, contentPreview, verdict);
}

/**
 * Получает историю запросов пользователя
 */
export function getUserRequests(telegramId, limit = 10) {
  const stmt = db.prepare(`
    SELECT * FROM requests
    WHERE telegram_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `);

  return stmt.all(telegramId, limit);
}

/**
 * Получает общее количество запросов пользователя
 */
export function getUserRequestCount(telegramId) {
  const stmt = db.prepare(`
    SELECT COUNT(*) as count FROM requests WHERE telegram_id = ?
  `);

  return stmt.get(telegramId).count;
}

// ===========================
// ФУНКЦИИ ДЛЯ РАБОТЫ СО СОСТОЯНИЯМИ
// ===========================

/**
 * Устанавливает состояние пользователя
 */
export function setUserState(telegramId, state) {
  const stmt = db.prepare(`
    INSERT INTO user_states (telegram_id, state, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(telegram_id) DO UPDATE SET
      state = excluded.state,
      updated_at = CURRENT_TIMESTAMP
  `);

  stmt.run(telegramId, state);
}

/**
 * Получает состояние пользователя
 */
export function getUserState(telegramId) {
  const stmt = db.prepare(`
    SELECT state FROM user_states WHERE telegram_id = ?
  `);

  const result = stmt.get(telegramId);
  return result ? result.state : 'idle';
}

/**
 * Удаляет состояние пользователя (устанавливает в idle)
 */
export function clearUserState(telegramId) {
  setUserState(telegramId, 'idle');
}

// ===========================
// СТАТИСТИКА
// ===========================

/**
 * Получает общую статистику
 */
export function getStats() {
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const totalRequests = db.prepare('SELECT COUNT(*) as count FROM requests').get().count;
  const totalPhotos = db.prepare('SELECT COUNT(*) as count FROM requests WHERE request_type = "photo"').get().count;
  const totalTexts = db.prepare('SELECT COUNT(*) as count FROM requests WHERE request_type = "text"').get().count;

  return {
    totalUsers,
    totalRequests,
    totalPhotos,
    totalTexts,
  };
}

// Экспортируем сам объект базы данных (на случай прямых запросов)
export { db };
