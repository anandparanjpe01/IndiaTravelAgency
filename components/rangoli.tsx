/**
 * Decorative rangoli-inspired mandala, drawn as inline SVG.
 *
 * Built like a real rangoli: one small shape, repeated around the centre.
 * Each ring takes a shape drawn pointing straight up and rotates copies of
 * it evenly around the circle.
 */

const COLORS = {
  magenta: "#ec4899",
  saffron: "#f97316",
  marigold: "#facc15",
  turquoise: "#2dd4bf",
  white: "#ffffff",
};

/** Angles (in degrees) for `count` copies spaced evenly, starting at `offset`. */
function around(count: number, offset = 0) {
  return Array.from({ length: count }, (_, i) => offset + (360 / count) * i);
}

// Shapes drawn pointing up (negative y), centred on x = 0.
const OUTER_PETAL = "M0,-72 C13,-79 13,-91 0,-97 C-13,-91 -13,-79 0,-72Z";
const LOTUS_PETAL = "M0,-27 C21,-37 17,-55 0,-63 C-17,-55 -21,-37 0,-27Z";
const LOTUS_INNER = "M0,-32 C11,-39 9,-50 0,-55 C-9,-50 -11,-39 0,-32Z";
const LEAF = "M0,-33 C6,-39 6,-46 0,-52 C-6,-46 -6,-39 0,-33Z";

type RangoliProps = {
  className?: string;
};

export function Rangoli({ className }: RangoliProps) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Outer scalloped ring */}
      <circle r="98" fill="none" stroke={COLORS.white} strokeOpacity="0.35" strokeWidth="0.6" strokeDasharray="2 3" />
      {around(16).map((a) => (
        <path key={`outer-${a}`} d={OUTER_PETAL} transform={`rotate(${a})`} fill={COLORS.magenta} />
      ))}
      {around(16, 11.25).map((a) => (
        <circle key={`tip-${a}`} cx="0" cy="-90" r="2.2" transform={`rotate(${a})`} fill={COLORS.marigold} />
      ))}

      {/* Ring of kolam dots */}
      <circle r="67" fill="none" stroke={COLORS.white} strokeOpacity="0.4" strokeWidth="0.5" />
      {around(32).map((a) => (
        <circle key={`dot-${a}`} cx="0" cy="-63.5" r="1.6" transform={`rotate(${a})`} fill={COLORS.marigold} />
      ))}

      {/* Lotus: eight petals, each with an inner petal, and leaves between them */}
      {around(8).map((a) => (
        <g key={`lotus-${a}`} transform={`rotate(${a})`}>
          <path d={LOTUS_PETAL} fill={COLORS.saffron} />
          <path d={LOTUS_INNER} fill={COLORS.marigold} />
        </g>
      ))}
      {around(8, 22.5).map((a) => (
        <path key={`leaf-${a}`} d={LEAF} transform={`rotate(${a})`} fill={COLORS.turquoise} />
      ))}

      {/* Centre: an eight-pointed star inside a ring */}
      <circle r="25" fill="none" stroke={COLORS.marigold} strokeWidth="1.2" />
      <rect x="-14" y="-14" width="28" height="28" fill={COLORS.magenta} />
      <rect x="-14" y="-14" width="28" height="28" transform="rotate(45)" fill={COLORS.magenta} />
      <circle r="10" fill={COLORS.turquoise} />
      <circle r="5" fill={COLORS.marigold} />
      {around(8, 22.5).map((a) => (
        <circle key={`star-${a}`} cx="0" cy="-20" r="1.4" transform={`rotate(${a})`} fill={COLORS.white} />
      ))}
    </svg>
  );
}
