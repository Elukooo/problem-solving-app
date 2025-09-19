import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import SuccessModal from './components/SuccessModal';
import Auth from './features/auth/Auth';
import Home from './features/home/Home';
import FiveWhysFlow from './features/5whys/FiveWhysFlow';
import RootCauseIdentification from './features/rootcause/RootCauseIdentification';
import ActionPlan from './features/actionplan/ActionPlan';
import Reflection from './features/reflection/Reflection';
import History from './features/history/History';
import Journal from './features/journal/Journal';
import { Problem } from './types';
import { firebaseAuth, firebaseDB, auth } from './services/firebase';
import { User } from './types';
import { onAuthStateChanged } from 'firebase/auth';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState('home');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [currentProblem, setCurrentProblem] = useState<Partial<Problem>>({});
  const [showTree, setShowTree] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [expandedProblemId, setExpandedProblemId] = useState<string | null>(null);

  useEffect(() => {
    // Set dark theme as default
    document.documentElement.setAttribute('data-theme', 'dark');
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsAuthenticated(true);
        setUserId(user.uid);
        
        try {
          // Load user data from Firestore
          const userData = await firebaseDB.getUserData(user.uid);
          if (userData) {
            setCurrentUser(userData);
          }
          
          // Load problems from Firestore
          const loadedProblems = await firebaseDB.loadProblems(user.uid);
          setProblems(loadedProblems);
          
          // Load dark mode preference from localStorage (could also be in Firestore)
          try {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'light') { // Only change if explicitly set to light
              setDarkMode(false);
              document.documentElement.setAttribute('data-theme', 'light');
            } else {
              // Default to dark theme
              setDarkMode(true);
              document.documentElement.setAttribute('data-theme', 'dark');
            }
          } catch (error) {
            console.error('Failed to load theme:', error);
            // Default to dark theme on error
            setDarkMode(true);
            document.documentElement.setAttribute('data-theme', 'dark');
          }
        } catch (error) {
          console.error('Failed to load user data or problems:', error);
        }
      } else {
        setIsAuthenticated(false);
        setCurrentUser(null);
        setUserId(null);
        setProblems([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Reset expandedProblemId when navigating away from history view
  useEffect(() => {
    if (currentView !== 'history') {
      setExpandedProblemId(null);
    }
  }, [currentView]);

  const handleAuthSuccess = () => {
    // The onAuthStateChanged listener will handle updating the state
  };

  const handleLogout = async () => {
    try {
      await firebaseAuth.signOut();
      setIsAuthenticated(false);
      setCurrentUser(null);
      setCurrentView('home');
      setProblems([]);
      setCurrentProblem({});
      setShowTree(false);
      setUserId(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleDarkMode = async () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    document.documentElement.setAttribute('data-theme', newDarkMode ? 'dark' : 'light');
    try {
      localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  const updateCurrentProblem = (updates: Partial<Problem>) => {
    setCurrentProblem(prev => ({ ...prev, ...updates }));
  };

  const cancelToHome = () => {
    setCurrentProblem({});
    setCurrentView('home');
    setShowTree(false);
  };

  const startNew = () => {
    setCurrentProblem({});
    setCurrentView('5whys');
    setShowTree(false);
  };

  const saveCurrentProblem = async (problem: Problem) => {
    if (!userId) return;
    
    try {
      await firebaseDB.saveProblem(userId, problem);
      
      // Update local state
      let updatedProblems = [...problems];
      const existingIndex = updatedProblems.findIndex(p => p.id === problem.id);
      if (existingIndex !== -1) {
        // Update existing
        updatedProblems[existingIndex] = { ...problem, date: new Date().toISOString() };
      } else {
        // Add new
        updatedProblems = [...updatedProblems, { ...problem, date: new Date().toISOString() }];
      }
      setProblems(updatedProblems);
      
      setSuccessMessage("Problem saved successfully!");
      setCurrentProblem({});
      setCurrentView('home');
      setShowTree(false);
    } catch (error) {
      console.error('Error saving problem:', error);
      setSuccessMessage("Failed to save problem. Please try again.");
    }
  };

  const saveJournalEntry = async (entry: Problem) => {
    if (!userId) return;
    
    try {
      await firebaseDB.saveProblem(userId, entry);
      
      // Update local state
      let updatedProblems = [...problems];
      const existingIndex = updatedProblems.findIndex(p => p.id === entry.id);
      if (existingIndex !== -1) {
        updatedProblems[existingIndex] = { ...entry, date: new Date().toISOString() };
      } else {
        updatedProblems = [...updatedProblems, { ...entry, date: new Date().toISOString() }];
      }
      setProblems(updatedProblems);
      
      setSuccessMessage("Journal entry saved successfully!");
      // Do not reset currentProblem or view for journal
    } catch (error) {
      console.error('Error saving journal entry:', error);
      setSuccessMessage("Failed to save journal entry. Please try again.");
    }
  };

  const deleteProblem = async (id: string) => {
    if (!userId) return;
    
    try {
      await firebaseDB.deleteProblem(userId, id);
      
      // Update local state
      const updatedProblems = problems.filter(p => p.id !== id);
      setProblems(updatedProblems);
    } catch (error) {
      console.error('Error deleting problem:', error);
      setSuccessMessage("Failed to delete problem. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const renderView = () => {
    switch (currentView) {
      case '5whys':
        return (
          <FiveWhysFlow
            problem={currentProblem}
            updateProblem={updateCurrentProblem}
            onComplete={() => setCurrentView('rootcause')}
            onCancel={cancelToHome}
            showTree={showTree}
            onToggleTree={setShowTree}
          />
        );
      case 'rootcause':
        return (
          <RootCauseIdentification
            problem={currentProblem}
            updateProblem={updateCurrentProblem}
            onComplete={() => setCurrentView('actionplan')}
            onCancel={cancelToHome}
          />
        );
      case 'actionplan':
        return (
          <ActionPlan
            problem={currentProblem}
            updateProblem={updateCurrentProblem}
            onComplete={(actions) => {
              updateCurrentProblem({ actions });
              setCurrentView('reflection');
            }}
            onCancel={cancelToHome}
          />
        );
      case 'reflection':
        return (
          <Reflection
            problem={currentProblem}
            updateProblem={updateCurrentProblem}
            onComplete={saveCurrentProblem}
            onCancel={cancelToHome}
          />
        );
      case 'history':
        return <History 
          problems={problems.filter(p => p.whys.length >= 5 && p.rootCause.trim())} 
          onDelete={deleteProblem} 
          initialExpandedProblemId={expandedProblemId || undefined}
        />;
      case 'journal':
        return <Journal problems={problems.filter(p => p.whys.length === 0)} onSave={saveJournalEntry} onDelete={deleteProblem} />;
      default:
        return <Home 
          onStartNew={startNew} 
          problems={problems.filter(p => p.whys.length >= 5 && p.rootCause.trim())} 
          onViewProblem={(problem) => {
            // Set the current problem and navigate to history with the problem expanded
            setCurrentProblem(problem);
            setExpandedProblemId(problem.id); // Set the problem to be expanded
            setCurrentView('history');
          }}
        />;
    }
  };

  const closeSuccessModal = () => {
    setSuccessMessage(null);
  };

  return (
    <div className="app">
      <Header 
        darkMode={darkMode} 
        toggleDarkMode={toggleDarkMode} 
        onLogout={handleLogout} 
        currentUser={currentUser} 
      />
      <div className="main-content">
        <Sidebar currentView={currentView} onNavigate={setCurrentView} />
        <div className="content-area">
          {renderView()}
        </div>
      </div>
      <SuccessModal 
        isOpen={!!successMessage} 
        onClose={closeSuccessModal} 
        message={successMessage || ""} 
      />
    </div>
  );
}

export default App;