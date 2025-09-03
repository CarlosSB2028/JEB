import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import UserList from './UserList';
import UserForm from './UserForm';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import Navigation from './components/Navigation';

// Define the User type and export it for reuse
export interface User {
  id: string;
  name: string;
  email: string;
}

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);

  const handleUserCreated = (newUser: User) => {
    setUsers(prevUsers => [...prevUsers, newUser]);
  };

  return (
    <div>
      <UserForm onUserCreated={handleUserCreated} />
      <UserList />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <main>
          <Routes>
            <Route path="/HomePage" element={<HomePage />} />
            <Route path="/RegisterPage" element={<RegisterPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
