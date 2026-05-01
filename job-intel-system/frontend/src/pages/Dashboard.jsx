import { useEffect, useState } from 'react';
import { getStats, scrapeNow } from '../api/jobs';

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [scraping, setScraping] = useState(false);

  useEffect(() => { getStats().then(r => setStats(r.data)); }, []);

  const handleScrape = async () => {
    setScraping(true);
    await scrapeNow();
    setTimeout(() => {
      getStats().then(r => setStats(r.data));
      setScraping(false);
    }, 5000);
  };

  return (
    <div style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ color: '#1F4E8C' }}>Job Intel Dashboard</h1>
      <p style={{ color: '#666' }}>Personalised for Marisilin Bijosilin — MERN Stack</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, margin: '24px 0' }}>
        {[
          { label: 'Total Jobs',   value: stats.total    || 0 },
          { label: 'Jobs Today',   value: stats.today    || 0 },
          { label: 'Avg Score',    value: stats.avgScore || 0 },
          { label: 'Hot Matches',  value: stats.hot      || 0 },
        ].map(s => (
          <div key={s.label} style={{ background: '#F8F9FF', border: '1px solid #DDE',
            borderRadius: 8, padding: '16px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#1F4E8C' }}>{s.value}</div>
            <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
      <button onClick={handleScrape} disabled={scraping}
        style={{ padding: '10px 24px', background: scraping ? '#888' : '#1F4E8C',
          color: '#FFF', border: 'none', borderRadius: 6, cursor: 'pointer',
          fontSize: 14, fontWeight: 500 }}>
        {scraping ? 'Scraping...' : 'Run Scraper Now'}
      </button>
    </div>
  );
}
