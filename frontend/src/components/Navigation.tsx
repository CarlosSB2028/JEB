import React from 'react';
import { NavLink } from 'react-router-dom';
import '../../SCSS/index.scss';

const Navigation = () => {
  return (
    <nav className="nav-container">
      <ul className="nav-list">
        <li className="nav-item">
          <NavLink to="/HomePage" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-house"></i>
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/Page2" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-file"></i>
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/Page3" className={({ isActive }) => isActive ? 'active' : ''}>
            <i className="fa-solid fa-phone"></i>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default Navigation;
