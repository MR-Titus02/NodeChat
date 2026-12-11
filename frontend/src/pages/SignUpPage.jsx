import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import BorderAnimatedContainer from "../components/BorderAnimatedContainer";
import { HeartIcon, LockIcon, MailIcon, UserIcon, LoaderIcon, EyeIcon, EyeOffIcon, SparklesIcon } from "lucide-react";
import { Link } from "react-router";
import { motion as Motion } from "framer-motion";

function SignUpPage() {
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const { signup, isSigningUp } = useAuthStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    signup(formData);
  };

  return (
    <div className="relative z-10 w-full min-h-[100dvh] flex items-center justify-center p-4 sm:p-6">
      <Motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="w-full max-w-5xl"
      >
        <BorderAnimatedContainer className="rounded-2xl border md:min-h-[640px] shadow-2xl shadow-rose-950/40 backdrop-blur-xl">
          <div className="w-full flex flex-col md:flex-row">
            {/* FORM COLUMN - LEFT SIDE */}
            <div className="w-full md:w-1/2 p-6 sm:p-10 flex items-center justify-center md:border-r border-rose-500/15">
              <div className="w-full max-w-md">
                {/* HEADING */}
                <div className="text-center mb-7">
                  <div className="relative w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-rose-500/25 via-pink-500/20 to-fuchsia-600/25 border border-rose-400/35 flex items-center justify-center shadow-lg shadow-rose-500/20">
                    <HeartIcon className="w-8 h-8 text-rose-400 fill-rose-500/40" />
                    <SparklesIcon className="w-4 h-4 text-pink-300 absolute -top-1.5 -right-1.5" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-rose-50 tracking-tight mb-1.5">
                    Create Account
                  </h2>
                  <p className="text-rose-200/60 text-sm">
                    Get started with Jallu in seconds
                  </p>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* FULL NAME */}
                  <div>
                    <label className="auth-input-label">Your Name</label>
                    <div className="relative">
                      <UserIcon className="auth-input-icon" />
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="input"
                        placeholder="Your name"
                      />
                    </div>
                  </div>

                  {/* EMAIL INPUT */}
                  <div>
                    <label className="auth-input-label">Email</label>
                    <div className="relative">
                      <MailIcon className="auth-input-icon" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="input"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  {/* PASSWORD INPUT */}
                  <div>
                    <label className="auth-input-label">Password</label>
                    <div className="relative">
                      <LockIcon className="auth-input-icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="input pr-11"
                        placeholder="At least 6 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-300/60 hover:text-rose-200 transition-colors p-1"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                      </button>
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <button className="auth-btn mt-2" type="submit" disabled={isSigningUp}>
                    {isSigningUp ? (
                      <LoaderIcon className="w-5 h-5 mx-auto animate-spin" />
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <Link to="/login" className="auth-link">
                    Already have an account?{" "}
                    <span className="text-rose-400 font-medium hover:underline">Sign In</span>
                  </Link>
                </div>

                <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-rose-200/45 md:hidden">
                  <span>Made for you, Jal</span>
                  <HeartIcon className="w-3.5 h-3.5 text-rose-400 fill-rose-500/70" />
                </p>
              </div>
            </div>

            {/* ILLUSTRATION - RIGHT SIDE */}
            <div className="hidden md:w-1/2 md:flex items-center justify-center p-10 bg-gradient-to-br from-rose-500/10 via-transparent to-fuchsia-600/10">
              <div className="max-w-sm text-center">
                <div className="relative rounded-3xl overflow-hidden border border-rose-500/20 shadow-2xl shadow-rose-950/50 bg-[#0b0711]">
                  <img
                    src="/signup.png"
                    alt="Romantic starry night with floating hearts"
                    className="w-full h-auto object-cover"
                  />
                </div>
                <div className="mt-6">
                  <h3 className="text-xl font-semibold text-rose-50">
                    Fast, Private Messaging
                  </h3>
                  <p className="text-rose-200/65 text-sm mt-1.5">
                    Real-time chat with image sharing, message replies, and live presence.
                  </p>
                  <div className="mt-4 flex justify-center gap-2.5 flex-wrap">
                    <span className="auth-badge">Instant</span>
                    <span className="auth-badge">Private</span>
                    <span className="auth-badge inline-flex items-center gap-1">
                      Made for you, Jal
                      <HeartIcon className="w-3 h-3 text-rose-400 fill-rose-500" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BorderAnimatedContainer>
      </Motion.div>
    </div>
  );
}

export default SignUpPage;