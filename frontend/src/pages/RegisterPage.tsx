import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import axios from 'axios';
import Pagination from '../components/Pagination';

const RegisterPage = () => {
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [role, setRole] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchUsers = (page: number = 1) => {
    setIsLoading(true);
    axios.get<UserResponse>(`http://localhost:3000/users?page=${page}&limit=10`)
      .then(response => {
        console.log('Response from backend:', response.data);
        if (!response.data || !Array.isArray(response.data)) {
          setUsers([]);
          setTotalPages(1);
          setTotalUsers(0);
        } else {
          setUsers(response.data);
          setTotalPages(response.data.pages);
          setTotalUsers(response.data.total);
        }
        setIsLoading(false);
      })
      .catch(error => {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    axios.post('http://localhost:3000/users', { name: username, email, password, role})
      .then(response => {
        console.log('Success response:', response.data);
        setMessage('Profil créé avec succès!');
        setUsername('');
        setEmail('');
        setPassword('');
        setRole('');
        fetchUsers(currentPage);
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

  const handleDeleteUser = (id: string) => {
    axios.delete(`http://localhost:3000/users/${id}`)
      .then(() => {
        const isLastItemOnPage = users.length === 1;
        const isLastPage = currentPage === totalPages;

        if (isLastItemOnPage && isLastPage && currentPage > 1) {
          setCurrentPage(prevPage => prevPage - 1);
          setMessage('Utilisateur supprimé avec succès! Retour à la page précédente.');
        } else {
          fetchUsers(currentPage);
          setMessage('Utilisateur supprimé avec succès!');
        }

        setIsError(false);
      })
      .catch(error => {
        console.error('Erreur lors de la suppression de l\'utilisateur:', error);
        setMessage('Erreur lors de la suppression de l\'utilisateur');
        setIsError(true);
      });
  };

  return (
  <div className="register-page-container fade-in">
      <div className="register-form-section">
        <h2>Ajouter un utilisateur</h2>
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

          <div className="form-group">
            <label htmlFor="password">Mot de passe</label>
            <input
              type="password"
              id="password"
              placeholder="Entrez un nouveau mot de passe"
              value={password}
              security={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
            />
          </div>

            <div className="form-group">
            <label htmlFor="role">Role</label>
            <select
              id="role"
              value={role}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setRole(e.target.value)}
              required
            >
              <option value="" disabled>Choisissez un rôle</option>
              <option value="founder">Founder</option>
              <option value="investor">Investor</option>
            </select>
            </div>

          <button type="submit" className="submit-btn">Register</button>
        </form>


        {message && (
          <div className={`message ${isError ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="users-container">
        <h2>Liste des utilisateurs</h2>
        {isLoading ? (
          <p className="loading">Chargement...</p>
        ) : users.length === 0 ? (
          <p className="no-users">Aucun utilisateur trouvé</p>
        ) : (
          <>
            <div className="users-count">
              {totalUsers} utilisateur{totalUsers > 1 ? 's' : ''} au total
            </div>
            <ul className="users-list">
              {users.map(user => (
                <li key={user.id} className="user-item">
                  <div className="user-info">
                    <h3>{user.name}</h3>
                    <p>{user.email}</p>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteUser(user.id.toString())}
                  >
                    Supprimer
                  </button>
                </li>
              ))}
            </ul>
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
