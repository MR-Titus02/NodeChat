import express from "express";
import { handleTelegramWebhook } from "../controllers/telegram.controller.js";

const router = express.Router();

router.post("/webhook", handleTelegramWebhook);

export default router;
