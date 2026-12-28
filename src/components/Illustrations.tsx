"use client";

export function WorldMapDots({ className = "" }: { className?: string }) {
  // Stylized dotted world map silhouette rendered as crisp vector dots with glowing translation arcs
  const continents: Array<[number, number]> = [
    // North America
    [10, 18], [12, 18], [14, 18], [16, 18], [18, 18], [20, 18], [22, 18], [24, 18],
    [12, 22], [14, 22], [16, 22], [18, 22], [20, 22], [22, 22], [24, 22], [26, 22],
    [14, 26], [16, 26], [18, 26], [20, 26], [22, 26], [24, 26],
    [15, 30], [17, 30], [19, 30], [21, 30], [23, 30],
    [16, 34], [18, 34], [20, 34], [22, 34],
    [18, 38], [20, 38], [21, 42],
    // South America
    [26, 48], [28, 48], [30, 48],
    [25, 52], [27, 52], [29, 52], [31, 52], [33, 52],
    [26, 56], [28, 56], [30, 56], [32, 56],
    [27, 60], [29, 60], [31, 60],
    [28, 64], [30, 64],
    [28, 68], [29, 72],
    // Greenland
    [32, 12], [34, 12], [36, 12], [33, 16], [35, 16],
    // Europe
    [45, 18], [47, 18], [49, 18], [51, 18], [53, 18],
    [44, 22], [46, 22], [48, 22], [50, 22], [52, 22], [54, 22],
    [45, 26], [47, 26], [49, 26], [51, 26], [53, 26],
    [46, 30], [48, 30], [50, 30],
    // Africa
    [46, 36], [48, 36], [50, 36], [52, 36], [54, 36],
    [44, 40], [46, 40], [48, 40], [50, 40], [52, 40], [54, 40], [56, 40],
    [45, 44], [47, 44], [49, 44], [51, 44], [53, 44], [55, 44],
    [47, 48], [49, 48], [51, 48], [53, 48], [55, 48],
    [48, 52], [50, 52], [52, 52], [54, 52],
    [49, 56], [51, 56], [53, 56],
    [50, 60], [52, 60],
    [51, 64],
    // Asia & India
    [56, 18], [58, 18], [60, 18], [62, 18], [64, 18], [66, 18], [68, 18], [70, 18], [72, 18], [74, 18], [76, 18], [78, 18],
    [57, 22], [59, 22], [61, 22], [63, 22], [65, 22], [67, 22], [69, 22], [71, 22], [73, 22], [75, 22], [77, 22], [79, 22], [81, 22],
    [58, 26], [60, 26], [62, 26], [64, 26], [66, 26], [68, 26], [70, 26], [72, 26], [74, 26], [76, 26], [78, 26], [80, 26],
    [57, 30], [59, 30], [61, 30], [63, 30], [65, 30], [67, 30], [69, 30], [71, 30], [73, 30], [75, 30], [77, 30], [79, 30],
    [58, 34], [60, 34], [63, 34], [65, 34], [67, 34], [69, 34], [71, 34], [73, 34], [75, 34],
    [66, 38], [68, 38], [70, 38], [72, 38], [74, 38],
    [67, 42], [69, 42], [73, 42], [75, 42],
    [68, 46],
    // Japan / SE Asia
    [83, 28], [84, 31], [82, 34], [76, 46], [78, 48], [80, 50],
    // Australia
    [78, 56], [80, 56], [82, 56], [84, 56],
    [77, 60], [79, 60], [81, 60], [83, 60], [85, 60],
    [79, 64], [81, 64], [83, 64],
  ];

  const hubs = [
    { x: 19, y: 30, label: "EN" },
    { x: 49, y: 24, label: "FR" },
    { x: 68, y: 40, label: "TE" },
    { x: 83, y: 30, label: "JA" },
    { x: 30, y: 56, label: "PT" },
  ];

  return (
    <svg
      viewBox="0 0 100 80"
      className={`h-full w-full select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3566ff" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Subtle continent dots */}
      {continents.map(([x, y], idx) => (
        <circle
          key={idx}
          cx={x}
          cy={y}
          r="0.72"
          className="fill-brand-500/35 dark:fill-cyanglow-300/30"
        />
      ))}

      {/* Curved translation routes */}
      <path
        d="M 19 30 Q 34 10 49 24"
        fill="none"
        stroke="url(#arcGrad)"
        strokeWidth="0.4"
        strokeDasharray="1.4 1.2"
      />
      <path
        d="M 49 24 Q 60 16 68 40"
        fill="none"
        stroke="url(#arcGrad)"
        strokeWidth="0.4"
        strokeDasharray="1.4 1.2"
      />
      <path
        d="M 68 40 Q 76 26 83 30"
        fill="none"
        stroke="url(#arcGrad)"
        strokeWidth="0.4"
        strokeDasharray="1.4 1.2"
      />
      <path
        d="M 19 30 Q 22 44 30 56"
        fill="none"
        stroke="url(#arcGrad)"
        strokeWidth="0.35"
        strokeDasharray="1.4 1.2"
      />

      {/* Glowing language hubs */}
      {hubs.map((hub) => (
        <g key={hub.label}>
          <circle
            cx={hub.x}
            cy={hub.y}
            r="2.4"
            className="fill-cyanglow-400/20 animate-ping"
            style={{ transformOrigin: `${hub.x}px ${hub.y}px`, animationDuration: "3.2s" }}
          />
          <circle cx={hub.x} cy={hub.y} r="1.2" className="fill-brand-500 dark:fill-cyanglow-300" />
        </g>
      ))}
    </svg>
  );
}

export function EmptyTranslationIllustration() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-28 w-40 opacity-90"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="emptyBubbleA" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3566ff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="emptyBubbleB" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#3566ff" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="100" rx="58" ry="8" className="fill-brand-500/10 dark:fill-white/5" />
      <rect x="26" y="24" width="76" height="46" rx="14" fill="url(#emptyBubbleA)" className="stroke-brand-500/30 dark:stroke-brand-300/30" strokeWidth="1.5" />
      <line x1="40" y1="40" x2="84" y2="40" className="stroke-brand-600/50 dark:stroke-brand-200/50" strokeWidth="3" strokeLinecap="round" />
      <line x1="40" y1="52" x2="68" y2="52" className="stroke-brand-600/35 dark:stroke-brand-200/35" strokeWidth="3" strokeLinecap="round" />
      <rect x="78" y="46" width="76" height="46" rx="14" fill="url(#emptyBubbleB)" className="stroke-cyanglow-500/40 dark:stroke-cyanglow-300/40" strokeWidth="1.5" />
      <line x1="92" y1="62" x2="136" y2="62" className="stroke-cyanglow-600/60 dark:stroke-cyanglow-300/70" strokeWidth="3" strokeLinecap="round" />
      <line x1="92" y1="74" x2="122" y2="74" className="stroke-violetglow-500/50 dark:stroke-violetglow-400/60" strokeWidth="3" strokeLinecap="round" />
      <circle cx="146" cy="24" r="5" className="fill-cyanglow-400/60" />
      <circle cx="32" cy="84" r="4" className="fill-violetglow-400/60" />
    </svg>
  );
}

export function EmptyHistoryIllustration() {
  return (
    <svg
      viewBox="0 0 180 120"
      className="h-28 w-40 opacity-90"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="histGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="102" rx="54" ry="7" className="fill-brand-500/10 dark:fill-white/5" />
      <rect x="40" y="18" width="100" height="72" rx="16" fill="url(#histGrad)" className="stroke-brand-400/35 dark:stroke-cyanglow-300/30" strokeWidth="1.5" />
      <circle cx="58" cy="39" r="6" className="fill-violetglow-500/40 dark:fill-violetglow-400/50" />
      <line x1="72" y1="39" x2="122" y2="39" className="stroke-brand-600/45 dark:stroke-white/40" strokeWidth="3" strokeLinecap="round" />
      <circle cx="58" cy="56" r="6" className="fill-cyanglow-500/40 dark:fill-cyanglow-300/50" />
      <line x1="72" y1="56" x2="112" y2="56" className="stroke-brand-600/35 dark:stroke-white/30" strokeWidth="3" strokeLinecap="round" />
      <circle cx="58" cy="73" r="6" className="fill-amber-400/45" />
      <line x1="72" y1="73" x2="100" y2="73" className="stroke-brand-600/25 dark:stroke-white/20" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
