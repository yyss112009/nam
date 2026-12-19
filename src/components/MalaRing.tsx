import { motion } from 'framer-motion';

interface MalaRingProps {
  currentInMala: number;
  malaSize: number;
  sessionCount: number;
  completedMalas: number;
  mantraName: string;
  mantraNativeName: string;
  tapHint: string;
  beadLabel: string;
  haloKey: number;
  onTap: () => void;
}

export function MalaRing({
  currentInMala,
  malaSize,
  sessionCount,
  completedMalas,
  mantraName,
  mantraNativeName,
  tapHint,
  beadLabel,
  haloKey,
  onTap,
}: MalaRingProps) {
  const safeSize = Math.max(1, malaSize);
  const progress = Math.min(1, currentInMala / safeSize);
  const radius = 148;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  // Leading golden indicator dot at the tip of the active arc
  const tipAngle = progress * 2 * Math.PI - Math.PI / 2;
  const tipX = 170 + radius * Math.cos(tipAngle);
  const tipY = 170 + radius * Math.sin(tipAngle);

  // Crisp evenly spaced bead markers around the outer perimeter
  const beadCount = Math.min(54, safeSize);
  const filledBeads = Math.round(progress * beadCount);
  const beads = Array.from({ length: beadCount }, (_, i) => {
    const angle = (i / beadCount) * 2 * Math.PI - Math.PI / 2;
    const cx = 170 + (radius + 17) * Math.cos(angle);
    const cy = 170 + (radius + 17) * Math.sin(angle);
    return { i, cx, cy, filled: i < filledBeads };
  });

  return (
    <div className="relative flex items-center justify-center w-full max-w-[360px] sm:max-w-[404px] aspect-square mx-auto">
      {/* Subtle ambient glow directly behind ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--aura-primary) 0%, var(--aura-secondary) 45%, transparent 72%)',
          filter: 'blur(22px)',
        }}
      />

      {/* Calm completion halo */}
      {haloKey > 0 && (
        <div
          key={haloKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full border-2 animate-gentle-halo"
          style={{
            borderColor: 'var(--accent-gold)',
            boxShadow: '0 0 56px rgba(230, 189, 98, 0.4)',
          }}
        />
      )}

      {/* SVG Mala Ring */}
      <svg
        viewBox="0 0 340 340"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="malaArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-saffron)" />
            <stop offset="100%" stopColor="var(--accent-gold)" />
          </linearGradient>
        </defs>

        {/* Fine outer decorative halo circle */}
        <circle
          cx="170"
          cy="170"
          r={radius + 17}
          fill="none"
          stroke="var(--border-hairline)"
          strokeWidth="0.8"
          strokeDasharray="2 5"
        />

        {/* Outer beads */}
        {beads.map((b) => (
          <circle
            key={b.i}
            cx={b.cx}
            cy={b.cy}
            r={b.i === 0 ? 4.2 : b.filled ? 2.6 : 1.9}
            fill={b.i === 0 ? 'var(--accent-gold)' : b.filled ? 'var(--accent-gold)' : 'var(--border-hairline)'}
            opacity={b.i === 0 ? 1 : b.filled ? 0.95 : 0.72}
          />
        ))}

        {/* Track circle */}
        <circle
          cx="170"
          cy="170"
          r={radius}
          fill="none"
          stroke="var(--border-hairline)"
          strokeWidth="7"
        />

        {/* Inner gold hairline ring */}
        <circle
          cx="170"
          cy="170"
          r={radius - 11}
          fill="none"
          stroke="var(--border-gold)"
          strokeWidth="0.8"
        />

        {/* Gradient progress arc */}
        <circle
          cx="170"
          cy="170"
          r={radius}
          fill="none"
          stroke="url(#malaArcGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 170 170)"
          style={{
            transition: 'stroke-dashoffset 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        {/* Glowing tip bead when progress > 0 */}
        {progress > 0 && (
          <circle
            cx={tipX}
            cy={tipY}
            r="6.5"
            fill="var(--accent-gold)"
            stroke="var(--surface-solid)"
            strokeWidth="2.5"
          />
        )}
      </svg>

      {/* Primary Interactive Tap Target */}
      <motion.button
        type="button"
        onClick={onTap}
        whileTap={{ scale: 0.962 }}
        whileHover={{ scale: 1.012 }}
        transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
        aria-label={`${tapHint} - ${mantraName}, ${beadLabel}`}
        className="relative z-10 flex flex-col items-center justify-center rounded-full w-[71%] h-[71%] border border-gold-soft cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 touch-manipulation"
        style={{
          background:
            'radial-gradient(circle at 50% 26%, var(--surface-solid) 0%, var(--surface-glass) 78%)',
          boxShadow: 'var(--card-shadow)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
        }}
      >
        {mantraNativeName && (
          <span className="font-display text-2xl sm:text-3xl font-semibold text-gold leading-none mb-1.5">
            {mantraNativeName}
          </span>
        )}
        <span className="text-xs font-medium tracking-wide text-secondary mb-3 max-w-[80%] truncate">
          {mantraName}
        </span>

        <span className="font-display text-6xl sm:text-[4.75rem] font-bold text-primary tabular-nums leading-none">
          {sessionCount}
        </span>

        <div className="mt-3.5 flex items-center gap-2 text-xs sm:text-sm font-semibold text-secondary tabular-nums">
          <span>
            {currentInMala} / {safeSize}
          </span>
          {completedMalas > 0 && (
            <>
              <span aria-hidden="true" className="text-muted">·</span>
              <span className="text-gold">× {completedMalas}</span>
            </>
          )}
        </div>

        <span className="mt-4 text-xs font-semibold text-saffron tracking-wide">
          {tapHint}
        </span>
      </motion.button>
    </div>
  );
}
