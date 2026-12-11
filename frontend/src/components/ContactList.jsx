import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton";

function ContactList() {
  const { getAllContacts, allContacts, setSelectedUser, selectedUser, isUsersLoading } = useChatStore();
  const { onlineUsers } = useAuthStore();

  useEffect(() => {
    getAllContacts();
  }, [getAllContacts]);

  if (isUsersLoading) return <UsersLoadingSkeleton />;

  return (
    <div className="space-y-1.5">
      {allContacts.map((contact) => {
        const isOnline = onlineUsers.map(String).includes(String(contact._id));
        const isSelected = String(selectedUser?._id) === String(contact._id);

        return (
          <button
            type="button"
            key={contact._id}
            className={`w-full text-left p-3 rounded-xl cursor-pointer transition-all duration-150 flex items-center gap-3 border ${
              isSelected
                ? "bg-cyan-500/20 border-cyan-500/40 shadow-sm shadow-cyan-500/10"
                : "bg-slate-800/40 border-transparent hover:bg-slate-800/80 hover:border-slate-700/60"
            }`}
            onClick={() => setSelectedUser(contact)}
          >
            <div className={`avatar ${isOnline ? "online" : "offline"}`}>
              <div className="w-11 h-11 rounded-full overflow-hidden ring-1 ring-slate-700/70">
                <img
                  src={contact.profilePic?.trim() !== "" ? contact.profilePic : "/avatar.png"}
                  alt={contact.fullName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className={`font-medium text-sm truncate ${isSelected ? "text-white" : "text-slate-200"}`}>
                {contact.fullName}
              </h4>
              <p className={`text-xs ${isOnline ? "text-emerald-400" : "text-slate-500"}`}>
                {isOnline ? "Online" : "Offline"}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default ContactList;
