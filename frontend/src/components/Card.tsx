import React from 'react';
import { useNavigate } from 'react-router-dom';

const Card: React.FC<CardProps> = ({ title, icon, description }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (title === 'Events') {
      navigate('/EventsPage');
    } else if (title === 'News') {
      navigate('/NewsPage');
    } else if (title === 'Projects') {
      navigate('/ProjectsPage');
    }
  };

  return (
    <div
      className="homepage-card"
      onClick={handleClick}
      style={{ cursor: (title === 'Events' || title === 'News') ? 'pointer' : 'default' }}
    >
      <div className="homepage-card-icon">{icon}</div>
      <h3 className="homepage-card-title">{title}</h3>
      <p className="homepage-card-desc">{description}</p>
    </div>
  );
};

export default Card;
