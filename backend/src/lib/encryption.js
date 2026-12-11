import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const PREFIX = "enc:v1:";

function getKey() {
  const secret = process.env.MESSAGE_ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("MESSAGE_ENCRYPTION_KEY or JWT_SECRET must be set");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

export function encryptText(plainText) {
  if (!plainText || typeof plainText !== "string") return plainText;
  if (plainText.startsWith(PREFIX)) return plainText;

  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptText(value) {
  if (!value || typeof value !== "string") return value;
  if (!value.startsWith(PREFIX)) return value; // Backwards-compatible with existing plaintext messages

  try {
    const payload = value.slice(PREFIX.length);
    const [ivB64, authTagB64, encryptedB64] = payload.split(":");
    if (!ivB64 || !authTagB64 || !encryptedB64) return value;

    const key = getKey();
    const iv = Buffer.from(ivB64, "base64");
    const authTag = Buffer.from(authTagB64, "base64");
    const encrypted = Buffer.from(encryptedB64, "base64");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  } catch (err) {
    console.error("Failed to decrypt message:", err.message);
    return "[Encrypted message]";
  }
}

export function decryptMessage(msgDoc) {
  if (!msgDoc) return msgDoc;
  const obj = typeof msgDoc.toObject === "function" ? msgDoc.toObject() : { ...msgDoc };

  const hasReply = Boolean(obj.replyTo && (obj.replyTo.messageId || obj.replyTo.text));

  return {
    ...obj,
    text: obj.text ? decryptText(obj.text) : obj.text,
    replyTo: hasReply
      ? {
          ...obj.replyTo,
          text: obj.replyTo.text ? decryptText(obj.replyTo.text) : obj.replyTo.text,
        }
      : null,
  };
}
