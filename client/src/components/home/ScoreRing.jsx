export default function ScoreRing({ value = 92, size = 64 }) {
  const deg = (value / 100) * 360;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: `conic-gradient(#22d3ee ${deg}deg, var(--surface-2) ${deg}deg)` }}
      />
      <div
        className="absolute inset-[5px] grid place-items-center rounded-full"
        style={{ background: 'var(--surface)' }}
      >
        <span className="font-display text-sm font-bold">{value}%</span>
      </div>
    </div>
  );
}