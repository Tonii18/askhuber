// Bar heights of the brand mark, out of 24.
const BARS = [7, 13, 22, 11, 17, 8];

interface WaveformProps {
  className?: string;
  animated?: boolean;
}

export function Waveform({ className = "", animated = false }: WaveformProps) {
  return (
    <svg aria-hidden viewBox="0 0 34 24" className={`fill-current ${className}`}>
      {BARS.map((height, i) => (
        <rect
          key={i}
          x={i * 6}
          y={(24 - height) / 2}
          width="2.5"
          height={height}
          rx="1.25"
          className={animated ? "origin-center animate-wave [transform-box:fill-box]" : undefined}
          style={animated ? { animationDelay: `${i * -0.17}s` } : undefined}
        />
      ))}
    </svg>
  );
}
