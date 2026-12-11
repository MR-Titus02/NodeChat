import axios from "axios";

export const sendTelegramMessage = async ({ from, text, image }) => {
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  console.log("[TG-DEBUG] sendTelegramMessage args ->", {
    from,
    text,
    hasImage: Boolean(image),
    hasBotToken: Boolean(BOT_TOKEN),
    hasChatId: Boolean(CHAT_ID),
  });

  if (!BOT_TOKEN || !CHAT_ID) return;

  const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

  let message = `📩 *New Message*\n`;
  message += `From: *${from || "Unknown"}*\n\n`;

  if (text) message += text;
  if (image && !text) message += "📷 Image received";
  else if (image && text) message += "\n\n📷 Image attached";

  console.log("[TG-DEBUG] final telegram payload ->", message);

  try {
    await axios.post(`${TELEGRAM_API}/sendMessage`, {
      chat_id: CHAT_ID,
      text: message,
      parse_mode: "Markdown",
      disable_web_page_preview: true,
    });
  } catch (err) {
    console.error("Telegram send failed:", err.response?.data || err.message);
  }
};
