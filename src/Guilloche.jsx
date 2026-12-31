// The interlaced line patterns printed on banknotes. Paths are computed once.
const TAU = Math.PI * 2;

const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

const range = (count) => Array.from({ length: count }, (_, i) => i);

// Wider than the band is ever shown, so it is cropped rather than stretched.
const BAND_WIDTH = 1400;
const BAND_HEIGHT = 64;

const bandPaths = range(12).map(line => {
  const phase = (line / 12) * TAU;
  return path(range(561).map(step => {
    const x = (step / 560) * BAND_WIDTH;
    const angle = (x / BAND_WIDTH) * TAU;
    const height = Math.sin(angle * 7 + phase) * (0.62 + 0.36 * Math.cos(angle * 21));
    return [x, BAND_HEIGHT / 2 + height * (BAND_HEIGHT / 2 - 1)];
  }));
});

const rosettePaths = [
  { radius: 168, depth: 28, petals: 12, lines: 10 },
  { radius: 108, depth: 30, petals: 9, lines: 9 },
  { radius: 50, depth: 24, petals: 6, lines: 8 },
].flatMap(({ radius, depth, petals, lines }) =>
  range(lines).map(line => {
    const phase = (line / lines) * TAU;
    return `${path(range(361).map(degree => {
      const angle = (degree / 360) * TAU;
      const r = radius + depth * Math.sin(angle * petals + phase);
      return [200 + r * Math.cos(angle), 200 + r * Math.sin(angle)];
    }))}Z`;
  })
);

export function GuillocheBand({ className }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${BAND_WIDTH} ${BAND_HEIGHT}`}
      preserveAspectRatio="xMinYMid slice"
      aria-hidden="true"
    >
      {bandPaths.map(d => <path key={d} d={d} />)}
    </svg>
  );
}

export function GuillocheRosette({ className }) {
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true">
      {rosettePaths.map(d => <path key={d} d={d} />)}
    </svg>
  );
}
