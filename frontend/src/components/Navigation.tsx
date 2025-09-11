import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import '../../SCSS/index.scss';

const Navigation = () => {
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkTheme(true);
      document.body.classList.add('dark-theme');
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkTheme) {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    }
    setIsDarkTheme(!isDarkTheme);
  };

  return (
    <nav className="nav-container">
      <ul className="nav-list">
        <li className="nav-item nav-item-text">
          <NavLink to="/HomePage" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-house"></i>
            <p>Home</p>
          </NavLink>
        </li>
        {!user && (
          <>
            <li className="nav-item nav-item-text">
              <NavLink to="/LoginPage" className={({ isActive }) => isActive ? 'active' : ''}>
                <p>Sign In</p>
              </NavLink>
            </li>
            <li className="nav-item nav-item-text">
              <NavLink to="/RegisterPage" className={({ isActive }) => isActive ? 'active' : ''}>
                <p>Sign Up</p>
              </NavLink>
            </li>
          </>
        )}
      </ul>
      {user ? (
        <div className="nav-user-actions">
          <button
            type="button"
            className="logout-btn"
            onClick={() => {
              logout();
              navigate('/HomePage');
            }}
            onMouseDown={e => e.preventDefault()}
          >
            <p>Disconnect</p>
          </button>
          <span className="welcome-btn">Welcome, {user.name} !</span>
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
            <i className={isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
          </button>
        </div>
      ) : (
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
          <i className={isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
        </button>
      )}
    </nav>
  );
};

export default Navigation;
