import React from 'react';
import jebLogo from '../assets/logo.png';
import ApiResourceButton from '../components/ApiResourceButton';

const HomePage = () => {
  return (
    <div style={{ textAlign: 'center' }}>
      <img src={jebLogo} alt="JEB Incubator Logo" style={{ maxWidth: '200px', margin: '2rem auto', display: 'block' }} />
      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#444' }}>
        Where ideas meet opportunities
      </div>
      <h1>Page d'accueil</h1>
      <p>Bienvenue sur la page d'accueil de Survivor</p>
  <ApiResourceButton endpoint="/data" buttonText="Récupérer les users" modalTitle="Données users" />
  <ApiResourceButton endpoint="/investors" buttonText="Récupérer les investors" modalTitle="Données investisseurs" />
  <ApiResourceButton endpoint="/startups" buttonText="Récupérer les startups" modalTitle="Données startups" />
  <ApiResourceButton endpoint="/partners" buttonText="Récupérer les partners" modalTitle="Données partners" />
  <ApiResourceButton endpoint="/news" buttonText="Récupérer les news" modalTitle="Données news" />
  <ApiResourceButton endpoint="/events" buttonText="Récupérer les events" modalTitle="Données events" />
    </div>
  );
};

export default HomePage;
