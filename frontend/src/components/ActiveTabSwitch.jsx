import { motion as Motion } from "framer-motion";
import { useChatStore } from "../store/useChatStore";

const TABS = [
  { id: "chats", label: "Chats" },
  { id: "contacts", label: "Contacts" },
];

function ActiveTabSwitch() {
  const { activeTab, setActiveTab } = useChatStore();

  return (
    <div className="px-3 py-2.5">
      <div className="relative flex rounded-xl bg-slate-800/80 p-1 border border-slate-700/50">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative z-10 flex-1 rounded-lg py-1.5 text-sm font-medium transition-colors ${
                isActive ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {isActive && (
                <Motion.span
                  layoutId="activeTabIndicator"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-cyan-500 to-cyan-600 shadow-sm shadow-cyan-500/30"
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ActiveTabSwitch;
