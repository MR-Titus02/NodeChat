import { useChatStore } from '../store/useChatStore';
import UsersLoadingSkeleton from './UsersLoadingSkeleton';
import NoChatsFound from './NoChatsFound';
import { useAuthStore } from '../store/useAuthStore';
import { useEffect } from 'react';

function ChatList() {
  const { getMyChatPartners, chats, isUsersLoading, setSelectedUser, selectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();

  useEffect(() => {
    getMyChatPartners();
  }, [getMyChatPartners]);

  if (isUsersLoading) return <UsersLoadingSkeleton />;
  if (chats.length === 0) return <NoChatsFound />;

  return (
    <div className="space-y-1.5">
      {chats.map((chat) => {
        const isOnline = onlineUsers.map(String).includes(String(chat._id));
        const isSelected = String(selectedUser?._id) === String(chat._id);

        // Last message preview (if available)
        const lastMessage = chat.lastMessage || null;
        const lastMsgText = lastMessage?.text || (lastMessage?.image ? "📷 Image" : "");
        const lastMsgTime = lastMessage?.createdAt
          ? new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "";

        return (
          <button
            type="button"
            key={chat._id}
            className={`w-full text-left p-3 rounded-xl cursor-pointer transition-all duration-150 flex items-center justify-between border ${
              isSelected
                ? "bg-cyan-500/20 border-cyan-500/40 shadow-sm shadow-cyan-500/10"
                : "bg-slate-800/40 border-transparent hover:bg-slate-800/80 hover:border-slate-700/60"
            }`}
            onClick={() => setSelectedUser(chat)}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={`avatar ${isOnline ? "online" : "offline"}`}>
                <div className="w-11 h-11 rounded-full overflow-hidden ring-1 ring-slate-700/70">
                  <img
                    src={chat.profilePic || "/avatar.png"}
                    alt={chat.fullName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className={`font-medium text-sm truncate ${isSelected ? "text-white" : "text-slate-200"}`}>
                  {chat.fullName}
                </h4>
                <p className="text-slate-400 text-xs truncate">
                  {lastMsgText || "No messages yet"}
                </p>
              </div>
            </div>

            {lastMsgTime && (
              <span className="text-slate-500 text-[11px] ml-2 flex-shrink-0">
                {lastMsgTime}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default ChatList;
