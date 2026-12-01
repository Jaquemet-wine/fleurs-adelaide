/**
 * Illustration de bouquet générée à partir d'une graine et d'une palette.
 * Sert d'image de remplacement tant qu'il n'y a pas de photo, et d'aperçu
 * instantané dans le configurateur.
 */

type Props = {
  seed: string;
  palette: string[];
  foliage?: string[];
  background?: string;
  variant?: "bouquet" | "seche";
  className?: string;
  title?: string;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BGS = ["#FFE3F1", "#DFE5FF", "#FFF1C7", "#FFE6D2", "#ECE2FA", "#DCF3E5"];

function lum(hex: string): number {
  const h = hex.replace("#", "");
  if (h.length !== 6) return 0.5;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function FlowerArt({ seed, palette, foliage, background, variant = "bouquet", className, title }: Props) {
  const r = rng(hash(seed));
  const colors = palette.length ? palette : ["#E0218A", "#FFC21A", "#1F3BB3"];
  const greens = foliage && foliage.length ? foliage : ["#2E9E5B", "#7FA88B"];
  const bg = background ?? BGS[Math.floor(r() * BGS.length)];

  const cx = 200;
  const baseY = 360;
  const count = 7 + Math.floor(r() * 4);

  const flowers = Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (r() - 0.5) * 1.6;
    const dist = 70 + r() * 110;
    const x = cx + Math.cos(angle) * dist * 1.15;
    const y = 250 + Math.sin(angle) * dist * 0.9 - 30;
    const size = 22 + r() * 26;
    const petals = 5 + Math.floor(r() * 4);
    const color = colors[i % colors.length];
    const shape = Math.floor(r() * 3); // 0 marguerite, 1 rond (pompon), 2 tulipe/étoile
    return { x, y, size, petals, color, shape, rot: r() * 360 };
  });

  const leaves = Array.from({ length: 6 }, (_, i) => {
    const angle = -Math.PI / 2 + (r() - 0.5) * 2.2;
    const len = 90 + r() * 90;
    return {
      x2: cx + Math.cos(angle) * len * 1.3,
      y2: 280 + Math.sin(angle) * len,
      color: greens[i % greens.length],
    };
  });

  const wrap = variant === "seche" ? "#E8C99A" : colors[colors.length - 1] === "#FFFFFF" ? "#1F3BB3" : "#FFFFFF";

  return (
    <svg
      viewBox="0 0 400 480"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="480" fill={bg} />
      <circle cx={60 + r() * 280} cy={60 + r() * 120} r={70 + r() * 40} fill={colors[0]} opacity="0.12" />
      {/* tiges */}
      {flowers.map((f, i) => (
        <path
          key={`s${i}`}
          d={`M${f.x} ${f.y} Q ${(f.x + cx) / 2 + (r() - 0.5) * 30} ${(f.y + baseY) / 2} ${cx + (r() - 0.5) * 20} ${baseY + 40}`}
          stroke="#2E7A4A"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      {/* feuillage */}
      {leaves.map((l, i) => (
        <g key={`l${i}`}>
          <path d={`M${cx} ${baseY} Q ${(l.x2 + cx) / 2 - 20} ${(l.y2 + baseY) / 2} ${l.x2} ${l.y2}`} stroke={l.color} strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse cx={l.x2} cy={l.y2} rx="26" ry="11" fill={l.color} transform={`rotate(${(Math.atan2(l.y2 - baseY, l.x2 - cx) * 180) / Math.PI} ${l.x2} ${l.y2})`} />
        </g>
      ))}
      {/* fleurs */}
      {flowers.map((f, i) => {
        const centerColor = lum(f.color) > 0.75 ? "#FFC21A" : lum(f.color) < 0.25 ? "#FFF8EE" : "#1B1A3A";
        if (f.shape === 1) {
          return (
            <g key={`f${i}`}>
              <circle cx={f.x} cy={f.y} r={f.size * 0.9} fill={f.color} stroke="#1B1A3A" strokeWidth="2.5" />
              <circle cx={f.x - f.size * 0.25} cy={f.y - f.size * 0.25} r={f.size * 0.3} fill="#FFFFFF" opacity="0.35" />
            </g>
          );
        }
        return (
          <g key={`f${i}`} transform={`rotate(${f.rot} ${f.x} ${f.y})`}>
            {Array.from({ length: f.petals }, (_, p) => (
              <ellipse
                key={p}
                cx={f.x}
                cy={f.y - f.size * 0.55}
                rx={f.shape === 2 ? f.size * 0.28 : f.size * 0.36}
                ry={f.size * 0.6}
                fill={f.color}
                stroke="#1B1A3A"
                strokeWidth="2.5"
                transform={`rotate(${(360 / f.petals) * p} ${f.x} ${f.y})`}
              />
            ))}
            <circle cx={f.x} cy={f.y} r={f.size * 0.28} fill={centerColor} stroke="#1B1A3A" strokeWidth="2.5" />
          </g>
        );
      })}
      {/* papier d'emballage */}
      <path d={`M${cx - 85} ${baseY - 10} L${cx + 85} ${baseY - 10} L${cx + 22} 470 L${cx - 22} 470 Z`} fill={wrap} stroke="#1B1A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d={`M${cx - 30} ${baseY + 50} q 30 18 60 0`} stroke={colors[0]} strokeWidth="8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
