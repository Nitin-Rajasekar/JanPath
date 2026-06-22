export function AshokaChakra({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="currentColor">
      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="8" />
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 15 * Math.PI) / 180;
        const x1 = 50 + 12 * Math.cos(angle);
        const y1 = 50 + 12 * Math.sin(angle);
        const x2 = 50 + 44 * Math.cos(angle);
        const y2 = 50 + 44 * Math.sin(angle);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="1.8"
          />
        );
      })}
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function GovHeader({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex items-center gap-2 border-b border-gov-saffron/20 bg-gov-saffron-light px-4 py-1.5 sm:px-6">
        <AshokaChakra className="h-4 w-4 text-gov-navy" />
        <span className="text-[10px] font-medium text-gov-navy sm:text-[11px]">
          Government of NCT of Delhi
        </span>
        <span className="text-[10px] text-gov-navy/60 sm:text-[11px]">|</span>
        <span className="text-[10px] font-medium text-gov-navy sm:text-[11px]">
          दिल्ली सरकार
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 border-b border-gov-saffron/20 bg-gov-saffron-light px-4 py-2 sm:px-6">
      <AshokaChakra className="h-6 w-6 text-gov-navy" />
      <div>
        <p className="text-xs font-semibold text-gov-navy sm:text-sm">
          Government of NCT of Delhi
        </p>
        <p className="text-[10px] text-gov-navy/70 sm:text-xs">
          दिल्ली सरकार — Chief Minister&apos;s Office
        </p>
      </div>
    </div>
  );
}
