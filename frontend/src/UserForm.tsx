import React, { useState, FormEvent, ChangeEvent } from 'react';
import axios from 'axios';

interface User {
  id: string; // Changed from number to string
  name: string;
  email: string;
}

interface UserFormProps {
  onUserCreated: (user: User) => void;
}

const UserForm: React.FC<UserFormProps> = ({ onUserCreated }) => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    axios.post<User>('http://localhost:3000/users', { name, email })
      .then(response => {
        onUserCreated(response.data);
        setName('');
        setEmail('');
      })
      .catch(error => console.error('Error creating user:', error));
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        required
      />
      <button type="submit">Add User</button>
    </form>
  );
};

export default UserForm;