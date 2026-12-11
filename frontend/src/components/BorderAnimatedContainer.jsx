function BorderAnimatedContainer({ children, className = "" }) {
  return (
    <div
      className={`w-full h-full flex flex-col md:flex-row [background:linear-gradient(145deg,rgba(20,12,30,0.92),rgba(17,11,26,0.82)_50%,rgba(20,12,30,0.92))_padding-box,conic-gradient(from_var(--border-angle),rgba(136,19,55,0.4)_80%,rgba(244,63,94,0.9)_86%,rgba(253,164,175,0.95)_90%,rgba(236,72,153,0.9)_94%,rgba(136,19,55,0.4))_border-box] rounded-none md:rounded-2xl border-0 md:border border-transparent animate-border overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

export default BorderAnimatedContainer;
