// A faint wedding backdrop behind the book: marigold strands hanging in the top corners, a
// quarter rangoli in each bottom corner and a few loose petals. Purely decorative.

const MARIGOLD = ["#f4a43b", "#f7c948", "#f08a3c"];
const ROSE = "#e88aa0";
const LEAF = "#a9cf98";
const n = (v: number) => v.toFixed(1);

/** Strands of marigolds, longest at the edge of the page. Drawn for the left corner. */
function Strands() {
  const lens = [330, 262, 200, 144, 96];
  const xs = lens.map((_, i) => 16 + i * 32);
  return (
    <svg viewBox="0 0 170 380" aria-hidden="true">
      {xs.slice(0, -1).map((x, i) => (
        <path key={i} className="bd-line" d={`M${x} 2 Q ${x + 16} 20 ${x + 32} 2`} />
      ))}
      {lens.map((L, i) => {
        const x = xs[i];
        const beads = [];
        for (let y = 16, k = 0; y < L - 10; y += 17, k++) beads.push(<circle key={k} className="bd-shape" cx={x} cy={y} r={6.4} fill={MARIGOLD[(k + i) % 3]} />);
        return (
          <g key={i} className="bd-sway" style={{ animationDelay: `${-i * 1.3}s` }}>
            <path className="bd-line" d={`M${x} -4 V ${L}`} />
            {beads}
            <path className="bd-shape" fill={i % 2 ? ROSE : LEAF} d={`M${x} ${L - 4} C ${x + 9} ${L + 6} ${x + 7} ${L + 18} ${x} ${L + 24} C ${x - 7} ${L + 18} ${x - 9} ${L + 6} ${x} ${L - 4} Z`} />
            <path className="bd-line" d={`M${x - 4} ${L + 24} V ${L + 36} M${x} ${L + 24} V ${L + 40} M${x + 4} ${L + 24} V ${L + 36}`} />
          </g>
        );
      })}
    </svg>
  );
}

/** A quarter of a rangoli, centred on the bottom-left corner. */
function Rangoli() {
  const C = 200; // the corner is (0, C)
  const at = (r: number, deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${n(Math.cos(a) * r)} ${n(C - Math.sin(a) * r)}`;
  };
  const petal = (deg: number, r0: number, r1: number, half: number) => {
    const rm = r0 + (r1 - r0) * 0.5;
    return `M${at(r0, deg)} Q ${at(rm, deg - half)} ${at(r1, deg)} Q ${at(rm, deg + half)} ${at(r0, deg)} Z`;
  };
  const arc = (r: number) => `M${at(r, 0)} A ${r} ${r} 0 0 0 ${at(r, 90)}`;
  const ring = (count: number, r0: number, r1: number, half: number, fill: (k: number) => string) =>
    Array.from({ length: count }, (_, k) => <path key={`${r0}-${k}`} className="bd-shape" fill={fill(k)} d={petal(((k + 0.5) * 90) / count, r0, r1, half)} />);
  const dots = (count: number, r: number, size: number, fill: string) =>
    Array.from({ length: count }, (_, k) => {
      const [x, y] = at(r, ((k + 0.5) * 90) / count).split(" ");
      return <circle key={`${r}-${k}`} className="bd-shape" cx={x} cy={y} r={size} fill={fill} />;
    });
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      {ring(7, 104, 158, 8.5, (k) => (k % 2 ? ROSE : MARIGOLD[1]))}
      {dots(14, 172, 3.2, MARIGOLD[0])}
      <path className="bd-line" d={arc(98)} />
      {dots(9, 88, 3.6, ROSE)}
      <path className="bd-line" d={arc(78)} />
      {ring(5, 34, 74, 11, (k) => MARIGOLD[k % 3])}
      <circle className="bd-shape" cx={0} cy={C} r={28} fill={ROSE} />
      <circle className="bd-line" cx={0} cy={C} r={16} />
    </svg>
  );
}

// Loose petals, kept to the edges: [left %, top %, turn, colour, size].
const PETALS: [number, number, number, string, number][] = [
  [19, 27, 30, MARIGOLD[0], 13],
  [29, 21, -40, ROSE, 10],
  [12, 47, 70, MARIGOLD[1], 11],
  [7, 62, -20, ROSE, 12],
  [24, 79, 50, MARIGOLD[2], 10],
  [16, 71, -65, MARIGOLD[1], 12],
  [80, 29, -35, MARIGOLD[1], 11],
  [69, 24, 55, MARIGOLD[2], 10],
  [90, 44, 15, ROSE, 12],
  [94, 60, -60, MARIGOLD[0], 11],
  [78, 81, 35, ROSE, 10],
  [86, 72, -15, MARIGOLD[0], 12],
];

export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="bd-strands bd-left">
        <Strands />
      </div>
      <div className="bd-strands bd-right">
        <Strands />
      </div>
      <div className="bd-rangoli bd-left">
        <Rangoli />
      </div>
      <div className="bd-rangoli bd-right">
        <Rangoli />
      </div>
      {PETALS.map(([x, y, rot, c, size], i) => (
        <span key={i} className="bd-petal" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size * 0.62, rotate: `${rot}deg`, background: c }} />
      ))}
    </div>
  );
}
