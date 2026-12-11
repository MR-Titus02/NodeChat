import { useRef, useState, useEffect, useCallback } from "react";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import toast from "react-hot-toast";
import { ImageIcon, SendIcon, XIcon, SmileIcon } from "lucide-react";
import EmojiPicker from "./EmojiPicker";

function MessageInput() {
  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const {
    sendMessage,
    isSoundEnabled,
    replyToMessage,
    clearReplyToMessage,
    selectedUser,
  } = useChatStore();

  const { emitTyping } = useAuthStore();

  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ------------------ FOCUS INPUT WHEN REPLYING ------------------
  useEffect(() => {
    if (replyToMessage && inputRef.current) {
      inputRef.current.focus({ preventScroll: true });
    }
  }, [replyToMessage]);

  // ------------------ TYPING INDICATOR ------------------
  const handleTyping = useCallback(
    (value) => {
      setText(value);
      if (!selectedUser) return;

      // Emit typing
      emitTyping(selectedUser._id, true);

      // Clear previous timeout
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      // Stop typing after 1.5s of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        emitTyping(selectedUser._id, false);
      }, 1500);
    },
    [selectedUser, emitTyping]
  );

  // ------------------ SEND MESSAGE ------------------
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;

    if (isSoundEnabled) playRandomKeyStrokeSound();

    sendMessage({
      text: text.trim(),
      image: imagePreview,
      replyTo: replyToMessage
        ? {
            messageId: replyToMessage._id,
            text: replyToMessage.text,
            senderId: replyToMessage.senderId,
          }
        : null,
    });

    setText("");
    setImagePreview(null);
    setShowEmojiPicker(false);
    clearReplyToMessage();
    if (fileInputRef.current) fileInputRef.current.value = "";

    // Stop typing immediately after sending
    if (selectedUser) emitTyping(selectedUser._id, false);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  // ------------------ EMOJI PICKER ------------------
  const handleEmojiSelect = (emoji) => {
    const input = inputRef.current;
    if (!input) return;

    const start = input.selectionStart;
    const end = input.selectionEnd;

    const updatedText = text.slice(0, start) + emoji + text.slice(end);
    setText(updatedText);

    requestAnimationFrame(() => {
      input.focus();
      input.selectionStart = input.selectionEnd = start + emoji.length;
    });
  };

  // ------------------ IMAGE HANDLING ------------------
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="relative border-t border-rose-500/15 bg-[#160e22]/95 backdrop-blur-md px-3 py-2.5 flex-shrink-0">
      {/* EMOJI PICKER */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-0 right-0 mb-2 flex justify-center z-50">
          <EmojiPicker
            onSelect={handleEmojiSelect}
            onClose={() => setShowEmojiPicker(false)}
          />
        </div>
      )}

      {/* IMAGE PREVIEW */}
      {imagePreview && (
        <div className="max-w-3xl mx-auto mb-2.5">
          <div className="relative w-fit">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-20 h-20 object-cover rounded-xl border border-rose-500/30 shadow-md"
            />
            <button
              type="button"
              title="Remove image"
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#1c1329] hover:bg-rose-500 border border-rose-500/30 flex items-center justify-center transition-colors"
            >
              <XIcon className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* INPUT ROW */}
      <form
        onSubmit={handleSendMessage}
        className="max-w-3xl mx-auto flex items-center gap-2"
      >
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => {
            handleTyping(e.target.value);
            if (isSoundEnabled) playRandomKeyStrokeSound();
          }}
          placeholder="Type a message..."
          className="flex-1 bg-[#211530]/80 border border-rose-500/20 focus:border-rose-400/60 focus:ring-2 focus:ring-rose-500/20 rounded-xl px-4 py-2.5 text-[15px] text-rose-50 placeholder-rose-200/40 focus:outline-none transition-all"
        />

        {/* EMOJI BUTTON */}
        <button
          type="button"
          title="Emoji"
          onClick={() => setShowEmojiPicker((v) => !v)}
          className={`hidden md:flex flex-shrink-0 rounded-xl p-2.5 transition-colors ${
            showEmojiPicker
              ? "bg-rose-500/25 text-rose-300"
              : "bg-[#211530]/80 text-rose-200/70 hover:bg-rose-500/20 hover:text-white"
          }`}
        >
          <SmileIcon className="w-5 h-5" />
        </button>

        {/* IMAGE PICKER */}
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleImageChange}
          className="hidden"
        />
        <button
          type="button"
          title="Attach image"
          onClick={() => fileInputRef.current?.click()}
          className="flex-shrink-0 rounded-xl p-2.5 bg-[#211530]/80 text-rose-200/70 hover:bg-rose-500/20 hover:text-white transition-colors"
        >
          <ImageIcon className="w-5 h-5" />
        </button>

        {/* SEND BUTTON */}
        <button
          type="submit"
          title="Send message"
          disabled={!text.trim() && !imagePreview}
          className="flex-shrink-0 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-600 hover:from-rose-400 hover:via-pink-400 hover:to-fuchsia-500 active:scale-95 px-4 py-2.5 text-white shadow-sm shadow-rose-500/30 disabled:opacity-40 disabled:active:scale-100 transition-all"
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}

export default MessageInput;
