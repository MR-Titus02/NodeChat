import { useState, useRef } from "react";
import { LogOutIcon, VolumeOffIcon, Volume2Icon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const mouseClickSound = new Audio("/sounds/mouse-click.mp3");

function ProfileHeader() {
  const { logout, authUser, updateProfile, isCheckingAuth } = useAuthStore();
  const { isSoundEnabled, toggleSound } = useChatStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const fileInputRef = useRef(null);

  if (isCheckingAuth || !authUser) return null;

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onloadend = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
      localStorage.setItem(
        "authUser",
        JSON.stringify({ ...authUser, profilePic: base64Image })
      )
    };
  };

  const displayImg =
    selectedImg ?? (authUser?.profilePic?.trim() !== "" ? authUser.profilePic : "/avatar.png");

  return (
    <div className="p-4 border-b border-slate-800/80 bg-slate-900/40">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="avatar online">
            <button
              type="button"
              title="Change profile photo"
              className="w-12 h-12 rounded-full overflow-hidden relative group ring-2 ring-cyan-500/30 hover:ring-cyan-400/70 transition-all"
              onClick={() => fileInputRef.current.click()}
            >
              <img
                src={displayImg}
                alt="User image"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-[11px] font-medium">Edit</span>
              </div>
            </button>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
          <div className="overflow-hidden min-w-0">
            <h3 className="text-slate-100 font-semibold text-sm md:text-base truncate max-w-[140px] md:max-w-[165px]">
              {authUser?.fullName}
            </h3>
            <p className="text-emerald-400 text-xs font-medium">Online</p>
          </div>
        </div>

        <div className="flex gap-1.5 items-center flex-shrink-0">
          <button
            type="button"
            title={isSoundEnabled ? "Mute sounds" : "Enable sounds"}
            className="p-2 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800/80 transition-all"
            onClick={() => {
              mouseClickSound.currentTime = 0;
              mouseClickSound.play().catch(() => {});
              toggleSound();
            }}
          >
            {isSoundEnabled ? (
              <Volume2Icon className="w-5 h-5" />
            ) : (
              <VolumeOffIcon className="w-5 h-5" />
            )}
          </button>
          <button
            type="button"
            title="Log out"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
            onClick={logout}
          >
            <LogOutIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfileHeader;
