import { Problem } from '../types';

// We're now using Firebase for problem storage, so these functions are deprecated
// but kept for backward compatibility or local development

const STORAGE_KEY = 'problems';

// These functions are now handled by Firebase in the App component
// Keeping them as fallbacks for local development or offline mode

export const loadProblems = async (): Promise<Problem[]> => {
  // This function is now handled by Firebase
  // Keeping it for potential local fallback
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data) as any[];
    return parsed.map(p => ({
      ...p,
      reflection: p.reflection || { learned: '', prevent: '' }
    })) as Problem[];
  } catch {
    return [];
  }
};

export const saveProblems = async (problems: Problem[]): Promise<void> => {
  // This function is now handled by Firebase
  // Keeping it for potential local fallback
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(problems));
  } catch (error) {
    console.error('Failed to save problems locally:', error);
  }
};