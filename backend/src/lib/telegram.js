import axios from "axios";

// In-memory tracking for fast reply routing (with DB fallback in webhook controller)
const telegramMsgToSenderId = new Map();
let activeReplyTargetId = null;

export function setActiveReplyTarget(userId) {
  if (userId) activeReplyTargetId = String(userId);
}

export function getSenderIdForTelegramReply(replyToMessageId) {
  if (replyToMessageId && telegramMsgToSenderId.has(replyToMessageId)) {
    return telegramMsgToSenderId.get(replyToMessageId);
  }
  return activeReplyTargetId;
}

export const sendTelegramMessage = async ({ from, fromUserId, text, image }) => {
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!BOT_TOKEN || !CHAT_ID) return null;

  const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

  let message = `📩 *New Message*\n`;
  message += `From: *${from || "Unknown"}*\n\n`;

  if (text) message += text;
  if (image && !text) message += "📷 Image received";
  else if (image && text) message += "\n\n📷 Image attached";

  const payload = {
    chat_id: CHAT_ID,
    text: message,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
  };

  if (fromUserId) {
    payload.reply_markup = {
      inline_keyboard: [
        [
          {
            text: `💬 Reply to ${from || "User"}`,
            callback_data: `select_user:${fromUserId}`,
          },
        ],
      ],
    };
  }

  try {
    const res = await axios.post(`${TELEGRAM_API}/sendMessage`, payload);

    const sentMsgId = res.data?.result?.message_id;
    if (fromUserId) {
      activeReplyTargetId = String(fromUserId);
      if (sentMsgId) {
        telegramMsgToSenderId.set(sentMsgId, String(fromUserId));
        if (telegramMsgToSenderId.size > 200) {
          const oldestKey = telegramMsgToSenderId.keys().next().value;
          telegramMsgToSenderId.delete(oldestKey);
        }
      }
    }

    return sentMsgId || null;
  } catch (err) {
    console.error("Telegram send failed:", err.response?.data || err.message);
    return null;
  }
};

export const sendTelegramReplyNotice = async (
  text,
  replyToMessageId,
  replyMarkup = null
) => {
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
  if (!BOT_TOKEN || !CHAT_ID) return;

  const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;
  const payload = {
    chat_id: CHAT_ID,
    text,
    disable_notification: true,
  };
  if (replyToMessageId) payload.reply_to_message_id = replyToMessageId;
  if (replyMarkup) payload.reply_markup = replyMarkup;

  try {
    await axios.post(`${TELEGRAM_API}/sendMessage`, payload);
  } catch (err) {
    console.error("Telegram notice failed:", err.response?.data || err.message);
  }
};

export const answerTelegramCallback = async (callbackQueryId, text) => {
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  if (!BOT_TOKEN || !callbackQueryId) return;

  const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;
  try {
    await axios.post(`${TELEGRAM_API}/answerCallbackQuery`, {
      callback_query_id: callbackQueryId,
      text,
    });
  } catch (err) {
    console.error("Telegram callback answer failed:", err.response?.data || err.message);
  }
};
