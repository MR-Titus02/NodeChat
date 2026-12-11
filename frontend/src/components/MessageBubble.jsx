import { motion as Motion } from "framer-motion";
import { ReplyIcon } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { IoCheckmarkDone } from "react-icons/io5";
import { useImageViewerStore } from "../store/useImageViewerStore";

const formatTime = (date) => {
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const isEmojiOnlyMessage = (text = "") => {
  const trimmed = text.trim();
  if (!trimmed) return false;

  const emojiRegex =
    /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic})+$/u;

  const emojis = trimmed.match(
    /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu
  );

  return emojiRegex.test(trimmed) && emojis && emojis.length <= 3;
};

function MessageBubble({ msg }) {
  const { authUser } = useAuthStore();
  const { setReplyToMessage } = useChatStore();
  const { openImage } = useImageViewerStore();

  const isMine = String(msg.senderId) === String(authUser._id);
  const isEmojiOnly = isEmojiOnlyMessage(msg.text);
  const isSingleEmoji = isEmojiOnly && msg.text?.trim().length <= 2;

  const imageSrc = msg.image; // ✅ CORRECT FIELD

  return (
    <div className={`chat group ${isMine ? "chat-end" : "chat-start"}`}>
      <div
        className={`col-span-2 flex items-center gap-1.5 w-full ${
          isMine ? "justify-end flex-row-reverse" : "justify-start flex-row"
        }`}
      >
        <Motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(e, info) => {
            const swipeDistance = info.offset.x;
            if (!isMine && swipeDistance > 80) setReplyToMessage(msg);
            if (isMine && swipeDistance < -80) setReplyToMessage(msg);
          }}
          className={`
            chat-bubble
            w-fit max-w-[85%] sm:max-w-[72%]
            px-3.5 py-2
            flex flex-col
            shadow-sm
            ${
              isMine
                ? "bg-gradient-to-br from-rose-500 via-pink-500 to-fuchsia-600 text-white shadow-rose-950/40"
                : "bg-[#1c1329]/95 border border-rose-500/20 text-rose-50"
            }
          `}
        >
          {/* REPLY PREVIEW */}
          {msg.replyTo && (
            <div className="mb-1.5 px-2.5 py-1.5 rounded-lg bg-black/25 border-l-2 border-rose-300 text-xs text-rose-100/90">
              <span className="block font-semibold text-rose-200 text-[11px]">
                Replying to
              </span>
              <span className="truncate block opacity-85">
                {msg.replyTo.text || "📷 Image"}
              </span>
            </div>
          )}

          {/* IMAGE */}
          {imageSrc && (
            <img
              src={imageSrc}
              alt=""
              loading="lazy"
              onClick={() => openImage(imageSrc)}
              className="block cursor-pointer rounded-lg max-w-[220px] max-h-[300px] object-cover mb-1.5 hover:opacity-90 transition-opacity"
            />
          )}

          {/* TEXT */}
          {msg.text && msg.text.trim() !== "" && (
            <p
              className={
                isSingleEmoji
                  ? "text-6xl leading-none text-center"
                  : "text-sm leading-relaxed break-words"
              }
            >
              {msg.text}
            </p>
          )}

          {/* META ROW */}
          <div className="mt-1 flex justify-end items-center gap-1 text-[10px] text-white/75">
            <span>{formatTime(msg.createdAt)}</span>

            {isMine && (
              <span
                className={`ml-1 text-base flex items-center justify-center rounded-full transition-all duration-200 ${
                  msg.seenAt
                    ? "bg-teal-400/25 ring-1 ring-teal-300/50"
                    : "bg-white/10"
                }`}
              >
                <IoCheckmarkDone
                  className={`${
                    msg.seenAt ? "text-teal-200" : "text-gray-200/80"
                  } !text-opacity-100`}
                />
              </span>
            )}
          </div>
        </Motion.div>

        <button
          type="button"
          title="Reply"
          onClick={() => setReplyToMessage(msg)}
          className="hidden sm:flex opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded-full text-slate-400 hover:text-cyan-300 hover:bg-slate-800/80 transition-all flex-shrink-0"
        >
          <ReplyIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default MessageBubble;
