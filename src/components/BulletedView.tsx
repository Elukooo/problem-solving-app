
import React from 'react';
import './BulletedView.css';

interface BulletedViewProps {
  text: string;
  placeholder?: string;
  className?: string;
}

const BulletedView: React.FC<BulletedViewProps> = ({ 
  text, 
  placeholder = '—', 
  className = '' 
}) => {
  if (!text.trim()) {
    return (
      <div className={`bulleted-view ${className}`}>
        <ul className="bulleted-list">
          <li className="placeholder">{placeholder}</li>
        </ul>
      </div>
    );
  }

  const lines = text.split('\n')
    .map(line => line.replace(/^•\s*/g, '').trim())
    .filter(line => line.length > 0);

  return (
    <div className={`bulleted-view ${className}`}>
      <ul className="bulleted-list">
        {lines.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </div>
  );
};

export default BulletedView;
