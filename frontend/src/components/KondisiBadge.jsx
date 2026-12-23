export default function KondisiBadge({ kondisi }) {
  const normalized = (kondisi || '').toLowerCase();
  let variant = 'neutral';
  let symbol = '•';

  if (normalized.includes('baru')) {
    variant = 'success';
    symbol = '★';
  } else if (normalized.includes('baik')) {
    variant = 'info';
    symbol = '✓';
  } else if (normalized.includes('rusak') || normalized.includes('hilang')) {
    variant = 'danger';
    symbol = '×';
  }

  return (
    <span className={`badge badge-${variant}`}>
      <span aria-hidden="true">{symbol}</span>
      <span>{kondisi || '-'}</span>
    </span>
  );
}
