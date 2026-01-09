# 🚀 Руководство по деплою Red Flag Scanner Bot

Это руководство поможет развернуть бота на production сервере.

## 📋 Варианты деплоя

1. **VPS + PM2** (рекомендуется для начала)
2. **Docker** (для более сложной инфраструктуры)
3. **Serverless** (для минимизации затрат)

---

## 1️⃣ Деплой на VPS с PM2

### Требования к серверу

| Параметр | Минимум | Рекомендуется |
|----------|---------|---------------|
| RAM | 512 MB | 1 GB |
| CPU | 1 core | 2 cores |
| Disk | 5 GB | 10 GB |
| OS | Ubuntu 20.04+ | Ubuntu 22.04+ |

### Провайдеры

- **DigitalOcean** - Droplet $6/месяц
- **Hetzner** - VPS €4/месяц
- **Linode** - Nanode $5/месяц
- **Vultr** - Cloud Compute $6/месяц

### Шаг 1: Подключение к серверу

```bash
# Подключитесь по SSH
ssh root@your_server_ip

# Создайте нового пользователя (не используйте root)
adduser botuser
usermod -aG sudo botuser

# Переключитесь на нового пользователя
su - botuser
```

### Шаг 2: Установка Node.js

```bash
# Установите Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Проверьте установку
node --version  # должно быть v20.x.x
npm --version
```

### Шаг 3: Установка PM2

```bash
# Установите PM2 глобально
sudo npm install -g pm2

# Проверьте установку
pm2 --version
```

### Шаг 4: Деплой кода

**Вариант A: Git (рекомендуется)**

```bash
# Установите git
sudo apt-get install git

# Создайте директорию для проекта
mkdir -p ~/apps
cd ~/apps

# Клонируйте репозиторий (замените на ваш URL)
git clone https://github.com/yourusername/red-flag-scanner-bot.git
cd red-flag-scanner-bot

# Установите зависимости
npm install --production
```

**Вариант B: SCP (прямая загрузка)**

С вашего локального компьютера:

```bash
# Архивируйте проект (без node_modules)
tar -czf red-flag-bot.tar.gz --exclude='node_modules' --exclude='.git' .

# Загрузите на сервер
scp red-flag-bot.tar.gz botuser@your_server_ip:~/apps/

# На сервере распакуйте
cd ~/apps
tar -xzf red-flag-bot.tar.gz
rm red-flag-bot.tar.gz
npm install --production
```

### Шаг 5: Настройка .env

```bash
# Создайте .env файл
nano .env

# Вставьте ваши токены
TELEGRAM_BOT_TOKEN=your_token_here
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o

# Сохраните (Ctrl+X, Y, Enter)

# Проверьте права доступа
chmod 600 .env
```

### Шаг 6: Запуск с PM2

```bash
# Запустите бота
pm2 start src/index.js --name red-flag-bot

# Проверьте статус
pm2 status

# Посмотрите логи
pm2 logs red-flag-bot

# Настройте автозапуск при перезагрузке
pm2 startup
# Выполните команду которую покажет PM2

pm2 save
```

### Шаг 7: Мониторинг

```bash
# Просмотр логов в реальном времени
pm2 logs red-flag-bot --lines 100

# Мониторинг ресурсов
pm2 monit

# Перезапуск бота
pm2 restart red-flag-bot

# Остановка бота
pm2 stop red-flag-bot

# Удаление из PM2
pm2 delete red-flag-bot
```

### Шаг 8: Обновление кода

```bash
cd ~/apps/red-flag-scanner-bot

# Остановите бота
pm2 stop red-flag-bot

# Обновите код
git pull origin main

# Установите новые зависимости (если есть)
npm install --production

# Запустите бота
pm2 restart red-flag-bot

# Проверьте логи
pm2 logs red-flag-bot --lines 50
```

---

## 2️⃣ Деплой с Docker

### Шаг 1: Создайте Dockerfile

