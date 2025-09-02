import React from 'react';
import jebLogo from '../assets/logo.png';

const HomePage = () => {
  return (
    <div className="homepage-container">
      <img src={jebLogo} alt="JEB Incubator Logo" className="homepage-logo"/>
      <div className="homepage-slogan">
        Where ideas meet opportunities
      </div>
      <h1>Page d'accueil</h1>
      <p>Bienvenue sur la page d'accueil de Survivor</p>
    </div>
  );
};

export default HomePage;
