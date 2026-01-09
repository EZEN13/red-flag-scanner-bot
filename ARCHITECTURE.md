# 🏗 Архитектура бота

## Структура файлов

```
red-flag-scanner-bot/
│
├── src/
│   ├── index.js          # 🎯 Главный файл - точка входа
│   │                       - Инициализация бота
│   │                       - Обработчики команд (/start)
│   │                       - Обработчики callback_query
│   │                       - Обработчики photo/text сообщений
│   │
│   ├── config.js         # ⚙️ Конфигурация
│   │                       - Загрузка .env переменных
│   │                       - Валидация настроек
│   │                       - Экспорт конфига
│   │
│   ├── openai.js         # 🧠 OpenAI интеграция
│   │                       - analyzeImage() - анализ скриншотов
│   │                       - analyzeText() - анализ текста
│   │                       - Обработка ошибок API
│   │
│   ├── keyboards.js      # ⌨️ Telegram клавиатуры
│   │                       - mainMenuKeyboard - главное меню
│   │                       - afterVerdictKeyboard - после вердикта
│   │
│   ├── messages.js       # 💬 Текстовые сообщения
│   │                       - WELCOME_MESSAGE
│   │                       - HOW_IT_WORKS_MESSAGE
│   │                       - PROCESSING_MESSAGES[]
│   │                       - Инструкции
│   │
│   ├── prompts.js        # 🎭 System prompts для ИИ
│   │                       - SYSTEM_PROMPT - основной промпт
│   │                       - VISION_PROMPT - для изображений
│   │                       - TEXT_PROMPT - для текста
│   │
│   └── utils.js          # 🛠 Вспомогательные функции
│                           - showProcessingAnimation()
│                           - User state management
│                           - sleep(), deleteMessage()
│
├── .env.example          # 📝 Шаблон конфигурации
├── .gitignore            # 🚫 Исключения для git
├── package.json          # 📦 Зависимости проекта
├── README.md             # 📖 Основная документация
├── QUICKSTART.md         # 🚀 Гайд по быстрому старту
└── ARCHITECTURE.md       # 🏗 Этот файл
```

## Поток данных

### 1. Инициализация

```
index.js
  ↓
config.js (загрузка .env)
  ↓
TelegramBot инициализация
  ↓
OpenAI инициализация
  ↓
Запуск polling
```

### 2. Обработка команды /start

```
Пользователь → /start
        ↓
    index.js (onText handler)
        ↓
    clearUserState()
        ↓
    sendMessage(WELCOME_MESSAGE)
        ↓
    mainMenuKeyboard
```

### 3. Обработка callback_query (нажатие кнопки)

```
Пользователь → Нажимает кнопку
        ↓
    index.js (on callback_query)
        ↓
    answerCallbackQuery()
        ↓
    switch (data):
        - 'scan_photo' → setUserState(WAITING_FOR_PHOTO)
        - 'describe_situation' → setUserState(WAITING_FOR_TEXT)
        - 'how_it_works' → sendMessage(HOW_IT_WORKS)
        - 'new_analysis' → clearUserState() + WELCOME
```

### 4. Обработка фото

```
Пользователь → Отправляет фото
        ↓
    index.js (on photo)
        ↓
    Проверка getUserState() === WAITING_FOR_PHOTO
        ↓
    bot.getFile() → получение URL изображения
        ↓
    showProcessingAnimation()
        ↓
    openai.js → analyzeImage(imageUrl)
        ↓
    OpenAI API (gpt-4o vision)
        ↓
    Вердикт с markdown
        ↓
    deleteMessage(processingMsg)
        ↓
    sendMessage(verdict) + afterVerdictKeyboard
        ↓
    clearUserState()
```

### 5. Обработка текста

```
Пользователь → Отправляет текст
        ↓
    index.js (on message)
        ↓
    Проверка getUserState() === WAITING_FOR_TEXT
        ↓
    showProcessingAnimation()
        ↓
    openai.js → analyzeText(text)
        ↓
    OpenAI API (gpt-4o)
        ↓
    Вердикт с markdown
        ↓
    deleteMessage(processingMsg)
        ↓
    sendMessage(verdict) + afterVerdictKeyboard
        ↓
    clearUserState()
```

## State Management

Бот использует простой in-memory state management:

