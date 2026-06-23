// ─── THE HEART OF THE APP ─────────────────────────────────────────────────────
// This component manages the full interview loop:
// 1. User selects topic + role + difficulty
// 2. Calls backend → backend calls Claude API → returns question
// 3. User types answer
// 4. Calls backend → backend calls Claude API → returns scored feedback
// 5. Loop 5 questions, then save session to MongoDB

import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Interview.css';

const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer',
               'Data Engineer', 'Software Engineer'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

// ─── PHASE: 'setup' | 'loading' | 'question' | 'feedback' | 'done' ──────────
export default function Interview() {
  const location = useLocation();
  const navigate = useNavigate();

  // Config state
  const [topic, setTopic]         = useState(location.state?.topic || 'javascript');
  const [role, setRole]           = useState('Full Stack Developer');
  const [difficulty, setDifficulty] = useState('medium');

  // Session state
  const [phase, setPhase]         = useState('setup');
  const [question, setQuestion]   = useState('');
  const [answer, setAnswer]       = useState('');
  const [feedback, setFeedback]   = useState(null);
  const [qaPairs, setQaPairs]     = useState([]);
  const [questionNum, setQuestionNum] = useState(1);
  const [saving, setSaving]       = useState(false);
  const [tips, setTips]           = useState([]);

  const previousQuestions = qaPairs.map(qa => qa.question);

  // ─── STEP 1: Fetch question from Claude (via our backend) ─────────────────
  const fetchQuestion = async () => {
    setPhase('loading');
    setAnswer('');
    setFeedback(null);
    try {
      const { data } = await api.post('/interview/question', {
        topic, role, difficulty, previousQuestions,
      });
      setQuestion(data.question);
      setPhase('question');
    } catch (err) {
      alert('Failed to get question. Check your API key and server.');
      setPhase('setup');
    }
  };

  // ─── STEP 2: Submit answer → Claude evaluates it ─────────────────────────
  const submitAnswer = async () => {
    setPhase('loading');
    try {
      const { data } = await api.post('/interview/evaluate', {
        question, answer, topic, role,
      });
      // data = { score, feedback, strengths, improvements, sampleAnswer }
      setFeedback(data);
      setQaPairs(prev => [...prev, { question, userAnswer: answer, aiFeedback: data.feedback, score: data.score }]);
      setPhase('feedback');
    } catch (err) {
      alert('Evaluation failed. Try again.');
      setPhase('question');
    }
  };

  // ─── STEP 3: Next question or end session ─────────────────────────────────
  const nextQuestion = () => {
    if (questionNum >= 5) {
      endSession();
    } else {
      setQuestionNum(q => q + 1);
      fetchQuestion();
    }
  };

  // ─── STEP 4: Save session to MongoDB + get study tips ────────────────────
  const endSession = async () => {
    setPhase('loading');
    setSaving(true);
    try {
      await api.post('/history', { topic, role, qaPairs });
      // Fetch study tips for weak areas
      const weakAreas = qaPairs.filter(q => q.score < 6).map(q => q.question.slice(0, 40));
      const { data } = await api.post('/interview/tips', { topic, weakAreas });
      setTips(data.tips);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
      setPhase('done');
    }
  };

  const avgScore = qaPairs.length > 0
    ? (qaPairs.reduce((s, q) => s + q.score, 0) / qaPairs.length).toFixed(1)
    : 0;

  // ─── RENDER: SETUP ───────────────────────────────────────────────────────
  if (phase === 'setup') return (
    <div className="interview-container">
      <div className="setup-card">
        <h2>⚙️ Configure Your Interview</h2>
        <div className="form-group">
          <label>Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="e.g. React, Java, DBMS..." />
        </div>
        <div className="form-group">
          <label>Role</label>
          <select value={role} onChange={e => setRole(e.target.value)}>
            {ROLES.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Difficulty</label>
          <div className="diff-btns">
            {DIFFICULTIES.map(d => (
              <button key={d}
                className={`diff-btn ${difficulty === d ? 'active' : ''}`}
                onClick={() => setDifficulty(d)}>{d}</button>
            ))}
          </div>
        </div>
        <button className="btn-primary" onClick={fetchQuestion}>
          🚀 Start Interview (5 Questions)
        </button>
      </div>
    </div>
  );

  // ─── RENDER: LOADING ─────────────────────────────────────────────────────
  if (phase === 'loading') return (
    <div className="interview-container center">
      <div className="loader">🤖 AI is thinking...</div>
    </div>
  );

  // ─── RENDER: QUESTION ────────────────────────────────────────────────────
  if (phase === 'question') return (
    <div className="interview-container">
      <div className="progress-bar">
        <div style={{ width: `${(questionNum / 5) * 100}%` }} />
      </div>
      <div className="q-header">
        <span>Question {questionNum} of 5</span>
        <span className={`badge ${difficulty}`}>{difficulty}</span>
      </div>
      <div className="question-box">
        <p>🎯 {question}</p>
      </div>
      <textarea
        className="answer-box"
        value={answer}
        onChange={e => setAnswer(e.target.value)}
        placeholder="Type your answer here... Think out loud! The more detail, the better the AI feedback."
        rows={8}
      />
      <div className="btn-row">
        <button className="btn-secondary" onClick={() => endSession()}>End Session</button>
        <button className="btn-primary" onClick={submitAnswer} disabled={!answer.trim()}>
          Submit Answer →
        </button>
      </div>
    </div>
  );

  // ─── RENDER: FEEDBACK (Claude's evaluation) ──────────────────────────────
  if (phase === 'feedback' && feedback) return (
    <div className="interview-container">
      <div className="feedback-card">
        <div className="score-circle">
          <span className="score-num">{feedback.score}</span>
          <span className="score-denom">/10</span>
        </div>
        <h3>AI Feedback</h3>
        <p className="feedback-text">{feedback.feedback}</p>

        {feedback.strengths?.length > 0 && (
          <div className="feedback-section">
            <h4>✅ Strengths</h4>
            <ul>{feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        )}

        {feedback.improvements?.length > 0 && (
          <div className="feedback-section">
            <h4>📈 Improvements</h4>
            <ul>{feedback.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        )}

        {feedback.sampleAnswer && (
          <div className="sample-answer">
            <h4>💡 Ideal Answer</h4>
            <p>{feedback.sampleAnswer}</p>
          </div>
        )}

        <button className="btn-primary" onClick={nextQuestion}>
          {questionNum >= 5 ? '🏁 Finish & See Results' : '➡️ Next Question'}
        </button>
      </div>
    </div>
  );

  // ─── RENDER: DONE (session summary) ─────────────────────────────────────
  if (phase === 'done') return (
    <div className="interview-container">
      <div className="done-card">
        <h2>🎉 Session Complete!</h2>
        <div className="final-score">
          <span>Your Score: </span>
          <strong>{avgScore} / 10</strong>
        </div>
        <div className="qa-review">
          <h3>Review</h3>
          {qaPairs.map((qa, i) => (
            <div key={i} className="qa-item">
              <div className="qa-q"><strong>Q{i+1}:</strong> {qa.question}</div>
              <div className="qa-score">Score: {qa.score}/10</div>
              <div className="qa-fb">{qa.aiFeedback}</div>
            </div>
          ))}
        </div>
        {tips.length > 0 && (
          <div className="tips-box">
            <h3>📚 Study Tips from AI</h3>
            <ul>{tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
        <div className="btn-row">
          <button className="btn-secondary" onClick={() => navigate('/history')}>
            View History
          </button>
          <button className="btn-primary" onClick={() => { setPhase('setup'); setQaPairs([]); setQuestionNum(1); }}>
            Practice Again
          </button>
        </div>
      </div>
    </div>
  );
}
