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
    <div className="relative w-full h-[100dvh] max-w-6xl mx-auto px-2 sm:px-4 md:px-6 py-2 sm:py-4">
      <BorderAnimationContainer className="flex h-full gap-0 md:gap-3 shadow-2xl shadow-black/40">
        {/* ---------- Sidebar ---------- */}
        <div
          className={`bg-slate-900/75 backdrop-blur-md border border-slate-800/80 w-full md:w-80 lg:w-88 flex flex-col h-full rounded-2xl overflow-hidden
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
              bg-slate-950/95 md:bg-slate-900/65
              md:backdrop-blur-md
              md:border md:border-slate-800/80
              md:rounded-2xl
              overflow-hidden
            "
          >
            <ChatContainer key={selectedUser._id} />
          </div>
        ) : (
          <div className="hidden md:flex flex-1 bg-slate-900/65 backdrop-blur-md border border-slate-800/80 rounded-2xl overflow-hidden">
            <NoConversationPlaceholder />
          </div>
        )}
      </BorderAnimationContainer>
    </div>
  );
}

export default ChatPage;
