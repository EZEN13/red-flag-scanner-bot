# 📑 Индекс файлов проекта

Полный список всех файлов в проекте с их назначением.

---

## 📖 Документация (9 файлов)

### Навигация и быстрый старт

| Файл | Размер | Описание | Для кого |
|------|--------|----------|----------|
| [START_HERE.md](START_HERE.md) | 7.6K | 👋 Начните отсюда - навигация по всей документации | Все |
| [QUICKSTART.md](QUICKSTART.md) | 6.0K | 🚀 Быстрый старт - запуск за 15 минут | Новички |
| [README.md](README.md) | 7.4K | 📚 Основная документация - полное руководство | Все |

### Практическое использование

| Файл | Размер | Описание | Для кого |
|------|--------|----------|----------|
| [CHECKLIST.md](CHECKLIST.md) | 9.2K | ✅ Чек-лист - проверка что всё работает | Все |
| [EXAMPLES.md](EXAMPLES.md) | 14K | 🧪 Примеры - тестовые ситуации для бота | Тестировщики |

### Техническая документация

| Файл | Размер | Описание | Для кого |
|------|--------|----------|----------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | 10K | 🏗 Архитектура - техническое устройство | Разработчики |
| [DEPLOYMENT.md](DEPLOYMENT.md) | 13K | 🚢 Деплой - развертывание на сервере | DevOps |

### Обзорная информация

| Файл | Размер | Описание | Для кого |
|------|--------|----------|----------|
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | 12K | 📊 Краткое описание проекта | Менеджеры |
| [PROJECT_STATS.md](PROJECT_STATS.md) | 12K | 📈 Статистика и метрики проекта | Менеджеры |

---

## 💻 Исходный код (7 файлов)

### Основные файлы

| Файл | Строк | Описание | Функции |
|------|-------|----------|---------|
| [src/index.js](src/index.js) | ~180 | 🎯 Главный файл бота | - Инициализация бота<br>- Обработчик /start<br>- Обработчики callback_query<br>- Обработчик фото<br>- Обработчик текста<br>- Error handling |
| [src/config.js](src/config.js) | ~20 | ⚙️ Конфигурация | - Загрузка .env<br>- Валидация токенов<br>- Экспорт настроек |
| [src/openai.js](src/openai.js) | ~60 | 🧠 OpenAI интеграция | - `analyzeImage()` - анализ скриншотов<br>- `analyzeText()` - анализ текста<br>- Error handling |

### UI и сообщения

| Файл | Строк | Описание | Функции |
|------|-------|----------|---------|
| [src/keyboards.js](src/keyboards.js) | ~15 | ⌨️ Telegram клавиатуры | - `mainMenuKeyboard` - главное меню<br>- `afterVerdictKeyboard` - после анализа |
| [src/messages.js](src/messages.js) | ~40 | 💬 Текстовые сообщения | - Приветствие<br>- Инструкции<br>- Статусы обработки<br>- Сообщения об ошибках |
| [src/prompts.js](src/prompts.js) | ~40 | 🎭 System prompts для ИИ | - `SYSTEM_PROMPT` - основной промпт<br>- `VISION_PROMPT` - для изображений<br>- `TEXT_PROMPT` - для текста |

### Утилиты

| Файл | Строк | Описание | Функции |
|------|-------|----------|---------|
| [src/utils.js](src/utils.js) | ~55 | 🛠 Вспомогательные функции | - `showProcessingAnimation()` - анимация<br>- `setUserState()` / `getUserState()` - state management<br>- `deleteMessage()` - удаление сообщений<br>- `sleep()` - задержка |

---

## ⚙️ Конфигурация (3 файла)

| Файл | Размер | Описание | Назначение |
|------|--------|----------|-----------|
| [package.json](package.json) | 522B | 📦 Манифест проекта | - Зависимости<br>- Скрипты запуска<br>- Метаданные |
| [.env.example](.env.example) | 247B | 📝 Шаблон переменных окружения | - Пример токенов<br>- Документация настроек |
| [.gitignore](.gitignore) | 35B | 🚫 Исключения Git | - node_modules<br>- .env<br>- логи |

---

## 📂 Структура в виде дерева

```
red-flag-scanner-bot/
│
├── 📖 Документация
│   ├── START_HERE.md          ← 👋 Начните отсюда!
│   ├── QUICKSTART.md          ← 🚀 15 минут до запуска
│   ├── README.md              ← 📚 Полная документация
│   ├── CHECKLIST.md           ← ✅ Проверка работы
│   ├── EXAMPLES.md            ← 🧪 Примеры для теста
│   ├── ARCHITECTURE.md        ← 🏗 Техническая док
│   ├── DEPLOYMENT.md          ← 🚢 Гайд по деплою
│   ├── PROJECT_SUMMARY.md     ← 📊 Краткое описание
│   ├── PROJECT_STATS.md       ← 📈 Статистика
│   └── FILE_INDEX.md          ← 📑 Этот файл
│
├── 💻 Исходный код
│   └── src/
│       ├── index.js           ← 🎯 Главный файл
│       ├── config.js          ← ⚙️ Конфигурация
│       ├── openai.js          ← 🧠 OpenAI API
│       ├── keyboards.js       ← ⌨️ Клавиатуры
│       ├── messages.js        ← 💬 Сообщения
│       ├── prompts.js         ← 🎭 ИИ промпты
│       └── utils.js           ← 🛠 Утилиты
│
├── ⚙️ Конфигурация
│   ├── package.json           ← 📦 Зависимости
│   ├── package-lock.json      ← 🔒 Версии пакетов
│   ├── .env.example           ← 📝 Шаблон токенов
│   └── .gitignore             ← 🚫 Исключения Git
│
└── 📦 Зависимости
    └── node_modules/          ← 184 пакета
```

