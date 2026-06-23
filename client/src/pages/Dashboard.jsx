import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

const TOPICS = [
  { id: 'react',      label: 'React',        emoji: '⚛️' },
  { id: 'nodejs',     label: 'Node.js',       emoji: '🟢' },
  { id: 'mongodb',    label: 'MongoDB',       emoji: '🍃' },
  { id: 'javascript', label: 'JavaScript',    emoji: '💛' },
  { id: 'dsa',        label: 'DSA',           emoji: '🔢' },
  { id: 'dbms',       label: 'DBMS & SQL',    emoji: '🗄️' },
  { id: 'java',       label: 'Java OOP',      emoji: '☕' },
  { id: 'system',     label: 'System Design', emoji: '🏗️' },
  { id: 'hr',         label: 'HR & Behavioral', emoji: '🤝' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentSessions, setRecentSessions] = useState([]);
  const [stats, setStats] = useState({ total: 0, avgScore: 0 });

  useEffect(() => {
    api.get('/history').then(({ data }) => {
      setRecentSessions(data.sessions.slice(0, 3));
      if (data.sessions.length > 0) {
        const avg = data.sessions.reduce((s, ss) => s + ss.avgScore, 0) / data.sessions.length;
        setStats({ total: data.sessions.length, avgScore: avg.toFixed(1) });
      }
    }).catch(() => {});
  }, []);

  const startInterview = (topic) => {
    navigate('/interview', { state: { topic } });
  };

  return (
    <div className="dashboard">
      <div className="dash-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p>Ready to ace your next interview?</p>
      </div>

      {stats.total > 0 && (
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-num">{stats.total}</span>
            <span className="stat-label">Sessions Done</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{stats.avgScore}/10</span>
            <span className="stat-label">Avg Score</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">🔥</span>
            <span className="stat-label">Keep Going!</span>
          </div>
        </div>
      )}

      <h2 className="section-title">Choose a Topic to Practice</h2>
      <div className="topics-grid">
        {TOPICS.map(t => (
          <button key={t.id} className="topic-card" onClick={() => startInterview(t.id)}>
            <span className="topic-emoji">{t.emoji}</span>
            <span className="topic-name">{t.label}</span>
          </button>
        ))}
      </div>

      {recentSessions.length > 0 && (
        <>
          <h2 className="section-title">Recent Sessions</h2>
          <div className="recent-list">
            {recentSessions.map(s => (
              <div key={s._id} className="recent-card"
                onClick={() => navigate(`/history/${s._id}`)}>
                <div>
                  <strong>{s.topic.toUpperCase()}</strong>
                  <span className="recent-role"> · {s.role}</span>
                </div>
                <div className="recent-score">Score: {s.avgScore}/10</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
