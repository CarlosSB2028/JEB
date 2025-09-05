import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import axios from 'axios';

const FirstConnexionPage = () => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);
    setIsLoading(true);

    try {
      const emailTrim = email.trim();
      interface UserResponse {
        id: string;
        [key: string]: any;
      }
      const getRes = await axios.get<UserResponse>(`http://localhost:3000/users/email/${emailTrim}`);
      const found = getRes.data;

      if (!found || !found.id) {
        setIsError(true);
        setMessage('No user found with that email.');
        return;
      }

      const payload = { password };
      await axios.put(`http://localhost:3000/users/${found.id}`, payload);

      setMessage('Initial password set successfully.');
      setEmail('');
      setPassword('');
      setIsError(false);
    } catch (error: any) {
      console.error('Error updating password', error);
      setIsError(true);
      if (error.response) {
        if (error.response.status === 404) {
          setMessage('No user found with that email.');
        } else if (error.response.status === 400) {
          setMessage('Account already initialized.');
        } else {
          setMessage(error.response.data?.message || 'Server error');
        }
      } else if (error.request) {
        setMessage('Server not responding. Ensure backend is running.');
      } else {
        setMessage(error.message || 'Unknown error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page-container fade-in">
      <div className="register-form-section">
        <h2>First login</h2>
        <form onSubmit={handleSubmit} className="register-form">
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
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? 'Registering...' : 'Submit'}
          </button>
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
