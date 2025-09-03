
import React from 'react';
import jebLogo from '../assets/logo.png';
import ApiResourceButton from '../components/ApiResourceButton';
import Card from '../components/Card';

const cardsData = [
  {
    title: 'Projects',
    icon: '📁',
    description: 'Discover our innovative projects and follow their progress.'
  },
  {
    title: 'News',
    icon: '📰',
    description: 'Stay informed about the latest news and announcements.'
  },
  {
    title: 'Events',
    icon: '🎉',
    description: 'Participate in our upcoming events and workshops.'
  },
  {
    title: 'Advanced search',
    icon: '🔍',
    description: 'Explore our research work and publications.'
  },
  {
    title: 'About Us',
    icon: 'ℹ️',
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
        {/* <ApiResourceButton endpoint="/data" buttonText="Récupérer les users" modalTitle="Données users" />
        <ApiResourceButton endpoint="/investors" buttonText="Récupérer les investors" modalTitle="Données investisseurs" />
        <ApiResourceButton endpoint="/startups" buttonText="Récupérer les startups" modalTitle="Données startups" />
        <ApiResourceButton endpoint="/partners" buttonText="Récupérer les partners" modalTitle="Données partners" />
        <ApiResourceButton endpoint="/news" buttonText="Récupérer les news" modalTitle="Données news" />
        <ApiResourceButton endpoint="/events" buttonText="Récupérer les events" modalTitle="Données events" /> */}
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
