
import React, { useState, useEffect } from 'react';
import './Journal.css';
import { Problem } from '../../types';
import BulletedView from '../../components/BulletedView';
import BulletedTextarea from '../../components/BulletedTextarea';

interface JournalProps {
  problems: Problem[];
  onSave: (entry: Problem) => void;
  onDelete: (id: string) => void;
}

const Journal: React.FC<JournalProps> = ({ problems, onSave, onDelete }) => {
  const [newEntry, setNewEntry] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [randomQuote, setRandomQuote] = useState('');

  useEffect(() => {
    const quotes = [
      "Journaling is a way to capture the chaos of your mind and make sense of it.",
      "The act of writing is the act of discovering what you believe.",
      "Reflection turns experience into insight."
    ];
    setRandomQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  const handleSave = async () => {
    if (newEntry.trim()) {
      const entry: Problem = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        statement: `Journal Entry - ${new Date().toLocaleDateString()}`,
        whys: [],
        rootCause: '',
        actions: [],
        reflection: { 
          learned: newEntry, 
          prevent: '' 
        }
      };
      await onSave(entry);
      setNewEntry('');
      setIsExpanded(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleDelete = (id: string) => {
    onDelete(id);
  };

  const toggleExpand = () => setIsExpanded(!isExpanded);

  // Use problems as journal entries, filter recent ones
  const journalEntries = problems
    .filter(p => p.whys.length === 0) // Assume journal entries have no whys
    .slice(-5)
    .reverse();

  // Weekly stats
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekCount = journalEntries.filter(p => new Date(p.date) > weekAgo).length;

  const today = new Date().toISOString().split('T')[0];
  const todayEntry = journalEntries.find(p => new Date(p.date).toISOString().split('T')[0] === today);

  return (
    <div className="journal">
      <h2>Daily Journal</h2>
      <div className="quote">{randomQuote}</div>

      <div className="today-section">
        <h3>Today's Entry</h3>
        {showSuccess && <div className="success-message">Entry saved successfully!</div>}
        {todayEntry ? (
          <div className="entry-item">
            <button 
              onClick={() => handleDelete(todayEntry.id)} 
              className="delete-entry-button"
              aria-label="Delete today's entry"
            >
              ×
            </button>
            <BulletedView 
              text={todayEntry.reflection?.learned || todayEntry.statement} 
              className="entry-text" 
            />
            <span className="entry-date">Today</span>
          </div>
        ) : (
          <div className="new-entry">
            <div className="entry-wrapper">
              <BulletedTextarea
                value={newEntry}
                onChange={(e) => setNewEntry(e.target.value)}
                placeholder="What’s on your mind today? Use bullets with Enter (no Shift)..."
                rows={isExpanded ? 10 : 4}
                className="entry-input"
              />
              <button 
                onClick={toggleExpand} 
                className="expand-toggle" 
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
            <button 
              onClick={handleSave} 
              disabled={!newEntry.trim()} 
              className="save-entry-button"
            >
              Save Today's Entry
            </button>
          </div>
        )}
      </div>

      {journalEntries.length > 1 && (
        <div className="entries">
          <h3>Recent Entries ({journalEntries.length - (todayEntry ? 1 : 0)})</h3>
          {journalEntries
            .filter(entry => !todayEntry || entry.id !== todayEntry.id)
            .map(entry => (
              <div key={entry.id} className="entry-item">
                <BulletedView 
                  text={entry.reflection?.learned || entry.statement} 
                  className="entry-text" 
                />
                <span className="entry-date">
                  {new Date(entry.date).toLocaleDateString()}
                </span>
              </div>
            ))}
          {journalEntries.length === 0 && (
            <div className="empty-message">
              No previous journal entries. Start writing today!
            </div>
          )}
        </div>
      )}

      <div className="weekly-stats">
        <h3>Weekly Summary</h3>
        <div className="stat-number">{thisWeekCount}</div>
        <p>entries this week. Keep the streak going!</p>
      </div>
    </div>
  );
};

export default Journal;
