import React, { useRef, forwardRef, useImperativeHandle } from 'react';

interface BulletedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

const BulletedTextarea = forwardRef<HTMLTextAreaElement, BulletedTextareaProps>(( 
  { 
    value, 
    onChange, 
    ...props 
  }, 
  ref
) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart || 0;
      const end = textarea.selectionEnd || 0;
      const before = value.substring(0, start);
      const after = value.substring(end);
      const newValue = before + '\n• ' + after;
      onChange({
        target: {
          value: newValue,
        } as HTMLTextAreaElement,
      } as React.ChangeEvent<HTMLTextAreaElement>);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          const newStart = start + 3;
          textareaRef.current.selectionStart = newStart;
          textareaRef.current.selectionEnd = newStart;
          textareaRef.current.focus();
        }
      });
    }
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
});

export default BulletedTextarea;
