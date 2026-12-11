import { HeartIcon } from "lucide-react";

const NoConversationPlaceholder = () => {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full text-center p-8">
      <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-rose-500/20 to-pink-600/20 border border-rose-400/30 rounded-3xl flex items-center justify-center mb-6 shadow-lg shadow-rose-500/15">
        <HeartIcon className="w-10 h-10 md:w-12 md:h-12 text-rose-400 fill-rose-500/30" />
      </div>
      <h3 className="text-xl md:text-2xl font-semibold text-rose-50 tracking-tight mb-2">
        Select a conversation
      </h3>
      <p className="text-rose-200/60 max-w-xs md:max-w-sm text-sm leading-relaxed">
        Choose a contact from the sidebar to start messaging.
      </p>
      <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-rose-200/45">
        <span>Made for you, Jal</span>
        <HeartIcon className="w-3.5 h-3.5 text-rose-400 fill-rose-500/70" />
      </p>
    </div>
  );
};

export default NoConversationPlaceholder;
