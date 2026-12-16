const HIDDEN = /password|hash|token/i;

export default function Detail({ value }) {
  if (value === null || value === undefined || value === '') return '-';
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  if (typeof value !== 'object') return String(value);
  const entries = Object.entries(value).filter(([k]) => !HIDDEN.test(k));
  if (!entries.length) return '-';
  return (
    <dl style={{ margin: 0 }}>
      {entries.map(([k, v]) => (
        <div key={k} style={{ padding: '4px 0' }}>
          <dt className="muted small">{Array.isArray(value) ? `#${Number(k) + 1}` : k}</dt>
          <dd style={{ margin: 0, wordBreak: 'break-word' }}><Detail value={v} /></dd>
        </div>
      ))}
    </dl>
  );
}