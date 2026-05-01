import { useEffect, useState } from 'react';
import { getJobs } from '../api/jobs';
import JobCard from '../components/JobCard';

export default function Jobs() {
  const [jobs, setJobs]     = useState([]);
  const [tier, setTier]     = useState('');
  const [source, setSource] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    getJobs({ tier, source, search }).then(r => setJobs(r.data));
  }, [tier, source, search]);

  return (
    <div style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ color: '#1F4E8C' }}>Job Matches</h1>
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input placeholder='Search title...' value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #DDD',
            borderRadius: 6, fontSize: 14, flex: 1, minWidth: 200 }} />
        <select value={tier} onChange={e => setTier(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #DDD', borderRadius: 6 }}>
          <option value=''>All Tiers</option>
          <option value='hot'>Hot Match</option>
          <option value='good'>Good Match</option>
          <option value='possible'>Possible</option>
        </select>
        <select value={source} onChange={e => setSource(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #DDD', borderRadius: 6 }}>
          <option value=''>All Sources</option>
          <option value='RemoteOK'>RemoteOK</option>
          <option value='Arbeitnow'>Arbeitnow</option>
          <option value='Adzuna'>Adzuna</option>
          <option value='LinkedIn'>LinkedIn</option>
        </select>
      </div>
      <p style={{ color: '#888', fontSize: 13, marginBottom: 16 }}>{jobs.length} jobs found</p>
      {jobs.map(job => <JobCard key={job._id} job={job} />)}
    </div>
  );
}
