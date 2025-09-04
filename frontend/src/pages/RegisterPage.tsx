import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import axios from 'axios';
import Pagination from '../components/Pagination';
import { User } from '../interfaces/User.interface';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);
  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchUsers = (page: number = 1) => {
    setIsLoading(true);
    axios.get<UserResponse>(`http://localhost:3000/users?page=${page}&limit=10`)
  .then((response: any) => {
        setUsers(response.data.users);
        setTotalPages(response.data.pages);
        setTotalUsers(response.data.total);
        setIsLoading(false);
      })
  .catch((error: any) => {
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

    console.log('Sending data to backend:', { name: username, email });

    axios.post('http://localhost:3000/users', { name: username, email, password })
      .then((response: any) => {
        console.log('Success response:', response.data);
        setMessage('Profil créé avec succès!');

        login({
          id: response.data.id || response.data.user?.id || '',
          name: response.data.name || response.data.user?.name || username,
          email: response.data.email || response.data.user?.email || email,
          password: '',
        });
        setUsername('');
        setEmail('');
        setPassword('');
        fetchUsers(currentPage);
        setTimeout(() => {
          navigate('/HomePage');
        }, 1000);
      })
  .catch((error: any) => {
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
  .catch((error: any) => {
        console.error('Erreur lors de la suppression de l\'utilisateur:', error);
        setMessage('Erreur lors de la suppression de l\'utilisateur');
        setIsError(true);
      });
  };

  return (
    <div className="register-page-container">
      <div className="register-form-section">
  <h2>Sign Up</h2>
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              placeholder="Enter your username"
              value={username}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter a new password"
              value={password}
              security={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="submit-btn">Sign Up</button>
        </form>

        {message && (
          <div className={`message ${isError ? 'error' : 'success'}`}>
            {message
              .replace('Profil créé avec succès!', 'Profile created successfully!')
              .replace('Erreur', 'Error')
              .replace('Erreur lors de la création du profil', 'Error while creating profile')
              .replace('Cet email est déjà utilisé', 'This email is already used')
              .replace('Le serveur ne répond pas. Vérifiez que le backend est en cours d\'exécution.', 'The server is not responding. Make sure the backend is running.')
              .replace('Utilisateur supprimé avec succès! Retour à la page précédente.', 'User deleted successfully! Back to previous page.')
              .replace('Utilisateur supprimé avec succès!', 'User deleted successfully!')
              .replace('Erreur lors de la suppression de l\'utilisateur', 'Error while deleting user')
              .replace('Aucun utilisateur trouvé', 'No users found')
              .replace('Chargement...', 'Loading...')
              .replace('Liste des utilisateurs', 'User List')
              .replace('utilisateur', 'user')
              .replace('au total', 'in total')
            }
          </div>
        )}
      </div>

      <div className="users-container">
  <h2>User List</h2>
        {isLoading ? (
          <p className="loading">Loading...</p>
        ) : users.length === 0 ? (
          <p className="no-users">No users found</p>
        ) : (
          <>
            <div className="users-count">
              {totalUsers} user{totalUsers > 1 ? 's' : ''} in total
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
                    onClick={() => handleDeleteUser(user.id)}
                  >
                    Delete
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
