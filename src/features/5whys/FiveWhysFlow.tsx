
import React, { useState, useMemo, useEffect } from 'react';
import './FiveWhysFlow.css';
import TreeView from '../../components/TreeView';
import BulletedView from '../../components/BulletedView';
import BulletedTextarea from '../../components/BulletedTextarea';
import { WhyStep } from '../../types';

interface FiveWhysProps {
  problem: Partial<{ statement: string; whys: WhyStep[] }>;
  updateProblem: (updates: Partial<any>) => void;
  onComplete: () => void;
  onCancel: () => void;
  showTree: boolean;
  onToggleTree: (show: boolean) => void;
}

const FiveWhysFlow: React.FC<FiveWhysProps> = ({
  problem,
  updateProblem,
  onComplete,
  onCancel,
  showTree,
  onToggleTree,
}) => {
  const [localStatement, setLocalStatement] = useState(problem.statement || '');
  const [whys, setWhys] = useState<WhyStep[]>(() => {
    const existingWhys = problem.whys || [];
    const fullWhys: WhyStep[] = [];
    for (let i = 1; i <= 5; i++) {
      const existing = existingWhys.find(w => w.step === i);
      fullWhys.push(existing || { step: i, answer: '' });
    }
    return fullWhys;
  });
  const [currentStep, setCurrentStep] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  // Guidance questions/hints
  const guidance = [
    { question: 'What is the problem?', hint: 'Describe the issue clearly and specifically, focusing on observable facts.' },
    { question: 'Why did that happen? (Immediate cause)', hint: 'What was the direct reason or trigger for the problem?' },
    { question: 'Why did that occur?', hint: 'What conditions or actions led to the immediate cause?' },
    { question: 'Why was that allowed to happen?', hint: 'What systemic or process failures contributed?' },
    { question: 'Why does that keep happening?', hint: 'What deeper organizational or behavioral patterns are at play?' },
    { question: 'Why is that pattern present? (Deepest why)', hint: 'Probe to the ultimate layer of causation to prepare for root cause identification.' }
  ];

  // Initialize current step based on filled fields - only on mount
  useEffect(() => {
    let step = 0;
    if (localStatement.trim()) {
      step = 1;
      let whyFilled = 0;
      while (whyFilled < 5 && whys[whyFilled].answer.trim()) {
        whyFilled++;
        step++;
      }
    }
    if (step > 5) step = 5;
    setCurrentStep(step);
  }, []); // Empty dependency array: runs only once on mount

  // Count completed steps
  const completedSteps = useMemo(() => {
    let count = localStatement.trim() ? 1 : 0;
    whys.forEach(why => {
      if (why.answer.trim()) count++;
    });
    return count;
  }, [localStatement, whys]);

  const totalSteps = 6;
  const progress = (completedSteps / totalSteps) * 100;

  const filledWhysCount = whys.filter(w => w.answer.trim()).length;
  const historyWhyCount = filledWhysCount === 5 ? 5 : (currentStep > 0 ? currentStep - 1 : 0);

  // Update statement
  const updateStatement = (text: string) => {
    setLocalStatement(text);
    updateProblem({ statement: text });
  };

  // Update why answer
  const updateWhy = (step: number, text: string) => {
    const index = step - 1;
    const newWhys = [...whys];
    newWhys[index] = { ...newWhys[index], answer: text };
    setWhys(newWhys);
    updateProblem({ whys: newWhys });
  };

  const treeWhys = whys.filter(w => w.answer.trim());

  const isCurrentFilled = currentStep === 0 
    ? localStatement.trim() 
    : !!whys[currentStep - 1]?.answer?.trim();

  const handleNext = () => {
    if (!isCurrentFilled) return;
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    if (localStatement.trim() && whys.every(w => w.answer.trim())) {
      onComplete();
    }
  };

  const toggleTree = () => onToggleTree(!showTree);

  const onInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (currentStep === 0) {
      updateStatement(text);
    } else {
      updateWhy(currentStep, text);
    }
  };

  const currentValue = currentStep === 0 ? localStatement : whys[currentStep - 1]?.answer || '';
  const currentPlaceholder = currentStep === 0 
    ? "Enter the problem statement..." 
    : `Your answer to Why ${currentStep}...`;
  const baseRows = currentStep === 0 ? 3 : 2;
  const rows = isExpanded ? 8 : baseRows;

  const toggleExpand = () => setIsExpanded(!isExpanded);

  const showCurrentStep = true;

  const nextButtonText = currentStep < 5 
    ? 'Next' 
    : 'Complete 5 Whys Analysis & Proceed to Root Cause';

  const renderCurrentInput = () => {
    if (currentStep === 0) {
      return (
        <textarea
          value={currentValue}
          onChange={onInputChange}
          placeholder={currentPlaceholder}
          className="entry-field"
          rows={rows}
        />
      );
    } else {
      return (
        <BulletedTextarea
          value={currentValue}
          onChange={onInputChange}
          placeholder={currentPlaceholder}
          className="entry-field"
          rows={rows}
        />
      );
    }
  };

  return (
    <div className="five-whys-form">
      <div className="header-section">
        <h2>5 Whys Analysis Form</h2>
        <p className="subtitle">Fill in each section to uncover the root cause. All fields are editable at any time.</p>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          />
          <div className="progress-labels">
            {guidance.map((g, i) => {
              const isCompleted = i < currentStep && (
                i === 0 ? localStatement.trim() : whys[i - 1]?.answer?.trim()
              );
              const isActive = i === currentStep;
              return (
                <span 
                  key={i} 
                  className={`label ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                >
                  {i === 0 ? 'Problem' : `Why ${i}`}
                </span>
              );
            })}
          </div>
        </div>
        <button onClick={toggleTree} className="tree-toggle" disabled={filledWhysCount < 2}>
          {showTree ? 'Hide Visual Tree' : 'Show Visual Tree'}
        </button>
      </div>

      <div className="form-container">
        <div className="chain-history">
          {currentStep > 0 && (
            <div className={`log-item problem-log ${!localStatement.trim() ? 'empty' : ''}`}>
              <h4>{guidance[0].question}</h4>
              <p>{localStatement.trim() || '—'}</p>
            </div>
          )}
          {whys.slice(0, historyWhyCount).map((why, idx) => {
            const stepNum = idx + 1;
            return (
              <div key={why.step} className="log-item">
                <h4>{guidance[stepNum].question}</h4>
                <BulletedView text={why.answer} className="log-answer" />
              </div>
            );
          })}
        </div>

        {showCurrentStep && (
          <div className="current-step">
            <div className="question-header">
              <h3>{guidance[currentStep].question}</h3>
              <span className={`step-indicator completed-${isCurrentFilled}`}>
                Step {currentStep + 1}/6
              </span>
            </div>
            <div className="hint">{guidance[currentStep].hint}</div>
            <div className="entry-wrapper">
              {renderCurrentInput()}
              <button onClick={toggleExpand} className="expand-toggle" aria-label={isExpanded ? 'Collapse' : 'Expand'}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="controls-section">
        <div className="left-controls">
          {currentStep > 0 && (
            <button onClick={handlePrev} className="prev-button">
              Previous
            </button>
          )}
          <button onClick={onCancel} className="cancel-button">
            Cancel
          </button>
        </div>
        <button
          onClick={handleNext}
          disabled={!isCurrentFilled}
          className="next-button"
        >
          {nextButtonText}
        </button>
      </div>

      {showTree && treeWhys.length > 0 && (
        <div className="tree-section">
          <TreeView whys={treeWhys} problem={localStatement} />
        </div>
      )}
    </div>
  );
};

export default FiveWhysFlow;
