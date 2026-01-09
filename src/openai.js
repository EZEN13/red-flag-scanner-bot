import OpenAI from 'openai';
import axios from 'axios';
import { config } from './config.js';
import { SYSTEM_PROMPT, VISION_PROMPT, TEXT_PROMPT } from './prompts.js';

const openai = new OpenAI({
  apiKey: config.openaiApiKey,
});

// Функция для загрузки изображения и конвертации в base64
async function downloadImageAsBase64(imageUrl) {
  try {
    console.log('[OpenAI] Скачивание изображения с URL:', imageUrl);

    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 30000, // 30 секунд
    });

    console.log('[OpenAI] Content-Type от Telegram:', response.headers['content-type']);
    console.log('[OpenAI] Размер файла:', response.data.byteLength, 'байт');

    // Правильная конвертация arraybuffer в base64
    const base64 = Buffer.from(response.data).toString('base64');

    // Получаем MIME type от Telegram, но всегда форсим image/jpeg для надежности
    const receivedMimeType = response.headers['content-type'];
    let mimeType = 'image/jpeg';

    // Если получили корректный image MIME type - используем его
    if (receivedMimeType && receivedMimeType.startsWith('image/')) {
      mimeType = receivedMimeType;
    }

    console.log('[OpenAI] Используем MIME type:', mimeType);

    return `data:${mimeType};base64,${base64}`;
  } catch (error) {
    console.error('[OpenAI] Ошибка при загрузке изображения:', error.message);
    throw new Error('Не удалось загрузить изображение');
  }
}

export async function analyzeImage(imageUrl) {
  try {
    console.log('[OpenAI] Загрузка изображения...');
    const base64Image = await downloadImageAsBase64(imageUrl);

    console.log('[OpenAI] Отправка запроса в Vision API...');
    const response = await openai.chat.completions.create({
      model: config.openaiModel,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: VISION_PROMPT },
            {
              type: 'image_url',
              image_url: {
                url: base64Image,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
    });

    console.log('[OpenAI] Получен ответ от Vision API');
    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI Vision API Error:', error);

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      throw new Error('Превышено время ожидания ответа от ИИ. Попробуйте ещё раз.');
    }

    throw new Error('Не удалось проанализировать изображение');
  }
}

export async function analyzeText(text) {
  try {
    console.log('[OpenAI] Отправка текста на анализ...');
    const response = await openai.chat.completions.create({
      model: config.openaiModel,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: `${TEXT_PROMPT}\n\nСитуация:\n${text}`,
        },
      ],
      max_tokens: 1000,
    });

    console.log('[OpenAI] Получен ответ от API');
    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API Error:', error);

    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      throw new Error('Превышено время ожидания ответа от ИИ. Попробуйте ещё раз.');
    }

    throw new Error('Не удалось проанализировать текст');
  }
}