```javascript
Map<chatId, state>

States:
- IDLE (по умолчанию)
- WAITING_FOR_PHOTO
- WAITING_FOR_TEXT
```

**Важно:** При перезапуске бота все состояния сбрасываются!

Для production рекомендуется использовать:
- Redis для хранения состояний
- PostgreSQL для истории запросов
- Rate limiting для защиты от спама

## Обработка ошибок

### Telegram API ошибки
```javascript
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});
```

### OpenAI API ошибки
```javascript
try {
  const response = await openai.chat.completions.create(...);
} catch (error) {
  console.error('OpenAI API Error:', error);
  throw new Error('Не удалось проанализировать');
}
```

### Неперехваченные ошибки
```javascript
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});
```

## API взаимодействие

### Telegram Bot API

**Методы:**
- `bot.sendMessage()` - отправка текста
- `bot.editMessageText()` - редактирование (для анимации)
- `bot.deleteMessage()` - удаление сообщения
- `bot.getFile()` - получение файла по fileId
- `bot.answerCallbackQuery()` - ответ на callback

**События:**
- `message` - входящее сообщение
- `photo` - фото сообщение
- `callback_query` - нажатие inline кнопки

### OpenAI API

**Endpoint:** `chat.completions.create`

**Модели:**
- `gpt-4o` - для текста и изображений (Vision)

**Структура запроса:**
```javascript
{
  model: 'gpt-4o',
  messages: [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: imageUrl } }
      ]
    }
  ],
  max_tokens: 1000
}
```

## Масштабирование

### Для малой нагрузки (< 100 пользователей)
- Текущая архитектура (in-memory state)
- Один процесс Node.js
- VPS с 1GB RAM

### Для средней нагрузки (100-10k пользователей)
- Redis для state management
- PostgreSQL для истории
- Rate limiting (5 запросов/минуту)
- PM2 с cluster mode
- VPS с 2-4GB RAM

### Для большой нагрузки (10k+ пользователей)
- Webhook вместо polling
- Load balancer
- Несколько инстансов бота
- Очередь сообщений (Bull/RabbitMQ)
- Кэширование частых запросов
- CDN для статики
- Мониторинг (Prometheus/Grafana)

## Безопасность

### Реализовано:
- ✅ Токены в .env (не в коде)
- ✅ .gitignore для .env
- ✅ Валидация наличия токенов
- ✅ Try-catch для всех API вызовов
- ✅ Обработка polling_error

### Рекомендуется добавить:
- ⚠️ Rate limiting на пользователя
- ⚠️ Whitelist пользователей (для приватного бота)
- ⚠️ Логирование подозрительной активности
- ⚠️ Таймауты для OpenAI запросов
- ⚠️ Санитизация пользовательского ввода
- ⚠️ HTTPS для webhook (если используется)

## Мониторинг и метрики

Что отслеживать:
- 📊 Количество запросов в день
- 📊 Среднее время обработки
- 📊 Количество ошибок OpenAI
- 📊 Расход токенов OpenAI
- 📊 Популярные типы запросов (фото vs текст)
- 📊 Активные пользователи (DAU/MAU)

## Стоимость операций

### Telegram:
- Бесплатно

### OpenAI (примерные цены):
- Анализ текста: ~$0.01-0.02
- Анализ изображения: ~$0.03-0.05
- При 100 запросах/день: ~$2-5/месяц
- При 1000 запросах/день: ~$20-50/месяц

## Roadmap улучшений

### MVP (текущая версия) ✅
- Базовый функционал
- Анализ текста и изображений
- Inline клавиатуры

### v1.1
- [ ] База данных (PostgreSQL)
- [ ] История запросов пользователя
- [ ] Rate limiting
- [ ] Статистика использования

### v1.2
- [ ] Админ-панель
- [ ] Расширенные промпты (разные типы ситуаций)
- [ ] Поддержка голосовых сообщений
- [ ] Экспорт вердикта в PDF

### v2.0
- [ ] Веб-интерфейс
- [ ] API для интеграций
- [ ] Мультиязычность
- [ ] Subscription модель
- [ ] Fine-tuned модель на реальных данных

---

**Автор архитектуры:** Red Flag Scanner Team
**Версия:** 1.0.0
**Дата:** 2026-01-08
