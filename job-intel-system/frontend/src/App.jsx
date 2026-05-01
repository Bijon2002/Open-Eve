import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';

function App() {
  return (
    <Router>
      <div style={{ display: 'flex', gap: 20, padding: 20, background: '#f5f5f5' }}>
        <Link to="/">Dashboard</Link>
        <Link to="/jobs">Jobs</Link>
      </div>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs />} />
      </Routes>
    </Router>
  );
}

export default App;
