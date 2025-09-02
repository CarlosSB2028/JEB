import React, { useState, FormEvent, ChangeEvent } from 'react';
import axios from 'axios';

const RegisterPage = () => {
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    console.log('Sending data to backend:', { name: username, email });

    axios.post('http://localhost:3000/users', { name: username, email })
      .then(response => {
        console.log('Success response:', response.data);
        setMessage('Profil créé avec succès!');
        setUsername('');
        setEmail('');
      })
      .catch(error => {
        setIsError(true);
        console.error('Error details:', error);

        if (error.response) {
          console.error('Error response:', error.response.data);
          console.error('Error status:', error.response.status);
          setMessage(`Erreur: ${error.response.data.message || 'Erreur lors de la création du profil'}`);
        } else if (error.request) {
          console.error('Error request:', error.request);
          setMessage('Erreur: Le serveur ne répond pas. Vérifiez que le backend est en cours d\'exécution.');
        } else {
          console.error('Error message:', error.message);
          setMessage(`Erreur: ${error.message}`);
        }
      });
  };

  return (
    <div className="register-container">
      <form onSubmit={handleSubmit} className="register-form">
        <div className="form-group">
          <label htmlFor="username">Nom d'utilisateur</label>
          <input
            type="text"
            id="username"
            placeholder="Entrez votre nom d'utilisateur"
            value={username}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Adresse email</label>
          <input
            type="email"
            id="email"
            placeholder="Entrez votre adresse email"
            value={email}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="submit-btn">ADD</button>
      </form>

      {message && (
        <div className={`message ${isError ? 'error' : 'success'}`}>
          {message}
        </div>
      )}
    </div>
  );
};

export default RegisterPage;