---

## 🎯 Рекомендации по использованию файлов

### Я хочу запустить бота

1. [START_HERE.md](START_HERE.md) - выберите путь
2. [QUICKSTART.md](QUICKSTART.md) - следуйте инструкциям
3. [CHECKLIST.md](CHECKLIST.md) - проверьте что работает

### Я хочу понять код

1. [ARCHITECTURE.md](ARCHITECTURE.md) - изучите архитектуру
2. [src/index.js](src/index.js) - начните с главного файла
3. [src/prompts.js](src/prompts.js) - посмотрите как работает ИИ

### Я хочу кастомизировать бота

**Поведение ИИ:**
- Откройте [src/prompts.js](src/prompts.js)
- Измените `SYSTEM_PROMPT`

**Тексты сообщений:**
- Откройте [src/messages.js](src/messages.js)
- Измените константы

**Кнопки меню:**
- Откройте [src/keyboards.js](src/keyboards.js)
- Добавьте/удалите кнопки

### Я хочу задеплоить на сервер

1. [DEPLOYMENT.md](DEPLOYMENT.md) - выберите способ деплоя
2. Следуйте инструкциям для VPS/Docker/Serverless

### Я хочу протестировать бота

1. [EXAMPLES.md](EXAMPLES.md) - используйте готовые примеры
2. [CHECKLIST.md](CHECKLIST.md) - проверьте все функции

### Я менеджер и хочу обзор проекта

1. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - краткое описание
2. [PROJECT_STATS.md](PROJECT_STATS.md) - метрики и статистика

---

## 📊 Статистика файлов

| Тип | Количество | Размер | Строк |
|-----|------------|--------|-------|
| 📖 Документация | 10 | ~100KB | ~2500 |
| 💻 Код JavaScript | 7 | ~20KB | ~433 |
| ⚙️ Конфигурация | 3 | ~160KB | ~20 |
| **TOTAL** | **20** | **~280KB** | **~2953** |

---

## 🔍 Поиск по назначению

### Нужно настроить токены
→ [.env.example](.env.example) - создайте .env на основе этого файла

### Нужно изменить тон ИИ
→ [src/prompts.js](src/prompts.js) - измените SYSTEM_PROMPT

### Нужно добавить новую кнопку
→ [src/keyboards.js](src/keyboards.js) - добавьте в inline_keyboard

### Нужно изменить текст приветствия
→ [src/messages.js](src/messages.js) - измените WELCOME_MESSAGE

### Нужно понять как работает state management
→ [src/utils.js](src/utils.js) - смотрите setUserState/getUserState

### Нужно добавить обработчик новой команды
→ [src/index.js](src/index.js) - добавьте bot.onText()

### Нужно изменить модель OpenAI
→ [.env](.env) - измените OPENAI_MODEL

### Нужно добавить новый тип анализа
→ [src/openai.js](src/openai.js) - создайте новую функцию

---

## 🆘 Файлы для решения проблем

| Проблема | Файл для помощи |
|----------|-----------------|
| Бот не запускается | [CHECKLIST.md](CHECKLIST.md) → Раздел "Решение проблем" |
| Ошибка токенов | [QUICKSTART.md](QUICKSTART.md) → Шаг 4 |
| OpenAI не работает | [README.md](README.md) → Раздел "Получение OpenAI API ключа" |
| Не понимаю архитектуру | [ARCHITECTURE.md](ARCHITECTURE.md) → "Поток данных" |
| Проблемы с деплоем | [DEPLOYMENT.md](DEPLOYMENT.md) → "Troubleshooting" |
| Нужны примеры | [EXAMPLES.md](EXAMPLES.md) → Все примеры |

---

## 📝 Примечания

### Какие файлы можно изменять безопасно?

✅ **Безопасно изменять:**
- [src/prompts.js](src/prompts.js) - меняйте как хотите
- [src/messages.js](src/messages.js) - тексты сообщений
- [src/keyboards.js](src/keyboards.js) - кнопки
- [.env](.env) - ваша конфигурация

⚠️ **Осторожно изменять:**
- [src/index.js](src/index.js) - основная логика
- [src/openai.js](src/openai.js) - API интеграция
- [src/utils.js](src/utils.js) - вспомогательные функции

❌ **Не изменять:**
- [package.json](package.json) - только через npm
- [package-lock.json](package-lock.json) - автогенерация
- [.gitignore](.gitignore) - стандартные исключения

### Какие файлы нужно добавить в .gitignore?

Уже в .gitignore:
- ✅ node_modules/
- ✅ .env
- ✅ .DS_Store
- ✅ *.log

Не в .gitignore (должны быть в репозитории):
- ✅ .env.example
- ✅ src/
- ✅ *.md

---

## 🔄 Обновление документации

Этот файл создан: **2026-01-08**

При добавлении новых файлов обновите:
1. Этот файл (FILE_INDEX.md)
2. [PROJECT_STATS.md](PROJECT_STATS.md)
3. [README.md](README.md) при необходимости

---

**Всего файлов в проекте:** 20 (без node_modules)
**Готовность:** ✅ Production Ready (MVP)

