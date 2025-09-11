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
      const token = (response.data as any).access_token;

      if (token) {
        localStorage.setItem('token', token);
        try {
          let userData: any = null;
          if (username.includes('@')) {
            const userResponse = await axios.get(`http://localhost:3000/users/email/${encodeURIComponent(username)}`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            userData = userResponse.data;
          } else {
            const userResponse = await axios.get(`http://localhost:3000/users/search/${encodeURIComponent(username)}`, {
              headers: {
                Authorization: `Bearer ${token}`
              }
            });
            if (Array.isArray(userResponse.data) && userResponse.data.length > 0) {
              userData = userResponse.data[0];
            }
          }
          if (userData) {
            login({
              id: userData.id || 1,
              username: userData.username || userData.name || username || "user",
              name: userData.name || "user",
              email: userData.email || username,
              password: '',
              role: userData.role || 'user',
              founderId: userData.founderId || 0,
              investorId: userData.investorId || 0,
              messages: userData.messages || [],
            });
          } else {
            setIsError(true);
            setMessage('User not found after login.');
            return;
          }
        } catch (userError) {
          console.error("Error fetching user details:", userError);
          setIsError(true);
          setMessage('Error fetching user details.');
          return;
        }
      } else {
        console.error('No token received');
        setIsError(true);
        setMessage('Error during login. No token received.');
        return;
      }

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
