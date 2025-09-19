
import React, { useState, useEffect } from 'react';
import './History.css';
import { Problem, WhyStep, Action } from '../../types';
import BulletedView from '../../components/BulletedView';
import ExpandableText from '../../components/ExpandableText';

interface HistoryProps {
  problems: Problem[];
  onDelete: (id: string) => void;
  initialExpandedProblemId?: string; // Add this prop
}

const History: React.FC<HistoryProps> = ({ problems, onDelete, initialExpandedProblemId }) => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedProblems, setExpandedProblems] = useState<Set<string>>(new Set());

  // Effect to handle initial expanded problem
  useEffect(() => {
    if (initialExpandedProblemId) {
      setExpandedProblems(prev => new Set(prev).add(initialExpandedProblemId));
    }
  }, [initialExpandedProblemId]);

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedProblems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedProblems(newExpanded);
  };

  const filteredProblems = problems.filter(p => {
    if (filter !== 'all' && p.rootCause !== filter) return false;
    if (search && !p.statement.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Simple pattern analysis
  const rootCauseCounts: { [key: string]: number } = {};
  problems.forEach(p => {
    rootCauseCounts[p.rootCause] = (rootCauseCounts[p.rootCause] || 0) + 1;
  });
  const recurring = Object.entries(rootCauseCounts)
    .filter(([_, count]) => count > 1)
    .sort((a, b) => b[1] - a[1]);

  const SimpleChart = ({ data }: { data: [string, number][] }) => (
    <div className="simple-chart">
      {data.slice(0, 5).map(([cause, count]) => (
        <div key={cause} className="chart-bar">
          <span className="bar-label">{cause.substring(0, 20)}...</span>
          <div className="bar-container">
            <div
              className="bar"
              style={{ width: `${(count / Math.max(...data.map(d => d[1]))) * 100}%` }}
            ></div>
          </div>
          <span className="bar-value">{count}</span>
        </div>
      ))}
    </div>
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="history">
      <h2>Problem History & Tracker</h2>

      <div className="controls">
        <input
          type="text"
          placeholder="Search problems..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
          <option value="all">All Root Causes</option>
          {[...new Set(problems.map(p => p.rootCause))].map(cause => (
            <option key={cause} value={cause}>{cause.substring(0, 30)}...</option>
          ))}
        </select>
      </div>

      <div className="problems-list">
        <h3>Solved Problems ({filteredProblems.length})</h3>
        {filteredProblems.length === 0 ? (
          <p>No problems match the filter.</p>
        ) : (
          <div className="problems-grid">
            {filteredProblems.map(problem => {
              const isExpanded = expandedProblems.has(problem.id);
              return (
                <div key={problem.id} className="problem-card">
                  <div className="problem-header">
                    <div className="header-content">
                      <h4 className="problem-title">{problem.statement}</h4>
                      <span className="date">{formatDate(problem.date)}</span>
                    </div>
                    <div className="header-actions">
                      <button 
                        onClick={() => toggleExpanded(problem.id)} 
                        className={`expand-button ${isExpanded ? 'expanded' : ''}`}
                        aria-label={isExpanded ? "Collapse problem details" : "Expand problem details"}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </button>
                      <button onClick={() => onDelete(problem.id)} className="delete-button">Delete</button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="problem-details">
                      <div className="details-section">
                        <h5>5 Whys Analysis</h5>
                        <div className="whys-chain">
                          <div className="chain-item problem">
                            <strong>Problem:</strong> {problem.statement}
                          </div>
                          {problem.whys.map((why: WhyStep) => (
                            <div key={why.step} className="chain-item">
                              <div className="why-label">Why {why.step}:</div>
                              <BulletedView 
                                text={why.answer} 
                                className="why-answer"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="details-section">
                        <h5>Root Cause</h5>
                        <ExpandableText 
                          text={problem.rootCause} 
                          lines={3}
                          className="root-cause expandable"
                        />
                      </div>

                      {problem.actions.length > 0 && (
                        <div className="details-section">
                          <h5>Action Plan</h5>
                          <ul className="actions-list">
                            {problem.actions.map((action: Action, i: number) => (
                              <li key={i} className={`action-item priority-${action.priority.toLowerCase()}`}>
                                <div className="action-step">
                                  <ExpandableText 
                                    text={action.step} 
                                    lines={2}
                                    className="action-step-text"
                                  />
                                </div>
                                <div className="action-meta">
                                  <span className="priority-tag">{action.priority}</span>
                                  {action.deadline && (
                                    <span className="deadline">Due: {new Date(action.deadline).toLocaleDateString()}</span>
                                  )}
                                  {action.notes && (
                                    <BulletedView 
                                      text={action.notes} 
                                      className="notes"
                                    />
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {problem.reflection?.learned && (
                        <div className="details-section">
                          <h5>Reflection</h5>
                          <div className="reflection-content">
                            {problem.reflection.learned && (
                              <p>
                                <strong>What I Learned:</strong> 
                                <BulletedView 
                                  text={problem.reflection.learned} 
                                  className="reflection-text"
                                />
                              </p>
                            )}
                            {problem.reflection.prevent && (
                              <p>
                                <strong>Prevention Ideas:</strong> 
                                <BulletedView 
                                  text={problem.reflection.prevent} 
                                  className="reflection-text"
                                />
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
