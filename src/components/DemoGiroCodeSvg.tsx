"use client";

interface DemoGiroCodeSvgProps {
  compact?: boolean;
  label?: string;
}

/**
 * Intentionally non-scannable architectural SVG schematic representing a
 * German GiroCode / EPC-QR payment block for portfolio demonstration only.
 * Missing real QR quiet-zone alignment/format masks by design so banking apps
 * cannot scan or initiate any transfer.
 */
export function DemoGiroCodeSvg({
  compact = false,
  label = "DEMO EPC-QR",
}: DemoGiroCodeSvgProps) {
  const size = compact ? 78 : 96;

  // Deterministic geometric pattern (deliberately NOT a valid QR matrix)
  const cells: Array<[number, number]> = [
    [6, 1], [8, 1], [9, 1], [11, 1],
    [7, 2], [10, 2], [11, 2],
    [6, 3], [8, 3], [10, 3],
    [7, 4], [9, 4], [11, 4],
    [1, 6], [3, 6], [5, 6], [12, 6], [14, 6], [16, 6],
    [2, 7], [4, 7], [13, 7], [15, 7],
    [1, 8], [4, 8], [14, 8], [16, 8],
    [2, 9], [3, 9], [12, 9], [15, 9],
    [1, 10], [5, 10], [13, 10], [16, 10],
    [6, 12], [8, 12], [10, 12], [12, 12], [14, 12], [16, 12],
    [7, 13], [9, 13], [11, 13], [13, 13], [15, 13],
    [6, 14], [10, 14], [12, 14], [16, 14],
    [8, 15], [9, 15], [13, 15], [14, 15],
    [6, 16], [7, 16], [11, 16], [15, 16], [16, 16],
  ];

  return (
    <div className="inline-flex shrink-0 flex-col items-center border border-[#3B82F6]/40 bg-[#F5F5F3] p-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 18 18"
        role="img"
        aria-label={label}
        className="block"
      >
        <rect x="0" y="0" width="18" height="18" fill="#F5F5F3" />
        {/* Stylized corner frames (non-standard geometry, non-scannable) */}
        <rect x="1" y="1" width="4" height="4" fill="none" stroke="#0A0A0B" strokeWidth="0.9" />
        <rect x="2.2" y="2.2" width="1.6" height="1.6" fill="#2563EB" />

        <rect x="13" y="1" width="4" height="4" fill="none" stroke="#0A0A0B" strokeWidth="0.9" />
        <rect x="14.2" y="2.2" width="1.6" height="1.6" fill="#2563EB" />

        <rect x="1" y="13" width="4" height="4" fill="none" stroke="#0A0A0B" strokeWidth="0.9" />
        <rect x="2.2" y="14.2" width="1.6" height="1.6" fill="#2563EB" />

        {/* Decorative matrix tiles */}
        {cells.map(([cx, cy]) => (
          <rect
            key={`${cx}-${cy}`}
            x={cx}
            y={cy}
            width="0.82"
            height="0.82"
            fill="#0A0A0B"
            opacity="0.9"
          />
        ))}

        {/* Explicit DEMO stamp blocking QR decoding */}
        <rect x="5.4" y="6.8" width="7.2" height="4.4" fill="#0A0A0B" stroke="#2563EB" strokeWidth="0.35" />
        <text
          x="9"
          y="9.7"
          textAnchor="middle"
          fontSize="2.1"
          fontWeight="700"
          fontFamily="monospace"
          fill="#F5F5F3"
        >
          DEMO
        </text>
      </svg>
      <span className="mt-1 font-mono-tech text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#0A0A0B]">
        NON-SCANNABLE
      </span>
    </div>
  );
}
