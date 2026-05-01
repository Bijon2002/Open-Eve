import ScoreBadge from './ScoreBadge';

export default function JobCard({ job }) {
  return (
    <div style={{ border: '1px solid #DDD', borderRadius: 8, padding: 16,
      marginBottom: 12, background: '#FFF', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, color: '#1F4E8C' }}>{job.title}</h3>
          <p style={{ margin: '4px 0 8px', color: '#666', fontSize: 14 }}>
            {job.company} — {job.location}
          </p>
        </div>
        <ScoreBadge score={job.score} tier={job.tier} />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {job.tags?.slice(0, 5).map(tag => (
          <span key={tag} style={{ background: '#EEF4FF', color: '#1F4E8C',
            padding: '2px 8px', borderRadius: 10, fontSize: 11 }}>{tag}</span>
        ))}
        <span style={{ background: '#F5F5F5', color: '#888',
          padding: '2px 8px', borderRadius: 10, fontSize: 11 }}>via {job.source}</span>
      </div>
      <a href={job.link} target='_blank' rel='noreferrer'
        style={{ display: 'inline-block', padding: '6px 16px',
          background: '#1F4E8C', color: '#FFF', borderRadius: 6,
          fontSize: 13, textDecoration: 'none', fontWeight: 500 }}>
        Apply Now
      </a>
    </div>
  );
}
