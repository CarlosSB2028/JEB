import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import axios from 'axios';
import '../../SCSS/RegisterPage.scss';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    if (!username || !password) {
      setIsError(true);
      setMessage('Username/email and password are required.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:3000/auth/login', {
        identifier: username,
        password: password,
      });
      const user = (response.data as any).user || {};
      login({
        id: user.id || '',
        name: user.name || username,
        email: user.email || '',
        password: '',
        role: user.role || '',
        founderId: user.founderId || '',
        investorId: user.investorId || '',
      });
      setMessage('Sign in successful!');
      setTimeout(() => {
        navigate('/HomePage');
      }, 1000);
    } catch (error: any) {
      setIsError(true);
      if (error.response && error.response.status === 401) {
        setMessage('Incorrect username or password.');
      } else {
        setMessage('Error during sign in.');
      }
    }
  };

  return (
    <div className="register-page-container">
      <div className="register-form-section">
        <h2>Sign In</h2>
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="username">Username or Email</label>
            <input
              type="text"
              id="username"
              placeholder="Enter your username or email"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="submit-btn">Sign In</button>
        </form>
        <div className="first-login-link">
          <button
            type="button"
            className="link-button"
            onClick={() => navigate('/FirstConnexionPage')}
          >
            First login ?
          </button>
        </div>
        {message && (
          <div className={`message ${isError ? 'error' : 'success'}`}>{message}</div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
