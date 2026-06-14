/**
 * Inline SVG bar chart for screen time / wellbeing data.
 * @param {Array} data - [{label, value, color}]
 * @param {number} height - chart height in px
 */
export default function BarChart({ data = [], height = 80 }) {
  if (!data.length) return null;
  const maxVal = Math.max(...data.map(d => d.value), 1);

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height }}>
      {data.map((d, i) => {
        const barH = Math.max((d.value / maxVal) * height, 4);
        return (
          <div
            key={i}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              height: '100%',
              justifyContent: 'flex-end',
            }}
          >
            <div
              title={`${d.label}: ${d.value}`}
              style={{
                width: '100%',
                height: barH,
                borderRadius: '4px 4px 2px 2px',
                background: d.color || 'rgba(192,193,255,0.35)',
                transition: 'height 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              }}
            />
            {d.label && (
              <span style={{ fontSize: 9, color: 'var(--color-outline)', fontWeight: 600, textAlign: 'center' }}>
                {d.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
