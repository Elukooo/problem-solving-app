
import React, { useState } from 'react';
import './Reflection.css';
import BulletedTextarea from '../../components/BulletedTextarea';
import { Problem } from '../../types';

interface ReflectionProps {
  problem: Partial<Problem>;
  updateProblem: (updates: Partial<Problem>) => void;
  onComplete: (problem: Problem) => void;
  onCancel: () => void;
}

const Reflection: React.FC<ReflectionProps> = ({ problem, updateProblem, onComplete, onCancel }) => {
  const [learned, setLearned] = useState(problem.reflection?.learned || '');
  const [prevent, setPrevent] = useState(problem.reflection?.prevent || '');
  const [learnedExpanded, setLearnedExpanded] = useState(false);
  const [preventExpanded, setPreventExpanded] = useState(false);

  const handleComplete = () => {
    const fullProblem: Problem = {
      id: problem.id || Date.now().toString(),
      date: new Date().toISOString(),
      statement: problem.statement || '',
      whys: problem.whys || [],
      rootCause: problem.rootCause || '',
      actions: problem.actions || [],
      reflection: { learned, prevent }
    };
    updateProblem({ reflection: { learned, prevent } });
    onComplete(fullProblem);
  };

  const toggleLearnedExpand = () => setLearnedExpanded(!learnedExpanded);
  const togglePreventExpand = () => setPreventExpanded(!preventExpanded);

  return (
    <div className="reflection">
      <div className="controls-section">
        <button onClick={onCancel} className="cancel-button">
          Cancel
        </button>
      </div>

      <h2>Reflection & Learning</h2>
      <p>Take a moment to reflect on what you've discovered.</p>

      <div className="reflection-form">
        <div className="question-section">
          <h3>What did you learn from this analysis?</h3>
          <div className="entry-wrapper">
            <BulletedTextarea
              value={learned}
              onChange={(e) => setLearned(e.target.value)}
              placeholder="Share insights about the root cause and process..."
              rows={learnedExpanded ? 8 : 4}
              className="reflection-input"
            />
            <button onClick={toggleLearnedExpand} className="expand-toggle" aria-label={learnedExpanded ? 'Collapse' : 'Expand'}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
          </div>
        </div>

        <div className="question-section">
          <h3>How can you prevent this problem in the future?</h3>
          <div className="entry-wrapper">
            <BulletedTextarea
              value={prevent}
              onChange={(e) => setPrevent(e.target.value)}
              placeholder="Ideas for proactive measures..."
              rows={preventExpanded ? 8 : 4}
              className="reflection-input"
            />
            <button onClick={togglePreventExpand} className="expand-toggle" aria-label={preventExpanded ? 'Collapse' : 'Expand'}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="controls-section">
        <button onClick={handleComplete} className="save-button">
          Save Problem & Solution
        </button>
      </div>
    </div>
  );
};

export default Reflection;