Создайте файл `Dockerfile` в корне проекта:

```dockerfile
FROM node:20-alpine

# Установка рабочей директории
WORKDIR /app

# Копирование package files
COPY package*.json ./

# Установка зависимостей
RUN npm ci --only=production

# Копирование исходного кода
COPY . .

# Запуск приложения
CMD ["npm", "start"]
```

### Шаг 2: Создайте .dockerignore

```
node_modules
.git
.env
*.md
.DS_Store
```

### Шаг 3: Соберите образ

```bash
# Соберите Docker образ
docker build -t red-flag-bot:latest .

# Проверьте образ
docker images | grep red-flag-bot
```

### Шаг 4: Запустите контейнер

```bash
# Запустите контейнер
docker run -d \
  --name red-flag-bot \
  --restart unless-stopped \
  --env-file .env \
  red-flag-bot:latest

# Проверьте статус
docker ps

# Посмотрите логи
docker logs red-flag-bot -f
```

### Шаг 5: Управление контейнером

```bash
# Остановить
docker stop red-flag-bot

# Запустить
docker start red-flag-bot

# Перезапустить
docker restart red-flag-bot

# Удалить
docker rm -f red-flag-bot

# Посмотреть логи
docker logs red-flag-bot --tail 100 -f
```

### Docker Compose (опционально)

Создайте `docker-compose.yml`:

```yaml
version: '3.8'

services:
  bot:
    build: .
    container_name: red-flag-bot
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=production
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

Запуск:

```bash
docker-compose up -d
docker-compose logs -f
docker-compose restart
docker-compose down
```

---

## 3️⃣ Serverless деплой (AWS Lambda + API Gateway)

### Требования

- AWS аккаунт
- AWS CLI установлен
- Serverless Framework

### Шаг 1: Установка Serverless

```bash
npm install -g serverless
```

### Шаг 2: Создайте serverless.yml

```yaml
service: red-flag-bot

provider:
  name: aws
  runtime: nodejs20.x
  region: us-east-1
  environment:
    TELEGRAM_BOT_TOKEN: ${env:TELEGRAM_BOT_TOKEN}
    OPENAI_API_KEY: ${env:OPENAI_API_KEY}

functions:
  webhook:
    handler: src/lambda.handler
    events:
      - http:
          path: webhook
          method: post
```

### Шаг 3: Адаптируйте код для webhook

Создайте `src/lambda.js`:

```javascript
import { handleUpdate } from './bot.js';

export const handler = async (event) => {
  const update = JSON.parse(event.body);
  await handleUpdate(update);

  return {
    statusCode: 200,
    body: JSON.stringify({ ok: true }),
  };
};
```

### Шаг 4: Деплой

```bash
serverless deploy
```

### Шаг 5: Установите webhook

```bash
curl -X POST \
  https://api.telegram.org/bot<YOUR_TOKEN>/setWebhook \
  -d "url=https://your-api-gateway-url.amazonaws.com/webhook"
```

---

## 🔒 Безопасность на продакшене

### 1. Настройте firewall

```bash
# UFW на Ubuntu
sudo ufw allow 22/tcp  # SSH
sudo ufw enable
sudo ufw status
```

### 2. Настройте fail2ban

```bash
sudo apt-get install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Обновляйте систему

```bash
sudo apt-get update
sudo apt-get upgrade -y
```

### 4. Используйте SSH ключи

```bash
# На локальном компьютере
ssh-keygen -t rsa -b 4096

# Скопируйте ключ на сервер
ssh-copy-id botuser@your_server_ip

# Отключите парольную аутентификацию
sudo nano /etc/ssh/sshd_config
# Установите: PasswordAuthentication no
sudo systemctl restart sshd
```

---

## 📊 Мониторинг и логирование

### PM2 Plus (бесплатный мониторинг)

```bash
# Зарегистрируйтесь на pm2.io
pm2 link <secret_key> <public_key>

# Теперь можете мониторить через веб-интерфейс
```

