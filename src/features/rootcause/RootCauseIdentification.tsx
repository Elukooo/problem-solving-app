import React, { useState } from 'react';
import './RootCauseIdentification.css';
import BulletedView from '../../components/BulletedView';
import { WhyStep } from '../../types';

interface RootCauseProps {
  problem: Partial<{ statement: string; whys: WhyStep[]; rootCause: string }>;
  updateProblem: (updates: Partial<any>) => void;
  onComplete: () => void;
  onCancel: () => void;
}

const RootCauseIdentification: React.FC<RootCauseProps> = ({
  problem,
  updateProblem,
  onComplete,
  onCancel,
}) => {
  const [rootCause, setRootCause] = useState(problem.rootCause || '');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleProceed = () => {
    if (!rootCause.trim()) return;
    updateProblem({ rootCause });
    onComplete();
  };

  const toggleExpand = () => setIsExpanded(!isExpanded);

  return (
    <div className="root-cause">
      <div className="controls-section">
        <button onClick={onCancel} className="cancel-button">
          Cancel
        </button>
      </div>

      <h2>Root Cause Identification</h2>
      <p>Review your 5 Whys analysis and identify the underlying root cause.</p>

      <div className="chain-section">
        <h3>5 Whys Chain</h3>
        <div className="chain">
          <div className="chain-item problem">
            <strong>Problem:</strong> {problem.statement || 'Not specified'}
          </div>
          {(problem.whys || []).map((why) => (
            <div key={why.step} className="chain-item">
              <span className="why-prefix">Why {why.step}:</span> <span className="why-answer">{why.answer}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="root-input-section">
        <h3>Root Cause</h3>
        <div className="entry-wrapper">
          <textarea
            value={rootCause}
            onChange={(e) => setRootCause(e.target.value)}
            placeholder="Summarize the root cause based on the analysis above. This is the fundamental reason behind the problem."
            rows={isExpanded ? 8 : 4}
            className="root-input"
          />
          <button onClick={toggleExpand} className="expand-toggle" aria-label={isExpanded ? 'Collapse' : 'Expand'}>
            {isExpanded ? '−' : '+'}
          </button>
        </div>
      </div>

      <div className="controls-section">
        <button
          onClick={handleProceed}
          disabled={!rootCause.trim()}
          className="proceed-button"
        >
          Proceed to Action Plan
        </button>
      </div>
    </div>
  );
};

export default RootCauseIdentification;