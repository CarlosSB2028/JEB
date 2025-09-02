import React from 'react';
import jebLogo from '../assets/logo.png';

const HomePage = () => {
  return (
    <div style={{ textAlign: 'center' }}>
      <img src={jebLogo} alt="JEB Incubator Logo" style={{ maxWidth: '200px', margin: '2rem auto', display: 'block' }} />
      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#444' }}>
        Where ideas meet opportunities
      </div>
      <h1>Page d'accueil</h1>
      <p>Bienvenue sur la page d'accueil de Survivor</p>
    </div>
  );
};

export default HomePage;