### Настройка логирования

```bash
# Ротация логов PM2
pm2 install pm2-logrotate

# Настройка
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Простой мониторинг скриптом

Создайте `monitor.sh`:

```bash
#!/bin/bash

while true; do
  if ! pm2 list | grep -q "red-flag-bot.*online"; then
    echo "Bot is down! Restarting..."
    pm2 restart red-flag-bot

    # Опционально: отправьте уведомление
    # curl -X POST https://your-monitoring-webhook.com
  fi

  sleep 60
done
```

```bash
chmod +x monitor.sh
pm2 start monitor.sh --name bot-monitor
```

---

## 💰 Оптимизация затрат

### OpenAI API

```javascript
// Добавьте кэширование частых запросов
const cache = new Map();

export async function analyzeText(text) {
  const cacheKey = text.toLowerCase().trim();

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }

  const result = await openai.chat.completions.create(...);
  cache.set(cacheKey, result);

  return result;
}
```

### Rate Limiting

```javascript
// Добавьте в src/utils.js
const userRequests = new Map();
const RATE_LIMIT = 5; // запросов
const RATE_WINDOW = 60000; // 1 минута

export function checkRateLimit(userId) {
  const now = Date.now();
  const userHistory = userRequests.get(userId) || [];

  // Удаляем старые запросы
  const recentRequests = userHistory.filter(
    time => now - time < RATE_WINDOW
  );

  if (recentRequests.length >= RATE_LIMIT) {
    return false; // Превышен лимит
  }

  recentRequests.push(now);
  userRequests.set(userId, recentRequests);
  return true; // OK
}
```

---

## 🧪 Тестирование на продакшене

### Health check endpoint

Добавьте в код простой HTTP сервер:

```javascript
import http from 'http';

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200);
    res.end('OK');
  }
});

server.listen(3000);
```

Проверка:

```bash
curl http://localhost:3000/health
# Должно вернуть: OK
```

### Uptime мониторинг

Используйте бесплатные сервисы:
- [UptimeRobot](https://uptimerobot.com/) - 50 мониторов бесплатно
- [Pingdom](https://www.pingdom.com/) - базовый мониторинг
- [Better Uptime](https://betteruptime.com/) - современный интерфейс

---

## 🆘 Troubleshooting

### Проблема: Бот не отвечает

```bash
# Проверьте что процесс запущен
pm2 status

# Проверьте логи
pm2 logs red-flag-bot --lines 100

# Проверьте соединение с интернетом
ping telegram.org
ping api.openai.com

# Перезапустите
pm2 restart red-flag-bot
```

### Проблема: Высокое потребление памяти

```bash
# Проверьте память
pm2 monit

# Перезапустите с ограничением
pm2 restart red-flag-bot --max-memory-restart 300M
```

### Проблема: Ошибки OpenAI

```bash
# Проверьте баланс
# Зайдите на platform.openai.com/account/billing

# Проверьте .env
cat .env | grep OPENAI_API_KEY

# Проверьте логи
pm2 logs red-flag-bot | grep "OpenAI"
```

---

## ✅ Checklist деплоя

Перед продакшеном убедитесь:

- [ ] Node.js 18+ установлен
- [ ] PM2 установлен и настроен
- [ ] .env файл создан с правильными токенами
- [ ] .env имеет права 600
- [ ] Бот запущен и работает локально
- [ ] Автозапуск PM2 настроен (pm2 startup)
- [ ] Firewall настроен
- [ ] SSH ключи настроены
- [ ] Логи ротируются
- [ ] Мониторинг настроен
- [ ] Rate limiting добавлен
- [ ] Тестовые сообщения отправлены
- [ ] Бот работает 24+ часа без ошибок

---

**Готово! Ваш бот в продакшене! 🚀**

Для вопросов смотрите [README.md](README.md) и [CHECKLIST.md](CHECKLIST.md)
