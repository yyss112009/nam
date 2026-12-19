interface AmbientBackdropProps {
  blurLevel: number; // 0 to 100 controls ambient glow intensity & softness
}

const PETAL_ANGLES = Array.from({ length: 12 }, (_, i) => i * 30);
const OUTER_DOT_ANGLES = Array.from({ length: 24 }, (_, i) => i * 15);

export function AmbientBackdrop({ blurLevel }: AmbientBackdropProps) {
  // Smoothly scale ambient warmth from subtle (0.45) to lush (1.0)
  const glowOpacity = 0.45 + (blurLevel / 100) * 0.55;

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Base solid canvas */}
      <div className="absolute inset-0" style={{ backgroundColor: 'var(--canvas-bg)' }} />

      {/* Layered atmospheric luminous orbs */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: glowOpacity }}
      >
        <div
          className="absolute -top-40 left-1/2 -translate-x-1/2 w-[920px] h-[680px] rounded-full animate-aura-breathe"
          style={{
            background:
              'radial-gradient(circle, var(--aura-primary) 0%, transparent 66%)',
            filter: 'blur(44px)',
          }}
        />
        <div
          className="absolute top-[28%] -left-48 w-[640px] h-[640px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, var(--aura-tertiary) 0%, transparent 68%)',
            filter: 'blur(52px)',
          }}
        />
        <div
          className="absolute -bottom-44 -right-32 w-[680px] h-[680px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, var(--aura-secondary) 0%, transparent 68%)',
            filter: 'blur(48px)',
          }}
        />
      </div>

      {/* Ultra-delicate fine-line geometric mandala aura */}
      <div className="absolute inset-0 flex items-center justify-center opacity-70">
        <svg
          viewBox="0 0 800 800"
          className="w-[min(115vw,920px)] h-[min(115vw,920px)] animate-mandala-slow"
          fill="none"
        >
          <circle cx="400" cy="400" r="340" stroke="var(--mandala-stroke)" strokeWidth="0.7" />
          <circle
            cx="400"
            cy="400"
            r="300"
            stroke="var(--mandala-stroke)"
            strokeWidth="0.6"
            strokeDasharray="3 8"
          />
          <circle cx="400" cy="400" r="245" stroke="var(--mandala-stroke)" strokeWidth="0.7" />
          <circle cx="400" cy="400" r="175" stroke="var(--mandala-stroke)" strokeWidth="0.6" />

          {PETAL_ANGLES.map((angle) => (
            <path
              key={angle}
              d="M400 155 C442 225, 442 285, 400 345 C358 285, 358 225, 400 155 Z"
              stroke="var(--mandala-stroke)"
              strokeWidth="0.65"
              transform={`rotate(${angle} 400 400)`}
            />
          ))}

          {OUTER_DOT_ANGLES.map((angle) => {
            const rad = (angle * Math.PI) / 180;
            const cx = 400 + 340 * Math.cos(rad);
            const cy = 400 + 340 * Math.sin(rad);
            return (
              <circle
                key={angle}
                cx={cx}
                cy={cy}
                r="2.2"
                fill="var(--mandala-stroke)"
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
