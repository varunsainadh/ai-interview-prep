import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import './History.css';

export default function SessionDetail() {
  const { id } = useParams(); // reads :id from the URL /history/:id
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/history/${id}`)
      .then(({ data }) => setSession(data.session))
      .catch(() => navigate('/history'));
  }, [id]);

  if (!session) return <div className="center">Loading...</div>;

  return (
    <div className="history-container">
      <button className="btn-back" onClick={() => navigate('/history')}>← Back</button>
      <h2>📝 Session: {session.topic?.toUpperCase()}</h2>
      <p>Role: {session.role} · Date: {new Date(session.createdAt).toLocaleDateString()}</p>
      <div className="session-avg">Average Score: <strong>{session.avgScore}/10</strong></div>

      {session.qaPairs?.map((qa, i) => (
        <div key={i} className="qa-detail-card">
          <div className="qa-number">Q{i+1}</div>
          <div className="qa-question">{qa.question}</div>
          <div className="qa-your-answer">
            <strong>Your answer:</strong> {qa.userAnswer}
          </div>
          <div className="qa-ai-feedback">
            <strong>AI Feedback:</strong> {qa.aiFeedback}
          </div>
          <div className={`qa-score-badge ${qa.score >= 7 ? 'good' : qa.score >= 5 ? 'ok' : 'low'}`}>
            {qa.score}/10
          </div>
        </div>
      ))}
    </div>
  );
}
