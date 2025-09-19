import React from 'react';
import './Home.css';
import { Problem } from '../../types';

interface HomeProps {
  onStartNew: () => void;
  problems: Problem[];
  onViewProblem?: (problem: Problem) => void; // Add this prop
}

const Home: React.FC<HomeProps> = ({ onStartNew, problems, onViewProblem }) => {
  const recentProblems = problems.slice(-3).reverse();
  const totalSolved = problems.length;
  const thisWeek = problems.filter(p => {
    const date = new Date(p.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return date > weekAgo;
  }).length;

  // Function to handle clicking on a recent session
  const handleViewProblem = (problem: Problem) => {
    if (onViewProblem) {
      onViewProblem(problem);
    }
  };

  return (
    <div className="home">
      <div className="hero-section">
        <h1>Welcome to 5 Whys Solver</h1>
        <p>Dig deep into problems and craft effective solutions with structured analysis.</p>
        <button onClick={onStartNew} className="cta-button">Start Analysis</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <h3>{totalSolved}</h3>
          <p>Total Analyses</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <h3>{thisWeek}</h3>
          <p>This Week</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <h3>{totalSolved > 0 ? Math.round((thisWeek / totalSolved) * 100) : 0}%</h3>
          <p>Progress</p>
        </div>
      </div>

      <div className="recent-section">
        <h2>Recent Sessions</h2>
        {recentProblems.length === 0 ? (
          <div className="empty-state">
            <p>No sessions yet. Start your first one!</p>
          </div>
        ) : (
          <div className="recent-grid">
            {recentProblems.map(problem => (
              <div
                key={problem.id}
                className="recent-card"
                onClick={() => handleViewProblem(problem)} // Add click handler
              >
                <h4>{problem.statement}</h4>
                <p className="date">{new Date(problem.date).toLocaleDateString()}</p>
                <div className="root-cause-section">
                  <p className="root-cause-label">Root Cause</p>
                  <div className="root-cause-content">{problem.rootCause}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;