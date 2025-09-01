import React from 'react';
import { Link } from 'react-router-dom';
import '../../SCSS/index.scss';

const Navigation = () => {
  return (
    <nav className="nav-container">
      <ul className="nav-list">
        <li className="nav-item">
          <Link to="/HomePage">HomePage</Link>
        </li>
        <li className="nav-item">
          <Link to="/Page2">Page2</Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navigation;
