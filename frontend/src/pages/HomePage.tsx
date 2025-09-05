
import React from 'react';
import jebLogo from '../assets/logo.png';

import Card from '../components/Card';

const cardsData = [
  {
    title: 'Projects',
    icon: <i className="fa-solid fa-folder"></i>,
    description: 'Discover our innovative projects and follow their progress.'
  },
  {
    title: 'News',
    icon: <i className="fa-solid fa-newspaper"></i>,
    description: 'Stay informed about the latest news and announcements.'
  },
  {
    title: 'Events',
    icon: <i className="fa-solid fa-calendar-days"></i>,
    description: 'Participate in our upcoming events and workshops.'
  },
  {
    title: 'Advanced search',
    icon: <i className="fa-solid fa-magnifying-glass"></i>,
    description: 'Explore our research work and publications.'
  },
  {
    title: 'About Us',
    icon: <i className="fa-solid fa-circle-info"></i>,
    description: 'Learn more about our team and mission.'
  }
];

const HomePage = () => {
  return (
    <div className="fade-in">
      <div className="homepage-container">
        <img src={jebLogo} alt="JEB Incubator Logo" className="homepage-logo"/>
        <div className="homepage-slogan">
          Where ideas meet opportunities
        </div>
      </div>
      <div className="homepage-navigation">
        <h2>Navigation</h2>
        <div className="homepage-cards-grid">
          {cardsData.map((card, idx) => (
            <Card key={idx} title={card.title} icon={card.icon} description={card.description} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
