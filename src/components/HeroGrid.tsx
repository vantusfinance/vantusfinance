export function HeroGrid() {
  const lines = Array.from({ length: 24 }, (_, i) => i - 10)

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_right,rgba(0,0,0,0.18),rgba(0,0,0,0.95)_58%)]"
    >
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id="vantus-grid-fade" cx="72%" cy="54%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <mask id="vantus-fade-mask">
            <rect width="1440" height="820" fill="url(#vantus-grid-fade)" />
          </mask>
          <linearGradient id="vantus-sweep-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5b3df5" stopOpacity="0" />
            <stop offset="50%" stopColor="#5b3df5" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#5b3df5" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g mask="url(#vantus-fade-mask)">
          {lines.map((i) => {
            const offset = i * 58
            const isMajor = i % 4 === 0
            return (
              <g key={i}>
                <line
                  x1={980 + offset}
                  y1={-260}
                  x2={-320 + offset}
                  y2={980}
                  stroke="#0d0d0f"
                  strokeOpacity={isMajor ? 0.18 : 0.07}
                  strokeWidth={1}
                />
                <line
                  x1={380 + offset}
                  y1={-260}
                  x2={1680 + offset}
                  y2={980}
                  stroke="#0d0d0f"
                  strokeOpacity={isMajor ? 0.18 : 0.07}
                  strokeWidth={1}
                />
              </g>
            )
          })}

          {/* Animated violet signal pulses traveling along isometric lines */}
          <line
            x1={980}
            y1={-260}
            x2={-320}
            y2={980}
            stroke="#5b3df5"
            strokeWidth={2}
            className="animate-line-pulse"
          />
          <line
            x1={612}
            y1={-260}
            x2={1912}
            y2={980}
            stroke="#7c5cff"
            strokeWidth={2}
            className="animate-line-pulse-delay"
          />
          <line
            x1={1212}
            y1={-260}
            x2={-88}
            y2={980}
            stroke="#007e7a"
            strokeWidth={1.6}
            className="animate-line-pulse-delay"
          />
        </g>

        <rect
          x="0"
          y="0"
          width="420"
          height="820"
          fill="url(#vantus-sweep-grad)"
          className="animate-grid-sweep"
          opacity="0.24"
        />
      </svg>
    </div>
  )
}
