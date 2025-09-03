import React from 'react';

interface CardProps {
  title: string;
  icon: string;
  description: string;
}

const Card: React.FC<CardProps> = ({ title, icon, description }) => (
  <div className="homepage-card">
    <div className="homepage-card-icon">{icon}</div>
    <h3 className="homepage-card-title">{title}</h3>
    <p className="homepage-card-desc">{description}</p>
  </div>
);

export default Card;
