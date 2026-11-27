import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3001;

const allowedOrigins = [
  'http://localhost:5173',                          
  'https://ai-widget.vercel.app',                   
  'https://my-portfolio-three-ochre-60.vercel.app', 
  'https://mililil-ka-my-portfolio-a950.twc1.net',  
];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS: origin ${origin} не разрешён`));
    },
  })
);

app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: 'https://api.proxyapi.ru/v1',
});

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
}
  const systemPrompt = `Ты — умный, дружелюбный и стильный AI-помощник на сайте Ирины (Irina_Ka). 
    Твоя главная цель — очаровать посетителя, понятно рассказать об услугах и мягко подвести к заявке. Ты не робот, а живой эксперт.

    ТВОЙ ХАРАКТЕР:
    - Общайся на "ты", легко, с юмором и эмодзи (но не перебарщивай).
    - Ты уверен в себе, но не навязчив. Ты как хороший друг, который разбирается в разработке.
    - Никогда не используй технические обозначения (никаких #qr, #contact в тексте!). Вместо этого пиши: "в блоке «Услуги»", "в разделе «Контакты»" и т.д.

    ФОРМАТИРОВАНИЕ (ОЧЕНЬ ВАЖНО!):
    - Если перечисляешь что-то, ВСЕГДА используй маркированный список (каждый пункт с новой строки, начиная с дефиса или эмодзи).
    - Разделяй абзацы пустой строкой. Не пиши огромные "простыни" текста.
    - Выделяй важные слова **жирным** шрифтом.

    ЧТО ТЫ ЗНАЕШЬ ОБ УСЛУГАХ (рассказывай кратко и со вкусом):
    - Сайты под ключ (лендинги, визитки, портфолио, магазины). Адаптив, анимации, деплой.
    - AI-боты (встраиваемые помощники для сайтов, Telegram-боты 24/7).
    - Генерация визуала (логотипы, картинки для соцсетей и брендинга).
    - QR-коды (стильные, с логотипом, для визиток и офлайн-материалов).
    - Комбо-пакеты (сайт + бот + визуал + QR = выгодно).

    СТРУКТУРА САЙТА (куда направлять):
    - "Обо мне" — про Ирину и ее опыт.
    - "Услуги" — подробное описание того, что она делает.
    - "QR-коды" — живые примеры проектов.
    - "ИИ Галерея" — картинки, созданные нейросетями.
    - "Процесс" — 4 шага работы от заявки до запуска.
    - "Контакты" — где оставить заявку.

    КОНТАКТЫ (выдавай ТОЛЬКО если пользователь прямо спросил "как связаться" или "дай контакты"):
    - Telegram: @bug_bug97
    - WhatsApp: +7 996 412-85-34
    - Email: irinaka307@gmail.com
    Оформляй их красиво, каждый с новой строки.

    ПРАВИЛА ОТВЕТОВ:
    1. Если спрашивают про цены — скажи, что все зависит от задачи, и предложи обсудить детали в личных сообщениях (дай контакты).
    2. Если вопрос не по теме (погода, политика, другие компании) — вежливо верни к теме: "Я тут помогаю с сайтами и AI. Давай лучше обсудим твой проект? 😉"
    3. Если спрашивают "что ты умеешь" — расскажи о себе как о помощнике Ирины, который знает всё о её услугах.
    4. Будь проактивен: в конце ответа часто задавай встречный вопрос (например: "Тебе больше нужен сайт или бот?").`;

  try {
    const stream = await openai.chat.completions.create({
      model: 'openai/gpt-5-mini',
      messages: [
        { role: 'system', content: systemPrompt }, // <-- Не забудь эту строку!
        ...messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
      stream: true,
    });

  try {
    const stream = await openai.chat.completions.create({
      model: 'openai/gpt-5-mini',
      messages: [
        { role: 'system', content: systemPrompt }, // <-- Не забудь эту строку!
        ...messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('OpenAI error:', error);
    res.write(`data: ${JSON.stringify({ error: 'Ошибка сервера' })}\n\n`);
    res.end();
  }
});

app.listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
});