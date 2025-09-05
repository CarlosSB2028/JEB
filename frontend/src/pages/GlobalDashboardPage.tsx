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

interface PieChartData {
  label: string;
  value: number;
  color: string;
  percentage?: number;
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
  const [userRoleData, setUserRoleData] = useState<PieChartData[]>([]);
  const [projectMaturityData, setProjectMaturityData] = useState<PieChartData[]>([]);

  const handleDataChange = () => {
    setDataChanged(true);
  };

  const prepareUserRoleData = (users: User[]) => {
    const roleCount: Record<string, number> = {};

    users.forEach(user => {
      const role = user.role || 'Undefined';
      roleCount[role] = (roleCount[role] || 0) + 1;
    });

    const roleColors: Record<string, string> = {
      'admin': '#4169E1',
      'user': '#2ECC71',
      'investor': '#E67E22',
      'founder': '#8E44AD',
      'partner': '#F1C40F',
      'Undefined': '#95A5A6'
    };

    const data: PieChartData[] = Object.keys(roleCount).map(role => ({
      label: role,
      value: roleCount[role],
      color: roleColors[role] || '#95A5A6'
    }));

    const total = users.length;
    return data.map(item => ({
      ...item,
      percentage: total > 0 ? Math.round((item.value / total) * 100) : 0
    }));
  };

  const prepareProjectMaturityData = (projects: Startup[]) => {
    const maturityCount: Record<string, number> = {};
    projects.forEach(project => {
      let maturity = project.maturity || 'Undefined';

      if (maturity.toLowerCase().includes('product') && maturity.toLowerCase().includes('market')) {
        maturity = 'Product-Market Fit';
      }

      maturityCount[maturity] = (maturityCount[maturity] || 0) + 1;
    });

    const maturityColors: Record<string, string> = {
      'Idea': '#3498DB',
      'MVP': '#2ECC71',
      'Prototype': '#E67E22',
      'Product-Market Fit': '#9B59B6',
      'Undefined': '#95A5A6'
    };

    const data: PieChartData[] = Object.keys(maturityCount).map(maturity => {
      const matchedColor = Object.keys(maturityColors).find(
        key => key.toLowerCase() === maturity.toLowerCase()
      );

      const color = matchedColor ? maturityColors[matchedColor] : '#95A5A6';

      return {
        label: maturity,
        value: maturityCount[maturity],
        color: color
      };
    });

    const total = projects.length;
    return data.map(item => ({
      ...item,
      percentage: total > 0 ? Math.round((item.value / total) * 100) : 0
    }));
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

          const userRoleChartData = prepareUserRoleData(usersData);
          const projectMaturityChartData = prepareProjectMaturityData(startupsData as Startup[]);

          setUserRoleData(userRoleChartData);
          setProjectMaturityData(projectMaturityChartData);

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

  const PieChart = ({ data, title }: { data: PieChartData[], title: string }) => {
    const sortedData = [...data].sort((a, b) => (b.value || 0) - (a.value || 0));

    const generateConicGradient = () => {
      let gradientString = '';
      let currentAngle = 0;

      sortedData.forEach((segment) => {
        const startAngle = currentAngle;
        const segmentAngle = (segment.percentage || 0) * 3.6;
        currentAngle += segmentAngle;
        if (segment.percentage && segment.percentage > 0) {
          gradientString += `${segment.color} ${startAngle}deg ${currentAngle}deg, `;
        }
      });

      return `conic-gradient(${gradientString.slice(0, -2)})`;
    };

    return (
      <div className="pie-chart-wrapper">
        <h3>{title}</h3>
        <div
          className="pie-chart"
          style={{ background: generateConicGradient() }}
        />
        <div className="pie-chart-legend">
          {sortedData.map((segment, index) => (
            <div key={index} className="legend-item">
              <div className="color-box" style={{ backgroundColor: segment.color }}></div>
              <div className="label">
                <span>{segment.label}</span>
                <span className="count">{segment.value} ({segment.percentage}%)</span>
              </div>
            </div>
          ))}
          {sortedData.length === 0 && (
            <div className="no-data">No data available</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-container fade-in">
      <h1 className="global-dashboard-title">Global Admin Dashboard</h1>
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
                  </div>
                );
              })}
            </div>
            <div className="kpi-legend">
              {kpis.map((kpi, index) => (
                <div key={index} className="kpi-legend-item">
                  <div className={`legend-color ${kpi.color}`}></div>
                  <span>{kpi.title}</span>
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
      <div className="pie-charts-container">
        <PieChart data={userRoleData} title="User Roles Distribution" />
        <PieChart data={projectMaturityData} title="Project Maturity Distribution" />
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
