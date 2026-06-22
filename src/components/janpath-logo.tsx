export function JanPathLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background circle */}
      <circle cx="52" cy="60" r="48" fill="#1e3a5f" />

      {/* Ashoka Chakra - simplified */}
      <circle cx="52" cy="60" r="30" stroke="#e8781e" strokeWidth="2.5" fill="none" />
      <circle cx="52" cy="60" r="6" fill="#e8781e" />
      <circle cx="52" cy="60" r="10" stroke="#e8781e" strokeWidth="1" fill="none" />
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 15 * Math.PI) / 180;
        const x1 = 52 + 11 * Math.cos(angle);
        const y1 = 60 + 11 * Math.sin(angle);
        const x2 = 52 + 28 * Math.cos(angle);
        const y2 = 60 + 28 * Math.sin(angle);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#e8781e"
            strokeWidth="1.2"
            opacity="0.7"
          />
        );
      })}

      {/* Forward arrow - representing path/progress */}
      <path
        d="M 85 60 L 108 60 M 100 50 L 112 60 L 100 70"
        stroke="#e8781e"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
