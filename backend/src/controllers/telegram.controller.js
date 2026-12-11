import Message from "../models/Message.js";
import User from "../models/User.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import { encryptText, decryptMessage } from "../lib/encryption.js";
import {
  getSenderIdForTelegramReply,
  setActiveReplyTarget,
  sendTelegramReplyNotice,
  answerTelegramCallback,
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

    const allowedChatId = process.env.TELEGRAM_CHAT_ID;
    const adminUserId = process.env.ADMIN_USER_ID;

    // 1. Handle inline button clicks ("💬 Reply to <Name>" or /chats picker)
    const callbackQuery = req.body?.callback_query;
    if (callbackQuery) {
      const chatId = callbackQuery.message?.chat?.id;
      if (!allowedChatId || String(chatId) !== String(allowedChatId)) {
        return res.sendStatus(200);
      }

      const data = callbackQuery.data || "";
      if (data === "show_contacts") {
        const contacts = await User.find({ _id: { $ne: adminUserId } })
          .select("fullName")
          .sort({ fullName: 1 })
          .limit(30);

        await answerTelegramCallback(callbackQuery.id, "Showing all contacts");

        if (contacts.length === 0) {
          await sendTelegramReplyNotice("No contacts found.");
          return res.sendStatus(200);
        }

        const inline_keyboard = contacts.map((c) => [
          {
            text: `👤 ${c.fullName}`,
            callback_data: `select_user:${c._id}`,
          },
        ]);

        await sendTelegramReplyNotice(
          "Select a contact to message:",
          null,
          { inline_keyboard }
        );
        return res.sendStatus(200);
      }

      if (data.startsWith("select_user:")) {
        const targetUserId = data.replace("select_user:", "");
        const targetUser = await User.findById(targetUserId).select("fullName");
        if (targetUser) {
          setActiveReplyTarget(targetUserId);
          await answerTelegramCallback(
            callbackQuery.id,
            `Now replying to ${targetUser.fullName}`
          );
          await sendTelegramReplyNotice(
            `🎯 Active chat switched to: ${targetUser.fullName}\nSend your message now.`
          );
        } else {
          await answerTelegramCallback(callbackQuery.id, "User not found");
        }
      }
      return res.sendStatus(200);
    }

    const msg = req.body?.message;
    if (!msg) return res.sendStatus(200);

    // Only allow replies from the configured owner chat
    if (!allowedChatId || String(msg.chat?.id) !== String(allowedChatId)) {
      return res.sendStatus(200);
    }

    const text = msg.text?.trim();
    if (!text) return res.sendStatus(200);

    if (!adminUserId) {
      console.error("Telegram webhook: ADMIN_USER_ID is not set");
      return res.sendStatus(200);
    }

    // 2a. Handle /contacts (or /users) command to message ANY user even without prior messages
    if (text === "/contacts" || text === "/users") {
      const contacts = await User.find({ _id: { $ne: adminUserId } })
        .select("fullName")
        .sort({ fullName: 1 })
        .limit(30);

      if (contacts.length === 0) {
        await sendTelegramReplyNotice("No contacts found.", msg.message_id);
        return res.sendStatus(200);
      }

      const inline_keyboard = contacts.map((c) => [
        {
          text: `👤 ${c.fullName}`,
          callback_data: `select_user:${c._id}`,
        },
      ]);

      await sendTelegramReplyNotice(
        "Select any contact to message:",
        msg.message_id,
        { inline_keyboard }
      );
      return res.sendStatus(200);
    }

    // 2b. Handle /chats or /start command to pick from recent chats (plus Browse All Contacts button)
    if (text === "/chats" || text === "/start") {
      const recentMessages = await Message.find({
        $or: [{ senderId: adminUserId }, { receiverId: adminUserId }],
      })
        .sort({ createdAt: -1 })
        .limit(50)
        .select("senderId receiverId");

      const partnerIds = [
        ...new Set(
          recentMessages.map((m) =>
            m.senderId.toString() === String(adminUserId)
              ? m.receiverId.toString()
              : m.senderId.toString()
          )
        ),
      ].slice(0, 8);

      const partners = await User.find({ _id: { $in: partnerIds } }).select(
        "fullName"
      );

      const inline_keyboard = partners.map((p) => [
        {
          text: `💬 ${p.fullName}`,
          callback_data: `select_user:${p._id}`,
        },
      ]);

      inline_keyboard.push([
        {
          text: "👥 Browse All Contacts",
          callback_data: "show_contacts",
        },
      ]);

      await sendTelegramReplyNotice(
        partners.length > 0
          ? "Choose who you want to message:"
          : "No recent chats yet. Tap below to pick a contact:",
        msg.message_id,
        { inline_keyboard }
      );
      return res.sendStatus(200);
    }

    // Ignore other slash commands
    if (text.startsWith("/")) {
      return res.sendStatus(200);
    }

    // 3. Resolve receiver: swipe-reply -> active selected user -> DB fallback
    const replyToMsgId = msg.reply_to_message?.message_id;
    let receiverId = getSenderIdForTelegramReply(replyToMsgId);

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
        "⚠️ No active chat selected. Send /chats to pick someone.",
        msg.message_id
      );
      return res.sendStatus(200);
    }

    const receiver = await User.findById(receiverId).select("fullName");
    if (!receiver) {
      await sendTelegramReplyNotice("⚠️ Recipient user not found.", msg.message_id);
      return res.sendStatus(200);
    }

    // Keep active target synced if they swipe-replied
    setActiveReplyTarget(receiverId);

    // Save encrypted message with replyTo explicitly null
    const newMessage = new Message({
      senderId: adminUserId,
      receiverId,
      text: encryptText(text),
      replyTo: null,
    });

    await newMessage.save();

    const savedMessage = decryptMessage(newMessage);

    // Deliver in real time if recipient is online
    const receiverSocketId = getReceiverSocketId(String(receiverId));
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", savedMessage);
    }

    // Sync to admin's own socket if web app is open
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
    return res.sendStatus(200);
  }
};
