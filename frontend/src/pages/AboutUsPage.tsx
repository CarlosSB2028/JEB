import React from 'react';
import '../../SCSS/AboutUsPage.scss';

const successStories = [
  {
    title: 'EcoTech Solutions',
    description: 'Raised £2M and expanded to 5 countries after joining JEB Incubator.',
    image: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'HealthWave',
    description: 'Disrupted the health sector with AI-powered diagnostics.',
    image: 'https://images.unsplash.com/photo-1531973968078-9bb02785f13d?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'FinStart',
    description: 'Created 200+ jobs and raised £5M in funding.',
    image: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=600&q=80',
  },
];

const AboutUsPage: React.FC = () => (
  <div className="aboutus-page-container fade-in">
    <div className="aboutus-banner">
      <img src="https://jeb-incubator.com/images/logo.png" alt="JEB Incubator Logo" className="aboutus-logo" />
      <h1 className="aboutus-title">About Us</h1>
      <p className="aboutus-slogan">Uniting breakthrough ideas with global capital.</p>
    </div>
    <div className="aboutus-section">
      <h2><i className="fa-solid fa-bullseye"></i> Our Mission</h2>
      <p>
        To cultivate a vibrant ecosystem where entrepreneurs thrive. Through hands-on mentorship, strategic partnerships, and seed investment up to £200k, we turn bold visions into scalable businesses.
      </p>
    </div>
    <div className="aboutus-section">
      <h2><i className="fa-solid fa-rocket"></i> What We Offer</h2>
      <p>
        From product validation to market expansion, JEB provides the critical resources founders need at every stage of the journey. We accelerate early-stage startups by providing funding, expertise, and an unparalleled international network.
      </p>
    </div>
    <div className="aboutus-section">
      <h2><i className="fa-solid fa-globe"></i> Global Reach</h2>
      <p>
        Headquartered in London with hubs in New York, Singapore, and Berlin, our alumni have raised over £500M and created 3,000+ jobs worldwide.
      </p>
    </div>
    <div className="aboutus-section">
      <h2><i className="fa-solid fa-star"></i> Success Stories</h2>
      <div className="aboutus-stories-grid">
        {successStories.map((story, idx) => (
          <div key={idx} className="aboutus-story-card">
            <img src={story.image} alt={story.title} className="aboutus-story-img" />
            <div className="aboutus-story-title">{story.title}</div>
            <div className="aboutus-story-desc">{story.description}</div>
          </div>
        ))}
      </div>
    </div>
    <div className="aboutus-section aboutus-contact">
      <h2><i className="fa-solid fa-envelope"></i> Contact</h2>
      <p>Email: contact@jeb-incubator.com</p>
    </div>
  </div>
);

export default AboutUsPage;
