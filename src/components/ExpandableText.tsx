
import React, { useState, useEffect, useRef } from 'react';
import './ExpandableText.css';

interface ExpandableTextProps {
  text: string;
  lines?: number;
  className?: string;
}

const ExpandableText: React.FC<ExpandableTextProps> = ({ 
  text, 
  lines = 3, 
  className = '' 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [needsExpansion, setNeedsExpansion] = useState(false);
  const [containerMaxHeight, setContainerMaxHeight] = useState<string>('none');
  const pRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (pRef.current && text.trim()) {
      const element = pRef.current;
      const computedStyle = getComputedStyle(element);
      const lineHeight = parseFloat(computedStyle.lineHeight);
      const targetHeight = lineHeight * lines + parseFloat(computedStyle.paddingTop) + parseFloat(computedStyle.paddingBottom);

      // Temporarily expand to measure full height
      const originalMaxHeight = element.style.maxHeight;
      const originalOverflow = element.style.overflow;
      element.style.maxHeight = 'none';
      element.style.overflow = 'visible';
      const fullHeight = element.scrollHeight;
      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;

      setNeedsExpansion(fullHeight > targetHeight);
      setContainerMaxHeight(isExpanded ? `${fullHeight}px` : `${targetHeight}px`);
    } else {
      setNeedsExpansion(false);
      setContainerMaxHeight('none');
    }
  }, [text, lines, isExpanded]);

  const toggle = () => setIsExpanded(prev => !prev);

  const textClass = needsExpansion ? (isExpanded ? 'expanded' : 'truncated') : '';

  const ariaLabel = isExpanded ? 'Collapse entry' : 'Expand entry';

  return (
    <div className={`expandable-text ${className}`}>
      <p 
        ref={pRef}
        className={`text-content ${textClass}`}
        style={{ 
          maxHeight: needsExpansion ? containerMaxHeight : 'none',
          overflow: isExpanded ? 'visible' : 'hidden'
        }}
      >
        {text}
      </p>
      {needsExpansion && (
        <button 
          onClick={toggle} 
          className={`expand-toggle ${isExpanded ? 'expanded' : ''}`}
          aria-label={ariaLabel}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      )}
    </div>
  );
};

export default ExpandableText;
