
import React, { useState } from 'react';
import './Sidebar.css';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const menuItems = [
    { id: 'home', label: 'Home', icon: '🏠', description: 'Dashboard overview' },
    { id: '5whys', label: '5 Whys', icon: '🔍', description: 'Problem analysis' },
    { id: 'history', label: 'History', icon: '📚', description: 'Past sessions' },
    { id: 'journal', label: 'Journal', icon: '📝', description: 'Daily reflections' },
  ];

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
    setIsHovered(false); // Reset hover when toggling
  };

  const handleMouseEnter = () => {
    if (isCollapsed) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (isCollapsed) {
      setIsHovered(false);
    }
  };

  const isExpanded = !isCollapsed || isHovered;

  return (
    <nav 
      className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="sidebar-header">
        <div className="logo-section">
          <h2 className={`logo ${isExpanded ? '' : 'hidden'}`}>5 Whys</h2>
          <button 
            onClick={toggleCollapse} 
            className="collapse-toggle" 
            aria-label="Toggle sidebar"
          >
            <span className="toggle-icon">◀</span>
            <div className="toggle-tooltip">
              {isCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
            </div>
          </button>
        </div>
      </div>
      <ul className="menu">
        {menuItems.map(item => {
          const isActive = currentView === item.id;
          const isItemHovered = hoveredItem === item.id;
          return (
            <li key={item.id} className={`menu-item ${isActive ? 'active' : ''}`}>
              <button 
                onClick={() => onNavigate(item.id)} 
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`menu-button ${isItemHovered ? 'hovered' : ''}`}
                aria-label={item.label}
              >
                <span className="icon">{item.icon}</span>
                <span className={`label ${isExpanded ? 'visible' : 'hidden'}`}>
                  {item.label}
                </span>
                {isActive && <span className="active-indicator"></span>}
                {!isExpanded && isItemHovered && (
                  <div className="tooltip">
                    {item.description}
                  </div>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={`sidebar-footer ${isExpanded ? 'visible' : 'hidden'}`}>
        <div className="footer-info">
          <p>Modern Navigation</p>
          <small>Version 2.0</small>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;
