/** Petits éléments décoratifs (fleur, étoile, vague) — toujours aria-hidden. */

export function Bloom({ color = "#E0218A", center = "#FFC21A", petals = 8, className }: { color?: string; center?: string; petals?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {Array.from({ length: petals }, (_, i) => (
        <ellipse key={i} cx="50" cy="24" rx="13" ry="24" fill={color} stroke="#1B1A3A" strokeWidth="3" transform={`rotate(${(360 / petals) * i} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="14" fill={center} stroke="#1B1A3A" strokeWidth="3" />
    </svg>
  );
}

export function Sparkle({ color = "#FFC21A", className }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M50 4 C55 38 62 45 96 50 C62 55 55 62 50 96 C45 62 38 55 4 50 C38 45 45 38 50 4Z" fill={color} stroke="#1B1A3A" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export function Leaf({ color = "#2E9E5B", className }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M10 90 C10 40 40 10 90 10 C90 60 60 90 10 90Z" fill={color} stroke="#1B1A3A" strokeWidth="3" />
      <path d="M10 90 L70 30" stroke="#1B1A3A" strokeWidth="3" />
    </svg>
  );
}

export function Wave({ color = "#1F3BB3", className, flip }: { color?: string; className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={className} aria-hidden="true" style={flip ? { transform: "scaleY(-1)" } : undefined}>
      <path d="M0 40 C 180 0 360 80 540 40 C 720 0 900 80 1080 40 C 1260 0 1350 60 1440 40 L1440 80 L0 80 Z" fill={color} />
    </svg>
  );
}
