import { useEffect, useRef } from "react";
import Picker from "emoji-picker-react";

export default function EmojiPickerPopover({ onSelect, onClose }) {
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose?.();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={pickerRef}
      className="midnight-rose-emoji absolute bottom-full mb-2 right-0 z-50 rounded-2xl overflow-hidden shadow-2xl shadow-rose-950/60 border border-rose-500/25"
    >
      <Picker
        onEmojiClick={(emojiData) => onSelect(emojiData.emoji)}
        theme="dark"
        autoFocusSearch={false}
        skinTonesDisabled
        searchPlaceHolder="Search emoji..."
        height={380}
        width={320}
      />
    </div>
  );
}
