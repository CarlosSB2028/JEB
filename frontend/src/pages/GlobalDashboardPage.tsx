import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import axios from 'axios';
import '../../SCSS/GlobalDashboardPage.scss';
import '../../SCSS/GlobalDashboardCharts.scss';

interface KPI {
  title: string;
  value: number | string;
  icon: string;
  color: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}
interface PaginatedUsersResponse {
  users: User[];
  pages: number;
  total: number;
}

interface Startup {
  id: number;
  name: string;
  sector?: string;
  maturity?: string;
}

interface Event {
  id: number;
  name: string;
  dates?: string;
  location?: string;
}

interface News {
  id: number;
  title: string;
  news_date?: string;
  category?: string;
}

const GlobalDashboardPage = () => {
  const { user } = useAuth();
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [startups, setStartups] = useState<Startup[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('projects');
  const [dataChanged, setDataChanged] = useState<boolean>(false);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);

  const handleDataChange = () => {
    setDataChanged(true);
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (initialLoad || dataChanged) {
          setLoading(true);

          const token = localStorage.getItem('token');

          if (!token) {
            console.error('No authentication token found');
            setLoading(false);
            setInitialLoad(false);
            return;
          }

          const config = {
            headers: {
              Authorization: `Bearer ${token}`
            }
          };

          let usersData: User[] = [];

          try {
            const usersResponse = await axios.get<PaginatedUsersResponse>('http://localhost:3000/users?limit=1000', config);

            const responseData = usersResponse.data;
            if (responseData && responseData.users && Array.isArray(responseData.users)) {
              usersData = responseData.users;
            } else {
              if (user) {
                usersData = [{ id: 1, name: user.name || 'Current User', email: user.email || '', role: user.role || 'user' }];
              }
            }
          } catch (error) {
            console.error('Error fetching users:', error);
            if (user) {
              usersData = [{ id: 1, name: user.name || 'Current User', email: user.email || '', role: user.role || 'user' }];
            }
          }

          const [startupsResponse, eventsResponse, newsResponse] = await Promise.all([
            axios.get<Startup[]>('http://localhost:3000/startups', config),
            axios.get<Event[]>('http://localhost:3000/events', config),
            axios.get<News[]>('http://localhost:3000/news', config)
          ]);

          const startupsData = Array.isArray(startupsResponse.data) ? startupsResponse.data : [];
          const eventsData = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
          const newsData = Array.isArray(newsResponse.data) ? newsResponse.data : [];

          setUsers(usersData);
          setStartups(startupsData as Startup[]);
          setEvents(eventsData as Event[]);
          setNews(newsData as News[]);

          const kpisData: KPI[] = [
            {
              title: 'Total Users',
              value: usersData.length,
              icon: 'fa-users',
              color: 'blue'
            },
            {
              title: 'Projects',
              value: startupsData.length,
              icon: 'fa-folder',
              color: 'green'
            },
            {
              title: 'Events',
              value: eventsData.length,
              icon: 'fa-calendar-days',
              color: 'orange'
            },
            {
              title: 'News',
              value: newsData.length,
              icon: 'fa-newspaper',
              color: 'purple'
            }
          ];

          setKpis(kpisData);
          setDataChanged(false);
          setInitialLoad(false);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [dataChanged, initialLoad, user]);

  const renderManagementComponent = () => {
    switch (activeTab) {
      case 'projects':
        return <ProjectsManagement startups={startups} onDataChange={handleDataChange} />;
      case 'events':
        return <EventsManagement events={events} onDataChange={handleDataChange} />;
      case 'news':
        return <NewsManagement news={news} onDataChange={handleDataChange} />;
      case 'users':
        return <UsersManagement users={users} onDataChange={handleDataChange} />;
      default:
        return <ProjectsManagement startups={startups} onDataChange={handleDataChange} />;
    }
  };

  if (loading && initialLoad) {
    return <div className="loading">Loading dashboard data...</div>;
  }

  return (
    <div className="dashboard-container fade-in">
      <h1>Global Admin Dashboard</h1>
      {loading && !initialLoad && (
        <div className="refresh-indicator">
          <i className="fa-solid fa-sync fa-spin"></i> Refreshing data...
        </div>
      )}
      <div className="kpi-container">
        <h2>Dashboard Statistics</h2>
        {kpis.length > 0 ? (
          <div className="kpi-chart-container">
            <div className="kpi-chart">
              {kpis.map((kpi, index) => {
                const maxValue = Math.max(...kpis.map(k => Number(k.value) || 0));
                const numValue = Number(kpi.value) || 0;

                const heightPercentage = maxValue > 0
                  ? 10 + (Math.sqrt(numValue) / Math.sqrt(maxValue)) * 80
                  : 10;

                return (
                  <div
                    key={index}
                    className={`kpi-bar ${kpi.color}`}
                    style={{
                      height: `${heightPercentage}%`,
                      minHeight: '20px'
                    }}
                    data-value={numValue}
                    title={`${kpi.title}: ${numValue}`}
                  >
                    <span className="kpi-value-label">{numValue}</span>
                  </div>
                );
              })}
            </div>
            <div className="kpi-legend">
              {kpis.map((kpi, index) => (
                <div key={index} className="kpi-legend-item">
                  <div className={`legend-color ${kpi.color}`}></div>
                  <span>{kpi.title}: {Number(kpi.value) || 0}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="no-data-message">
            <p>No data available. Please check your connection to the API.</p>
          </div>
        )}
      </div>

      <div className="management-tabs">
        <div className="tab-buttons">
          <button
            className={activeTab === 'projects' ? 'active' : ''}
            onClick={() => setActiveTab('projects')}
          >
            <i className="fa-solid fa-folder"></i> Projects
          </button>
          <button
            className={activeTab === 'events' ? 'active' : ''}
            onClick={() => setActiveTab('events')}
          >
            <i className="fa-solid fa-calendar-days"></i> Events
          </button>
          <button
            className={activeTab === 'news' ? 'active' : ''}
            onClick={() => setActiveTab('news')}
          >
            <i className="fa-solid fa-newspaper"></i> News
          </button>
          <button
            className={activeTab === 'users' ? 'active' : ''}
            onClick={() => setActiveTab('users')}
          >
            <i className="fa-solid fa-users"></i> User Management
          </button>
        </div>

        <div className="tab-content">
          {renderManagementComponent()}
        </div>
      </div>
    </div>
  );
};

const ProjectsManagement = ({ startups, onDataChange }: { startups: Startup[], onDataChange: () => void }) => {
  return (
    <div className="management-section">
      <h2>Projects Management</h2>
      <button className="add-button" onClick={onDataChange}><i className="fa-solid fa-plus"></i> Add Project</button>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Sector</th>
            <th>Maturity</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {startups.map(startup => (
            <tr key={startup.id}>
              <td>{startup.id}</td>
              <td>{startup.name}</td>
              <td>{startup.sector || 'N/A'}</td>
              <td>{startup.maturity || 'N/A'}</td>
              <td className="actions">
                <button className="action-btn view"><i className="fa-solid fa-eye"></i></button>
                <button className="action-btn edit" onClick={onDataChange}><i className="fa-solid fa-pen"></i></button>
                <button className="action-btn delete" onClick={onDataChange}><i className="fa-solid fa-trash"></i></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const EventsManagement = ({ events, onDataChange }: { events: Event[], onDataChange: () => void }) => {
  return (
    <div className="management-section">
      <h2>Events Management</h2>
      <button className="add-button" onClick={onDataChange}><i className="fa-solid fa-plus"></i> Add Event</button>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Dates</th>
            <th>Location</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map(event => (
            <tr key={event.id}>
              <td>{event.id}</td>
              <td>{event.name}</td>
              <td>{event.dates || 'N/A'}</td>
              <td>{event.location || 'N/A'}</td>
              <td className="actions">
                <button className="action-btn view"><i className="fa-solid fa-eye"></i></button>
                <button className="action-btn edit" onClick={onDataChange}><i className="fa-solid fa-pen"></i></button>
                <button className="action-btn delete" onClick={onDataChange}><i className="fa-solid fa-trash"></i></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const NewsManagement = ({ news, onDataChange }: { news: News[], onDataChange: () => void }) => {
  return (
    <div className="management-section">
      <h2>News Management</h2>
      <button className="add-button" onClick={onDataChange}><i className="fa-solid fa-plus"></i> Add News</button>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Date</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {news.map(item => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.title}</td>
              <td>{item.news_date || 'N/A'}</td>
              <td>{item.category || 'N/A'}</td>
              <td className="actions">
                <button className="action-btn view"><i className="fa-solid fa-eye"></i></button>
                <button className="action-btn edit" onClick={onDataChange}><i className="fa-solid fa-pen"></i></button>
                <button className="action-btn delete" onClick={onDataChange}><i className="fa-solid fa-trash"></i></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const UsersManagement = ({ users, onDataChange }: { users: User[], onDataChange: () => void }) => {
  return (
    <div className="management-section">
      <h2>User Management</h2>
      <button className="add-button" onClick={onDataChange}><i className="fa-solid fa-plus"></i> Add User</button>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td className="actions">
                <button className="action-btn view"><i className="fa-solid fa-eye"></i></button>
                <button className="action-btn edit" onClick={onDataChange}><i className="fa-solid fa-pen"></i></button>
                <button className="action-btn delete" onClick={onDataChange}><i className="fa-solid fa-trash"></i></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GlobalDashboardPage;
