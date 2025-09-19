import React from 'react';
import './Header.css';
import { User } from '../types';

interface HeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  onLogout: () => void;
  currentUser: User | null;
}

const Header: React.FC<HeaderProps> = ({ darkMode, toggleDarkMode, onLogout, currentUser }) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <div className="title-section">
            <h1>5 Whys Solver</h1>
            <p>Unlock root causes with structured analysis</p>
          </div>
        </div>
        <div className="header-center">
          {/* Additional center content could go here if needed */}
        </div>
        <div className="header-right">
          <div className="user-info">
            {currentUser && (
              <span className="username" title={currentUser.email}>
                {currentUser.username}
              </span>
            )}
            <button onClick={toggleDarkMode} className="theme-toggle" aria-label="Toggle dark mode">
              {darkMode ? '🌙' : '☀️'}
            </button>
            <button onClick={onLogout} className="logout-button" aria-label="Logout">
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;