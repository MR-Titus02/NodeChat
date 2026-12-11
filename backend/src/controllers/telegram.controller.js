import Message from "../models/Message.js";
import User from "../models/User.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import { encryptText, decryptMessage } from "../lib/encryption.js";
import {
  getSenderIdForTelegramReply,
  sendTelegramReplyNotice,
} from "../lib/telegram.js";

export const handleTelegramWebhook = async (req, res) => {
  try {
    // Optional webhook secret header verification
    const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (webhookSecret) {
      const incomingSecret = req.headers["x-telegram-bot-api-secret-token"];
      if (incomingSecret !== webhookSecret) {
        return res.status(401).json({ message: "Unauthorized webhook" });
      }
    }

    const msg = req.body?.message;
    if (!msg) return res.sendStatus(200);

    // Only allow replies from the configured owner chat
    const allowedChatId = process.env.TELEGRAM_CHAT_ID;
    if (!allowedChatId || String(msg.chat?.id) !== String(allowedChatId)) {
      return res.sendStatus(200);
    }

    const text = msg.text?.trim();
    if (!text) {
      return res.sendStatus(200);
    }

    // Ignore bot commands like /start
    if (text.startsWith("/")) {
      return res.sendStatus(200);
    }

    const adminUserId = process.env.ADMIN_USER_ID;
    if (!adminUserId) {
      console.error("Telegram webhook: ADMIN_USER_ID is not set");
      return res.sendStatus(200);
    }

    // 1. Try resolving receiver from replied Telegram message or last notification
    const replyToMsgId = msg.reply_to_message?.message_id;
    let receiverId = getSenderIdForTelegramReply(replyToMsgId);

    // 2. Fallback to most recent user who messaged ADMIN_USER_ID (survives server restarts)
    if (!receiverId) {
      const latestIncoming = await Message.findOne({ receiverId: adminUserId })
        .sort({ createdAt: -1 })
        .select("senderId");
      if (latestIncoming?.senderId) {
        receiverId = latestIncoming.senderId.toString();
      }
    }

    if (!receiverId) {
      await sendTelegramReplyNotice(
        "⚠️ Couldn't find a recent conversation to reply to.",
        msg.message_id
      );
      return res.sendStatus(200);
    }

    const receiver = await User.findById(receiverId).select("fullName");
    if (!receiver) {
      await sendTelegramReplyNotice(
        "⚠️ Recipient user not found.",
        msg.message_id
      );
      return res.sendStatus(200);
    }

    // Save encrypted message in MongoDB
    const newMessage = new Message({
      senderId: adminUserId,
      receiverId,
      text: encryptText(text),
    });

    await newMessage.save();

    const savedMessage = decryptMessage(newMessage);

    // Deliver in real time if recipient is online
    const receiverSocketId = getReceiverSocketId(String(receiverId));
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", savedMessage);
    }

    // Also sync to admin's own socket if they happen to have the web app open
    const adminSocketId = getReceiverSocketId(String(adminUserId));
    if (adminSocketId) {
      io.to(adminSocketId).emit("newMessage", savedMessage);
    }

    await sendTelegramReplyNotice(
      `✓ Sent to ${receiver.fullName}`,
      msg.message_id
    );

    return res.sendStatus(200);
  } catch (error) {
    console.error("Error in handleTelegramWebhook:", error);
    // Always return 200 to Telegram to avoid infinite webhook retries
    return res.sendStatus(200);
  }
};
