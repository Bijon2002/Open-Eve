import axios from 'axios';

export async function sendTelegramAlert(job) {
  const token  = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn('Telegram credentials missing — skipping alert');
    return;
  }

  const tierEmoji = job.score >= 15 ? 'HOT MATCH' : 'GOOD MATCH';
  const tags = job.tags?.slice(0, 5).join(', ') || 'N/A';

  const message = [
    `${tierEmoji}`,
    ``,
    `Title:   ${job.title}`,
    `Company: ${job.company}`,
    `Source:  ${job.source}`,
    `Score:   ${job.score}/30+`,
    `Tags:    ${tags}`,
    ``,
    `Apply: ${job.link}`,
  ].join('\n');

  try {
    await axios.post(
      `https://api.telegram.org/bot${token}/sendMessage`,
      { chat_id: chatId, text: message, parse_mode: 'HTML' }
    );
  } catch (err) {
    console.error('Telegram alert failed:', err.message);
  }
}
