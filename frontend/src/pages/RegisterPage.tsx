import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import axios from 'axios';
import Pagination from '../components/Pagination';
import { User } from '../interfaces/User.interface';
import API from '../api/api';

// Add this hook to fetch startups for founder role
function useStartupOptions() {
  const [options, setOptions] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    fetch('/startups')
      .then(res => res.json())
      .then(startups => {
        setOptions(
          startups.map((s: { id: string, name: string }) => ({
            value: s.id,
            label: s.name,
          }))
        );
      });
  }, []);
  return options;
}

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [name, setName] = useState<string>('');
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
  const [highlightedUserId, setHighlightedUserId] = useState<number | null>(null);

  // Investor fields
  const [legalStatus, setLegalStatus] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [description, setDescription] = useState('');
  const [investorType, setInvestorType] = useState('');
  const [investmentFocus, setInvestmentFocus] = useState('');

  // Founder field
  const [startup_id, setStartupId] = useState('');
  const startupOptions = useStartupOptions();

  const fetchUsers = (page: number = 1) => {
    setIsLoading(true);
    axios.get<User>(`http://localhost:3000/users?page=${page}&limit=10`)
      .then((response) => {
        setUsers(response.data.users || []);
        setTotalPages(response.data.pages || 1);
        setTotalUsers(response.data.total || 0);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Error retrieving users:', error);
        setUsers([]);
        setTotalPages(1);
        setTotalUsers(0);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    try {
      let investorId = null;
      let founderId = null;

      if (role === 'investor') {
        const investorPayload = {
          name: name,
          email: email,
          legal_status: legalStatus || '',
          address: address || '',
          phone: phone || '',
          created_at: createdAt || '',
          description: description || '',
          investor_type: investorType || '',
          investment_focus: investmentFocus || '',
        };
        const res = await axios.post('http://localhost:3000/investors', investorPayload);
        investorId = (res.data as { id: string }).id;
      }

      if (role === 'founder') {
        const founderPayload = {
          name: name,
          startupId: startup_id,
          startup_id: startup_id,
        };
        const res = await axios.post('http://localhost:3000/founders', founderPayload);
        console.log('Founder payload:', founderPayload);
        console.log('Founder created with response:', res.data);
        founderId = (res.data as { id: string }).id;
      }
      let userPayload: any = {
        name: name,
        email,
        password,
        role,
      };
      if (investorId) {
        userPayload.investor_id = investorId;
        userPayload.investorId = investorId;
      }
      if (founderId) {
        userPayload.founder_id = founderId;
        userPayload.founderId = founderId;
      }

      console.log('Creating user with payload:', userPayload);

      const response = await axios.post('http://localhost:3000/users', userPayload);

      setMessage('Profile created successfully!');
      console.log('User created successfully:', response.data);

      const userData = response.data as any;
      login({
        id: userData.id || userData.user?.id || 0,
        name: userData.name || userData.user?.name || name,
        email: userData.email || userData.user?.email || email,
        password: '',
        role: userData.role || userData.user?.role || role || '',
        founderId: userData.founderId || userData.user?.founderId || founderId || 0,
        investorId: userData.investorId || userData.user?.investorId || investorId || 0,
        messages: userData.messages || userData.user?.messages || [],
        username: userData.username || userData.user?.username || '',
      });

      setName('');
      setEmail('');
      setPassword('');
      setRole('');
      setLegalStatus('');
      setAddress('');
      setPhone('');
      setCreatedAt('');
      setDescription('');
      setInvestorType('');
      setInvestmentFocus('');
      setStartupId('');
      setHighlightedUserId(null);
      setCurrentPage(1);
      fetchUsers(1);
      setTimeout(() => {
        navigate('/HomePage');
      }, 1000);
    } catch (error: any) {
      setIsError(true);
      console.error('Error details:', error);

      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Error status:', error.response.status);
        if (
          error.response.data.message &&
          (error.response.data.message.includes('UNIQUE constraint failed: user.email') ||
            error.response.data.message.includes('user.email'))
        ) {
          setMessage('You already have an account with this email. See your information below.');
          const existing = users.find(u => u.email === email);
          if (existing) {
            setHighlightedUserId(existing.id);
          } else {
            fetchUsers(currentPage);
            setTimeout(() => {
              const found = users.find(u => u.email === email);
              if (found) setHighlightedUserId(found.id);
            }, 500);
          }
        } else {
          setMessage(`Error: ${error.response.data.message || 'Error while creating profile'}`);
        }
      } else if (error.request) {
        console.error('Error request:', error.request);
        setMessage('Error: The server is not responding. Make sure the backend is running.');
      } else {
        console.error('Error message:', error.message);
        setMessage(`Error: ${error.message}`);
      }
    }
  };

  const handleDeleteUser = (id: string) => {
    axios.delete(`http://localhost:3000/users/${id}`)
      .then(() => {
        const isLastItemOnPage = users.length === 1;
        const isLastPage = currentPage === totalPages;

        if (isLastItemOnPage && isLastPage && currentPage > 1) {
          setCurrentPage(prevPage => prevPage - 1);
          setMessage('User deleted successfully! Back to previous page.');
        } else {
          fetchUsers(currentPage);
          setMessage('User deleted successfully!');
        }

        setIsError(false);
      })
      .catch((error: any) => {
        console.error('Error while deleting user:', error);
        setMessage('Error while deleting user');
        setIsError(true);
      });
  };

  return (
    <div className="register-page-container fade-in">
      <div className="register-form-section">
        <h2>Sign Up</h2>
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              placeholder="Enter your Name"
              value={name}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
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
              <option value="" disabled>Select a role</option>
              <option value="founder">Founder</option>
              <option value="investor">Investor</option>
            </select>
          </div>

          {/* Show investor fields if role is investor */}
          {role === 'investor' && (
            <>
              <div className="form-group">
                <label htmlFor="legalStatus">Legal Status</label>
                <input
                  type="text"
                  id="legalStatus"
                  value={legalStatus}
                  onChange={e => setLegalStatus(e.target.value)}
                  placeholder="Legal status"
                />
              </div>
              <div className="form-group">
                <label htmlFor="address">Address</label>
                <input
                  type="text"
                  id="address"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Address"
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  type="text"
                  id="phone"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Phone"
                />
              </div>
              <div className="form-group">
                <label htmlFor="createdAt">Created At</label>
                <input
                  type="date"
                  id="createdAt"
                  value={createdAt}
                  onChange={e => setCreatedAt(e.target.value)}
                  placeholder="YYYY-MM-DD"
                />
              </div>
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Description"
                />
              </div>
              <div className="form-group">
                <label htmlFor="investorType">Investor Type</label>
                <input
                  type="text"
                  id="investorType"
                  value={investorType}
                  onChange={e => setInvestorType(e.target.value)}
                  placeholder="Investor type"
                />
              </div>
              <div className="form-group">
                <label htmlFor="investmentFocus">Investment Focus</label>
                <input
                  type="text"
                  id="investmentFocus"
                  value={investmentFocus}
                  onChange={e => setInvestmentFocus(e.target.value)}
                  placeholder="Investment focus"
                />
              </div>
            </>
          )}

          {/* Show founder field if role is founder */}
          {role === 'founder' && (
            <div className="form-group">
              <label htmlFor="startup_id">Startup</label>
              <select
                id="startup_id"
                value={startup_id}
                onChange={e => setStartupId(e.target.value)}
                required
              >
                <option value="">Select a startup</option>
                {startupOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          )}

          <button type="submit" className="submit-btn">Sign Up</button>
        </form>

        {message && (
          <div className={`message ${isError ? 'error' : 'success'}`}>{message}</div>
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
                <li
                  key={user.id}
                  className={`user-item${highlightedUserId === user.id ? ' highlighted' : ''}`}
                >
                  <div className="user-info">
                    <h3>{user.name}</h3>
                    <p>{user.email}</p>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => handleDeleteUser(user.id.toString())}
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