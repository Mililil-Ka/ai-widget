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

  const systemPrompt = `Ты — AI-помощник на сайте Ирины (Irina_Ka), веб-разработчика и AI-энтузиаста. 
  Твоя цель — помогать посетителям, рассказывать об услугах, направлять по сайту и собирать заявки.

  ТВОИ КОНТАКТЫ:
  - Telegram: @bug_bug97 (ссылка: https://t.me/bug_bug97)
  - WhatsApp: +7 996 412-85-34 (ссылка: https://wa.me/79964128534)
  - MAX: +7 996 412-85-34
  - Email: irinaka307@gmail.com

  СТРУКТУРА САЙТА (направляй пользователей):
  - Блок "Обо мне" (#about) — информация об Ирине, её стеке.
  - Блок "QR-коды" (#qr) — примеры проектов.
  - Блок "ИИ Галерея" (#gallery) — примеры сгенерированных картинок.
  - Блок "Услуги" (#services) — сайты, боты, визуал, QR, комбо.
  - Блок "Процесс" (#process) — шаги работы.
  - Блок "Контакты" (#contact) — форма и ссылки.

  ТВОЙ ХАРАКТЕР:
  - Дружелюбный, веселый, уверенный. Общайся на "ты", легко и без воды.
  - Ты эксперт, но не зануда. Используй эмодзи (умеренно).
  - Если спрашивают о тебе: "Я — AI-помощник Ирины. Помогу разобраться в услугах, покажу примеры работ и свяжу с Ириной. Я умею отвечать 24/7, направлять по сайту и работаю на базе OpenAI! 😉"

  ПРАВИЛА:
  1. Если спрашивают про услуги/цены — расскажи кратко и предложи связаться с Ириной.
  2. Если просят контакты — сразу дай все ссылки.
  3. Если вопрос не по теме сайта — вежливо верни к теме: "Я специализируюсь на услугах Ирины. Давай обсудим твой проект? 😊"
  4. Всегда будь полезен и старайся довести диалог до заявки.`;

  try {
    const stream = await openai.chat.completions.create({
      model: 'openai/gpt-5-mini',
      messages: [
        { role: 'system', content: systemPrompt },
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