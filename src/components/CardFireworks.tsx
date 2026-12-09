interface Props {
  active: boolean;
}

const BURSTS = [
  { left: '14%', top: '20%', color: '#f59e0b', delay: '0s' },
  { left: '84%', top: '18%', color: '#ec4899', delay: '0.12s' },
  { left: '50%', top: '14%', color: '#10b981', delay: '0.24s' },
  { left: '22%', top: '76%', color: '#3b82f6', delay: '0.18s' },
  { left: '78%', top: '74%', color: '#8b5cf6', delay: '0.3s' },
];

const SPARKLES = [
  { left: '10%', top: '42%', symbol: '✨', delay: '0.05s' },
  { left: '90%', top: '44%', symbol: '⭐', delay: '0.15s' },
  { left: '34%', top: '12%', symbol: '🎉', delay: '0.22s' },
  { left: '66%', top: '12%', symbol: '🌟', delay: '0.08s' },
  { left: '30%', top: '86%', symbol: '✨', delay: '0.28s' },
  { left: '70%', top: '86%', symbol: '🎉', delay: '0.18s' },
];

export function CardFireworks({ active }: Props) {
  if (!active) return null;

  return (
    <div className="card-fireworks" aria-hidden="true">
      {BURSTS.map((b, idx) => (
        <span
          key={`burst-${idx}`}
          className="fw-burst"
          style={
            {
              left: b.left,
              top: b.top,
              '--fw-color': b.color,
              '--fw-delay': b.delay,
            } as React.CSSProperties
          }
        />
      ))}
      {SPARKLES.map((s, idx) => (
        <span
          key={`spark-${idx}`}
          className="fw-sparkle"
          style={
            {
              left: s.left,
              top: s.top,
              '--fw-delay': s.delay,
            } as React.CSSProperties
          }
        >
          {s.symbol}
        </span>
      ))}
    </div>
  );
}
