import axios from 'axios';
const BASE = 'http://localhost:5000/api/jobs';

export const getJobs  = (params = {}) => axios.get(BASE, { params });
export const getStats = ()             => axios.get(`${BASE}/stats`);
export const scrapeNow = ()            => axios.post(`${BASE}/scrape`);
