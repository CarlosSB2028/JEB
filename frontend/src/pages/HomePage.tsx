import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import jebLogo from '../assets/logo.png';
import { useAuth } from '../AuthContext';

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

const adminCard = {
  title: 'Admin Dashboard',
  icon: <i className="fa-solid fa-lock"></i>,
  description: 'Access administrative tools and manage platform content.'
};

const founderCard = {
  title: 'Founder Dashboard',
  icon: <i className="fa-solid fa-rocket"></i>,
  description: 'Access your founder portal, manage your profile and explore opportunities.'
};

const messagingCard = {
  title: 'Messages',
  icon: <i className="fa-solid fa-message"></i>,
  description: 'Access your messages and conversations.'
};

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { isAdmin, isFounder, displayCards } = useMemo(() => {
    const isAdmin = user?.role === 'admin';
    const isFounder = user?.role === 'founder';
    let cards = [...cardsData];

    if (user) {
      cards = [messagingCard, ...cards];
    }

    if (isAdmin) {
      console.log('Adding admin card at the beginning');
      cards = [adminCard, ...cards];
    }

    if (isFounder) {
      console.log('Adding founder card at the beginning');
      cards = [founderCard, ...cards];
    }

    return { isAdmin, isFounder, displayCards: cards };
  }, [user]);

  return (
    <div className="fade-in">
      <div className="homepage-container">
        <img src={jebLogo} alt="JEB Incubator Logo" className="homepage-logo"/>
        <div className="homepage-slogan">
          Where ideas meet opportunities
        </div>
        {user && (
          <div className="user-info">
            Logged in as: {user.name} {isAdmin ? '(Admin)' : isFounder ? '(Founder)' : ''}
          </div>
        )}
      </div>
      <div className="homepage-navigation">
        <h2>Navigation</h2>
        <div className="homepage-cards-grid">
          {displayCards.map((card, idx) => (
            <Card
              key={idx}
              title={card.title}
              icon={card.icon}
              description={card.description}
              onClick={card.title === 'About Us' ? () => navigate('/about-us') : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
