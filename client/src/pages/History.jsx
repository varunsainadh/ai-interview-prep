import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './History.css';

export default function History() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/history')
      .then(({ data }) => setSessions(data.sessions))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="center">Loading history...</div>;

  return (
    <div className="history-container">
      <h2>📋 Your Interview History</h2>
      {sessions.length === 0 ? (
        <div className="empty-state">
          <p>No sessions yet! Start your first interview practice.</p>
          <button className="btn-primary" onClick={() => navigate('/interview')}>
            Start Practice
          </button>
        </div>
      ) : (
        <div className="session-list">
          {sessions.map(s => (
            <div key={s._id} className="session-row"
              onClick={() => navigate(`/history/${s._id}`)}>
              <div className="session-info">
                <strong>{s.topic?.toUpperCase()}</strong>
                <span className="session-role">{s.role}</span>
                <span className="session-date">
                  {new Date(s.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className={`session-score ${s.avgScore >= 7 ? 'good' : s.avgScore >= 5 ? 'ok' : 'low'}`}>
                {s.avgScore}/10
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
