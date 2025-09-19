
import React, { useState, useRef, useCallback, useEffect } from 'react';
import './ActionPlan.css';
import BulletedTextarea from '../../components/BulletedTextarea';
import BulletedView from '../../components/BulletedView';
import { Action } from '../../types';

interface ActionPlanProps {
  problem: Partial<{ rootCause: string; actions: Action[] }>;
  updateProblem: (updates: Partial<any>) => void;
  onComplete: (actions: Action[]) => void;
  onCancel: () => void;
}

const ActionPlan: React.FC<ActionPlanProps> = ({ problem, updateProblem, onComplete, onCancel }) => {
  const [actions, setActions] = useState<Action[]>(problem.actions || []);
  const [newAction, setNewAction] = useState<Action>({ step: '', priority: 'Medium', deadline: '', notes: '' });
  const [notesExpanded, setNotesExpanded] = useState(false);
  const notesTextareaRef = useRef<HTMLTextAreaElement>(null);

  const resizeNotesTextarea = useCallback(() => {
    const textarea = notesTextareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = notesExpanded ? 400 : 250; // px limits
      const newHeight = Math.min(scrollHeight, maxHeight);
      textarea.style.height = `${newHeight}px`;
    }
  }, [notesExpanded]);

  const handleNotesChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewAction(prev => ({ ...prev, notes: e.target.value }));
    resizeNotesTextarea();
  }, [resizeNotesTextarea]);

  useEffect(() => {
    resizeNotesTextarea();
  }, [newAction.notes, notesExpanded, resizeNotesTextarea]);

  const addAction = () => {
    if (newAction.step.trim()) {
      const actionList = [...actions, { ...newAction, id: Date.now().toString() }];
      setActions(actionList);
      updateProblem({ actions: actionList });
      setNewAction({ step: '', priority: 'Medium', deadline: '', notes: '' });
      setNotesExpanded(false);
      // Reset textarea height
      if (notesTextareaRef.current) {
        notesTextareaRef.current.style.height = 'auto';
      }
    }
  };

  const removeAction = (id: string) => {
    const updated = actions.filter(a => a.id !== id);
    setActions(updated);
    updateProblem({ actions: updated });
  };

  const toggleNotesExpand = () => {
    setNotesExpanded(!notesExpanded);
    // Trigger resize after state update
    setTimeout(resizeNotesTextarea, 0);
  };

  const priorities = ['Low', 'Medium', 'High', 'Critical'];

  return (
    <div className="action-plan">
      <div className="header-section">
        <div className="controls-section">
          <button onClick={onCancel} className="cancel-button">
            Cancel
          </button>
        </div>
        <h2>Action Plan Builder</h2>
        <div className="root-cause-card">
          <div className="root-cause-icon">🎯</div>
          <div className="root-cause-content">
            <span className="root-cause-label">Root Cause</span>
            <p>{problem.rootCause || 'Not yet identified'}</p>
          </div>
        </div>
      </div>

      <div className="add-action-section">
        <h3>Add New Action</h3>
        <form className="add-action-form" onSubmit={(e) => { e.preventDefault(); addAction(); }}>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="action-step" className="field-label">Action Step</label>
              <input
                id="action-step"
                type="text"
                placeholder="Describe the action step (e.g., Implement training program)"
                value={newAction.step}
                onChange={(e) => setNewAction({ ...newAction, step: e.target.value })}
                className="action-input step-input"
              />
            </div>
            <div className="form-field">
              <label htmlFor="action-priority" className="field-label">Priority</label>
              <select
                id="action-priority"
                value={newAction.priority}
                onChange={(e) => setNewAction({ ...newAction, priority: e.target.value as 'Low' | 'Medium' | 'High' | 'Critical' })}
                className="action-select"
              >
                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-field full-width">
              <label htmlFor="action-deadline" className="field-label">Deadline</label>
              <input
                id="action-deadline"
                type="date"
                value={newAction.deadline}
                onChange={(e) => setNewAction({ ...newAction, deadline: e.target.value })}
                className="action-input deadline-input"
              />
            </div>
            <div className="form-field full-width">
              <label htmlFor="action-notes" className="field-label">Notes (Optional)</label>
              <div className="entry-wrapper">
                <BulletedTextarea
                  ref={notesTextareaRef}
                  id="action-notes"
                  placeholder="Additional notes or details..."
                  value={newAction.notes}
                  onChange={handleNotesChange}
                  className="action-textarea"
                />
                <button 
                  type="button"
                  onClick={toggleNotesExpand} 
                  className="expand-toggle" 
                  aria-label={notesExpanded ? 'Collapse notes' : 'Expand notes'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          </div>
          <button 
            type="submit" 
            className="add-action-button" 
            disabled={!newAction.step.trim()}
          >
            Add Action
          </button>
        </form>
      </div>

      <div className="actions-section">
        <h3>Action Items ({actions.length})</h3>
        {actions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>No actions planned yet. Start by adding the first one above to address the root cause.</p>
          </div>
        ) : (
          <div className="actions-grid">
            {actions.map((action, index) => (
              <div key={action.id} className="action-card">
                <div className="action-header">
                  <div className={`priority-badge priority-${action.priority.toLowerCase()}`}>
                    {action.priority}
                  </div>
                  <button onClick={() => removeAction(action.id!)} className="remove-action-button">
                    ×
                  </button>
                </div>
                <div className="action-content">
                  <h4 className="action-step">{index + 1}. {action.step}</h4>
                  {action.deadline && (
                    <div className="action-meta-item">
                      <span className="meta-label">Due:</span>
                      <span className="meta-value">{new Date(action.deadline).toLocaleDateString()}</span>
                    </div>
                  )}
                  {action.notes && (
                    <div className="action-meta-item notes">
                      <span className="meta-label">Notes:</span>
                      <div className="meta-value">
                        <BulletedView text={action.notes} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="controls-section">
        <button
          onClick={() => onComplete(actions)}
          disabled={actions.length === 0}
          className="complete-plan-button"
        >
          Proceed to Reflection
        </button>
      </div>
    </div>
  );
};

export default ActionPlan;
