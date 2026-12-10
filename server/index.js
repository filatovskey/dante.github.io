import express from 'express';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateApplication, applicationText } from './validation.js';
import { createVkFeed } from './vk.js';

const app = express();
const httpServer = createHttpServer(app);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const production = process.argv.includes('--production');
const telegramEnabled = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
const vkFeed = createVkFeed({ token: process.env.VK_ACCESS_TOKEN, groupId: process.env.VK_GROUP_ID });
app.disable('x-powered-by');
app.use(express.json({ limit: '12kb' }));
app.get('/api/config', (_req, res) => res.json({ delivery: telegramEnabled ? 'telegram' : 'sms' }));
app.get('/api/vk-feed', async (_req, res) => {
  try {
    const feed = await vkFeed.getFeed();
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(feed);
  } catch {
    res.set('Cache-Control', 'no-store');
    res.status(502).json({ configured: true, error: 'VK API временно недоступен.', items: [] });
  }
});
const attempts = new Map();
const cleanup = setInterval(() => { for (const [key, item] of attempts) if (Date.now() - item.time > 600000) attempts.delete(key); }, 600000);
cleanup.unref();
app.post('/api/applications', async (req, res) => {
  const origin = req.get('origin');
  if (origin && new URL(origin).host !== req.get('host')) return res.status(403).json({ message: 'Недопустимый источник запроса.' });
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ message: 'Некорректные данные.' });
  const { errors, value } = validateApplication(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  if (!telegramEnabled) return res.status(503).json({ message: 'Отправка в Telegram не подключена. Позвоните в клуб или отправьте заявку по SMS.' });
  const key = req.ip;
  const old = attempts.get(key);
  const item = old && Date.now() - old.time < 600000 ? old : { time: Date.now(), count: 0 };
  if (item.count >= 5) return res.status(429).json({ message: 'Слишком много заявок. Попробуйте через 10 минут или позвоните.' });
  item.count++;
  attempts.set(key, item);
  try {
    const response = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: applicationText(value) }),
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error('Telegram delivery failed');
    res.json({ ok: true });
  } catch {
    res.status(502).json({ message: 'Не удалось доставить заявку. Попробуйте позже или свяжитесь с клубом по телефону.' });
  }
});
app.use('/api', (_req, res) => res.status(404).json({ message: 'Неизвестный запрос.' }));
if (production) {
  app.use(express.static(path.join(root, 'dist')));
  app.get('/{*path}', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true, hmr: { server: httpServer } }, appType: 'spa' });
  app.use(vite.middlewares);
}
app.use((error, _req, res, _next) => res.status(error.status || 500).json({ message: 'Не удалось обработать запрос.' }));
httpServer.listen(Number(process.env.PORT) || 5173, '0.0.0.0', () => console.log(`Uspeh: http://localhost:${process.env.PORT || 5173} (${telegramEnabled ? 'Telegram enabled' : 'SMS mode'})`));
