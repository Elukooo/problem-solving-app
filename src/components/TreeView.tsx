
import React from 'react';
import './TreeView.css';
import BulletedView from './BulletedView';
import { WhyStep } from '../utils/problemStorage';

interface TreeViewProps {
  whys: WhyStep[];
  problem: string;
}

const TreeView: React.FC<TreeViewProps> = ({ whys, problem }) => {
  if (whys.length === 0) return null;

  const renderTree = (startIndex: number, level: number = 0): JSX.Element | null => {
    if (startIndex >= whys.length) return null;
    const step = whys[startIndex];
    return (
      <div className={`tree-node level-${level}`}>
        <div className="node-content">
          <span className="step-number">Why {step.step}?</span>
          <BulletedView text={step.answer} />
        </div>
        <div className="branch">
          {renderTree(startIndex + 1, level + 1)}
        </div>
      </div>
    );
  };

  return (
    <div className="tree-view">
      <div className="tree-root">
        <div className="root-node">
          <strong>Problem:</strong> {problem}
        </div>
        {whys.length > 0 && (
          <div className="branches">
            {renderTree(0)}
          </div>
        )}
      </div>
    </div>
  );
};

export default TreeView;
