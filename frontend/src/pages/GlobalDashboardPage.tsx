import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import axios from 'axios';
import '../../SCSS/GlobalDashboardPage.scss';
import '../../SCSS/GlobalDashboardCharts.scss';
import ProfessionalPDFExporter from '../components/ProfessionalPDFExporter';

import {
  startupConfig,
  eventConfig,
  newsConfig,
  userConfig,
  Startup,
  Event,
  News,
  User,
  useStartupOptions,
  NewsManagement
} from '../components/EntityConfigurations';
import { EntityManagement } from '../components/EntityManagement';
import { KPI } from '../interfaces/KPI.interface';
import { PaginatedUsersResponse } from '../interfaces/PaginatedUsersResponse.interface';
import { PieChartData } from '../interfaces/PieChartData.interface';
import { ModalProps } from '../interfaces/ModalProps.interface';

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';

      document.body.classList.add('modal-open');
      window.scrollTo(0, 0);
      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 50);
    }
    else {
      document.body.style.overflow = 'auto';

      document.body.classList.remove('modal-open');
    }
    return () => {
      document.body.style.overflow = 'auto';
      document.body.classList.remove('modal-open');
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="dashboard-modal-overlay" onClick={onClose}>
      <div className="dashboard-modal-content" onClick={handleModalClick}>
        <div className="dashboard-modal-header">
          <h2>{title}</h2>
          <button className="dashboard-modal-close" onClick={onClose}>×</button>
        </div>
        <div className="dashboard-modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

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

  const startupOptions = useStartupOptions();

  const newsConfigWithOptions = {
    ...newsConfig,
    formFields: newsConfig.formFields.map(field =>
      field.key === 'startup_id'
        ? { ...field, options: startupOptions }
        : field
    ),
  };

  const handleDataChange = () => {
    setDataChanged(true);
  };

  const prepareUserRoleData = (users: User[]) => {
    const roleCount: Record<string, number> = {};

    users.forEach(user => {
      const role = user.role || 'Other';
      roleCount[role] = (roleCount[role] || 0) + 1;
    });

    const roleColors: Record<string, string> = {
      'admin': '#4169E1',
      'user': '#2ECC71',
      'investor': '#E67E22',
      'founder': '#8E44AD',
      'partner': '#F1C40F',
      'Other': '#95A5A6'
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
      let maturity = project.maturity || 'Other';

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
      'Other': '#95A5A6'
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
              usersData = responseData.users.map(u => ({
                ...u,
                username: u.name || u.username || ''
              }));
            } else {
              if (user) {
                usersData = [{
                  id: 1,
                  username: user.name || 'Current User',
                  name: user.name || 'Current User',
                  email: user.email || '',
                  role: user.role || 'user',
                  messages: []
                }];
              }
            }
          } catch (error) {
            console.error('Error fetching users:', error);
            if (user) {
              usersData = [{
                id: 1,
                username: user.name || 'Current User',
                name: user.name || 'Current User',
                email: user.email || '',
                role: user.role || 'user',
                messages: []
              }];
            }
          }

          const [startupsResponse, eventsResponse, newsResponse] = await Promise.all([
            axios.get<Startup[]>('http://localhost:3000/startups', config),
            axios.get<Event[]>('http://localhost:3000/events', config),
            axios.get<News[]>('http://localhost:3000/news', config)
          ]);

          const startupsData = Array.isArray(startupsResponse.data) ? startupsResponse.data : [];
          const eventsRawData = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
          const newsData = Array.isArray(newsResponse.data) ? newsResponse.data : [];
          const eventsData = eventsRawData.map(eventData =>
            eventConfig.transformFromApi ? eventConfig.transformFromApi(eventData) : eventData
          ) as Event[];

          setUsers(usersData);
          setStartups(startupsData as Startup[]);
          setEvents(eventsData);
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
        return <EntityManagement config={startupConfig} entities={startups} onDataChange={handleDataChange} />;
      case 'events':
        return <EntityManagement config={eventConfig} entities={events} onDataChange={handleDataChange} />;
      case 'news':
        return <EntityManagement config={newsConfigWithOptions} entities={news} onDataChange={handleDataChange} />;
      case 'users':
        return <EntityManagement config={userConfig} entities={users} onDataChange={handleDataChange} />;
      default:
        return <EntityManagement config={startupConfig} entities={startups} onDataChange={handleDataChange} />;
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
      React.useEffect(() => {
        if (data.length > 0) {
          document.documentElement.style.setProperty('--pie-chart-gradient', generateConicGradient());
        }
      }, [data]);

      return (
        <div className="pie-chart-wrapper">
          <h3>{title}</h3>
          <div className="pie-chart" />
          <div className="pie-chart-legend">
            {sortedData.map((segment, index) => {
              React.useEffect(() => {
                const colorBox = document.querySelector(`.legend-item:nth-child(${index + 1}) .color-box`) as HTMLElement;
                if (colorBox) {
                  colorBox.style.setProperty('--legend-color', segment.color);
                }
              }, [segment.color, index]);

              return (
                <div key={index} className="legend-item">
                  <div className="color-box"></div>
                  <div className="label">
                    <span>{segment.label}</span>
                    <span className="count">{segment.value} ({segment.percentage}%)</span>
                  </div>
                </div>
              );
            })}
            {sortedData.length === 0 && (
              <div className="no-data">No data available</div>
            )}
          </div>
        </div>
      );
    };  return (
    <div className="dashboard-container fade-in">
      <div className="dashboard-header-with-export">
        <h1 className="global-dashboard-title">Global Admin Dashboard</h1>
        <ProfessionalPDFExporter
          kpis={kpis}
          users={users}
          startups={startups}
          events={events}
          news={news}
          userRoleData={userRoleData}
          projectMaturityData={projectMaturityData}
        />
      </div>
      
      <div id="dashboard-export-container" className="dashboard-export-content">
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
                      data-value={numValue}
                      title={`${kpi.title}: ${numValue}`}
                      ref={(el) => {
                        if (el) {
                          el.style.setProperty('--bar-height', `${heightPercentage}%`);
                        }
                      }}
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
    </div>
  );
};

export default GlobalDashboardPage;
