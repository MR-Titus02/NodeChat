import { useMemo, useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { ArrowLeftIcon, XIcon } from "lucide-react";
import { useCurrentTime } from "../hooks/useCurrentTime";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";


function ChatHeader() {
  const { selectedUser, setSelectedUser } = useChatStore();
  const { onlineUsers, lastSeenMap, typingUsers } = useAuthStore();

  const now = useCurrentTime();
  const userId = String(selectedUser._id);

  const isOnline = useMemo(
    () => onlineUsers.map(String).includes(userId),
    [onlineUsers, userId]
  );

  const lastSeen = useMemo(
    () => lastSeenMap?.[userId] || selectedUser.lastSeen,
    [lastSeenMap, userId, selectedUser.lastSeen]
  );

const isTyping = useMemo(() => typingUsers?.[userId] ?? false, [typingUsers, userId]);

  const statusText = useMemo(() => {
    if (isTyping) return "Typing...";
    if (isOnline) return "Online";
    if (!lastSeen) return "Offline";

    const diff = now - new Date(lastSeen).getTime();
    const mins = Math.floor(diff / 60000);

    if (mins < 1) return "Last seen just now";
    if (mins < 60) return `Last seen ${mins} min ago`;

    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Last seen ${hours} hours ago`;

    return `Last seen ${new Date(lastSeen).toLocaleDateString()}`;
  }, [isTyping, isOnline, lastSeen, now]);

    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // ESC key handler: close preview modal first, otherwise close chat
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key !== "Escape") return;
      if (isPreviewOpen) {
        setIsPreviewOpen(false);
      } else {
        setSelectedUser(null);
      }
    };
    window.addEventListener("keydown", handleEscKey);
    return () => window.removeEventListener("keydown", handleEscKey);
  }, [setSelectedUser, isPreviewOpen]);

  const profileImg = selectedUser.profilePic || "/avatar.png";

  return (
    <>
      <div className="flex justify-between items-center bg-[#180f24]/85 backdrop-blur-md border-b border-rose-500/15 px-3 sm:px-4 md:px-6 py-3 flex-shrink-0">
        <div className="flex items-center gap-2.5 md:gap-3.5 min-w-0">
          <button
            type="button"
            title="Back to chats"
            onClick={() => setSelectedUser(null)}
            className="md:hidden flex-shrink-0 p-2 -ml-1 rounded-xl text-rose-200 hover:text-white hover:bg-rose-500/15 active:scale-95 transition-all"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>

          <div className={`avatar ${isOnline ? "online" : "offline"}`}>
            <button
              type="button"
              title="View profile picture"
              className="w-10 h-10 md:w-11 md:h-11 rounded-full overflow-hidden cursor-pointer ring-1 ring-rose-500/30 hover:ring-rose-400/80 transition-all"
              onClick={() => setIsPreviewOpen(true)}
            >
              <img
                src={profileImg}
                alt={selectedUser.fullName}
                className="w-full h-full object-cover"
              />
            </button>
          </div>

          <div className="overflow-hidden min-w-0">
            <h3 className="text-rose-50 font-semibold text-sm md:text-base truncate">
              {selectedUser.fullName}
            </h3>
            <p
              className={`text-xs truncate transition-colors ${
                isTyping
                  ? "text-rose-400 font-medium animate-pulse"
                  : isOnline
                  ? "text-emerald-400"
                  : "text-slate-400"
              }`}
            >
              {statusText}
            </p>
          </div>
        </div>

        <button
          type="button"
          title="Close conversation (Esc)"
          onClick={() => setSelectedUser(null)}
          className="hidden md:flex ml-2 flex-shrink-0 bg-[#231733]/80 hover:bg-rose-500/20 text-rose-200 hover:text-white rounded-lg p-2 items-center justify-center transition-colors"
        >
          <XIcon className="w-4 h-4" />
        </button>
      </div>

      {/* ✅ Modal Preview */}
      <AnimatePresence>
        {isPreviewOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsPreviewOpen(false)}
          >
            <motion.img
              src={profileImg}
              alt={selectedUser.fullName}
              className="max-w-[90vw] max-h-[75vh] rounded-lg object-cover cursor-pointer"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()} // prevent closing modal on image click
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default ChatHeader;
