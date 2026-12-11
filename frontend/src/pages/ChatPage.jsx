import React from "react";
import { useChatStore } from "../store/useChatStore";
import BorderAnimationContainer from "../components/BorderAnimatedContainer";
import ActiveTabSwitch from "../components/ActiveTabSwitch";
import ChatList from "../components/ChatList";
import ContactsList from "../components/ContactList";
import ChatContainer from "../components/ChatContainer";
import NoConversationPlaceholder from "../components/NoConversationPlaceHolder";
import ProfileHeader from "../components/ProfileHeader";

function ChatPage() {
  const { activeTab, selectedUser } = useChatStore();

  return (
    <div className="relative z-10 w-full h-[100dvh] max-w-6xl mx-auto p-0 md:px-6 md:py-4">
      <BorderAnimationContainer className="flex h-full gap-0 md:gap-3 shadow-2xl shadow-rose-950/40">
        {/* ---------- Sidebar ---------- */}
        <div
          className={`bg-[#140d1e]/85 backdrop-blur-md md:border md:border-rose-500/15 w-full md:w-80 lg:w-88 flex flex-col h-full rounded-none md:rounded-2xl overflow-hidden
            ${selectedUser ? "hidden md:flex" : "flex"}`}
        >
          <ProfileHeader />
          <ActiveTabSwitch />
          <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pb-3 pt-1">
            {activeTab === "chats" ? <ChatList /> : <ContactsList />}
          </div>
        </div>

        {/* ---------- Chat Container ---------- */}
        {selectedUser ? (
          <div
            className="
              fixed inset-0 z-50
              md:static md:flex-1
              flex flex-col
              bg-[#0b0711] md:bg-[#120b1c]/80
              md:backdrop-blur-md
              md:border md:border-rose-500/15
              md:rounded-2xl
              overflow-hidden
            "
          >
            <ChatContainer key={selectedUser._id} />
          </div>
        ) : (
          <div className="hidden md:flex flex-1 bg-[#120b1c]/80 backdrop-blur-md border border-rose-500/15 rounded-2xl overflow-hidden">
            <NoConversationPlaceholder />
          </div>
        )}
      </BorderAnimationContainer>
    </div>
  );
}

export default ChatPage;
