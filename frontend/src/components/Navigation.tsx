import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import '../../SCSS/index.scss';

const Navigation = () => {
  const [isDarkTheme, setIsDarkTheme] = useState(false);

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
        <li className="nav-item">
          <NavLink to="/HomePage" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-house"></i>
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/RegisterPage" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-file"></i>
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/Page3" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-phone"></i>
          </NavLink>
        </li>
      </ul>
      <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
        <i className={isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
      </button>
    </nav>
  );
};

export default Navigation;
