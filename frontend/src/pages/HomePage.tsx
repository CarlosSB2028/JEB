import React from 'react';
import jebLogo from '../assets/logo.png';
import ApiResourceButton from '../components/ApiResourceButton';

const HomePage = () => {
  return (
    <div className="homepage-container">
      <img src={jebLogo} alt="JEB Incubator Logo" className="homepage-logo"/>
      <div className="homepage-slogan">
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
