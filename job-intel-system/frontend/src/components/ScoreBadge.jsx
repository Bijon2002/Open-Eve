export default function ScoreBadge({ score, tier }) {
  const styles = {
    hot:      { background: '#D4EDDA', color: '#1E6B3A', border: '1px solid #1E6B3A' },
    good:     { background: '#FFF3CD', color: '#854F0B', border: '1px solid #854F0B' },
    possible: { background: '#F5F5F5', color: '#444444', border: '1px solid #CCCCCC' },
  };
  const labels = { hot: 'Hot Match', good: 'Good Match', possible: 'Possible' };
  return (
    <span style={{ ...styles[tier], padding: '2px 10px', borderRadius: 12,
      fontSize: 12, fontWeight: 600 }}>
      {labels[tier]} — {score}
    </span>
  );
}
