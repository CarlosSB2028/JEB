import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import axios from 'axios';

const FirstConnexionPage = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);


  useEffect(() => {
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    const targetEmail = email.trim().toLowerCase();
    const found = users.find(u => u.email.toLowerCase() === targetEmail);
    if (!found) {
      setIsError(true);
      setMessage('Aucun utilisateur trouvé avec cet email.');
      return;
    }

    try {
      const payload = { password };
      await axios.put(`http://localhost:3000/users/${found.id}`, payload);
      setMessage('Mot de passe initial enregistré avec succès.');
      setEmail('');
      setPassword('');
      setIsError(false);
    } catch (error: any) {
      console.error('Erreur mise à jour mot de passe', error);
      setIsError(true);
      if (error.response) {
        setMessage(error.response.data?.message || 'Erreur côté serveur');
      } else if (error.request) {
        setMessage('Le serveur ne répond pas. Vérifiez que le backend est démarré.');
      } else {
        setMessage(error.message || 'Erreur inconnue');
      }
    }
  };

  return (
    <div className="register-page-container fade-in">
      <div className="register-form-section">
        <h2>Première connexion</h2>
        <form onSubmit={handleSubmit} className="register-form">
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

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              placeholder="Entrez un nouveau mot de passe"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="submit-btn">Envoyer</button>
        </form>

        {message && (
          <div className={`message ${isError ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default FirstConnexionPage;
