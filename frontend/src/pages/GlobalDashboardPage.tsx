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
  email: string;
  legal_status?: string;
  address?: string;
  phone?: string;
  sector?: string;
  maturity?: string;
}

interface Event {
  id: number;
  name: string;
  dates?: string;
  location?: string;
  description?: string;
  capacity?: number;
  organizer?: string;
}

interface News {
  id: number;
  title: string;
  news_date?: string;
  category?: string;
  content?: string;
  author?: string;
  image_url?: string;
}

interface PieChartData {
  label: string;
  value: number;
  color: string;
  percentage?: number;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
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
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Startup>>({
    name: '',
    email: '',
    legal_status: '',
    address: '',
    phone: '',
    sector: '',
    maturity: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openViewModal = (startup: Startup) => {
    setSelectedStartup(startup);
    setIsViewModalOpen(true);
  };

  const openEditModal = (startup: Startup) => {
    setSelectedStartup(startup);
    setFormData({
      name: startup.name,
      email: startup.email || '',
      legal_status: startup.legal_status || '',
      address: startup.address || '',
      phone: startup.phone || '',
      sector: startup.sector || '',
      maturity: startup.maturity || ''
    });
    setIsEditModalOpen(true);
  };

  const openAddModal = () => {
    setFormData({
      name: '',
      email: '',
      legal_status: '',
      address: '',
      phone: '',
      sector: '',
      maturity: ''
    });
    setIsAddModalOpen(true);
  };

  const openDeleteModal = (startup: Startup) => {
    setSelectedStartup(startup);
    setIsDeleteModalOpen(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Sending data to create project:', formData);
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:3000/startups', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Project created successfully:', response.data);
      setIsAddModalOpen(false);
      onDataChange();
    } catch (error: any) {
      console.error('Error adding project:', error);
      let errorMessage = 'Failed to add project. Please try again.';
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        errorMessage = `Error ${error.response.status}: ${error.response.data.message || 'Unknown error'}`;
      }
      alert(errorMessage);
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStartup) return;

    try {
      console.log('Sending data to update project:', formData);
      const token = localStorage.getItem('token');
      const response = await axios.put(`http://localhost:3000/startups/${selectedStartup.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Project updated successfully:', response.data);
      setIsEditModalOpen(false);
      onDataChange();
    } catch (error: any) {
      console.error('Error updating project:', error);
      let errorMessage = 'Failed to update project. Please try again.';
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        errorMessage = `Error ${error.response.status}: ${error.response.data.message || 'Unknown error'}`;
      }
      alert(errorMessage);
    }
  };

  const handleDelete = async () => {
    if (!selectedStartup) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/startups/${selectedStartup.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsDeleteModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete project. Please try again.');
    }
  };

  const maturityOptions = ['Idea', 'MVP', 'Prototype', 'Product-Market Fit'];

  return (
    <div className="management-section">
      <h2>Projects Management</h2>
      <button className="add-button" onClick={openAddModal}>
        <i className="fa-solid fa-plus"></i> Add Project
      </button>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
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
              <td>{startup.email || 'N/A'}</td>
              <td>{startup.sector || 'N/A'}</td>
              <td>{startup.maturity || 'N/A'}</td>
              <td className="actions">
                <button className="action-btn view" onClick={() => openViewModal(startup)}>
                  <i className="fa-solid fa-eye"></i>
                </button>
                <button className="action-btn edit" onClick={() => openEditModal(startup)}>
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button className="action-btn delete" onClick={() => openDeleteModal(startup)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="View Project Details"
      >
        {selectedStartup && (
          <div className="view-details">
            <div className="detail-item">
              <span className="label">ID:</span>
              <span className="value">{selectedStartup.id}</span>
            </div>
            <div className="detail-item">
              <span className="label">Name:</span>
              <span className="value">{selectedStartup.name}</span>
            </div>
            <div className="detail-item">
              <span className="label">Email:</span>
              <span className="value">{selectedStartup.email || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Legal Status:</span>
              <span className="value">{selectedStartup.legal_status || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Address:</span>
              <span className="value">{selectedStartup.address || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Phone:</span>
              <span className="value">{selectedStartup.phone || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Sector:</span>
              <span className="value">{selectedStartup.sector || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Maturity:</span>
              <span className="value">{selectedStartup.maturity || 'N/A'}</span>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Project"
      >
        <form onSubmit={handleSubmitAdd} className="modal-form">
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="contact@project.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="legal_status">Legal Status</label>
            <input
              type="text"
              id="legal_status"
              name="legal_status"
              value={formData.legal_status}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              type="text"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sector">Sector</label>
            <input
              type="text"
              id="sector"
              name="sector"
              value={formData.sector}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="maturity">Maturity</label>
            <select
              id="maturity"
              name="maturity"
              value={formData.maturity}
              onChange={handleInputChange}
            >
              <option value="">Select Maturity</option>
              {maturityOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Add Project
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project"
      >
        <form onSubmit={handleSubmitEdit} className="modal-form">
          <div className="form-group">
            <label htmlFor="edit-name">Name *</label>
            <input
              type="text"
              id="edit-name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-email">Email *</label>
            <input
              type="email"
              id="edit-email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="contact@project.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-legal_status">Legal Status</label>
            <input
              type="text"
              id="edit-legal_status"
              name="legal_status"
              value={formData.legal_status}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-address">Address</label>
            <input
              type="text"
              id="edit-address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-phone">Phone</label>
            <input
              type="text"
              id="edit-phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-sector">Sector</label>
            <input
              type="text"
              id="edit-sector"
              name="sector"
              value={formData.sector}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-maturity">Maturity</label>
            <select
              id="edit-maturity"
              name="maturity"
              value={formData.maturity}
              onChange={handleInputChange}
            >
              <option value="">Select Maturity</option>
              {maturityOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Update Project
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Delete"
      >
        <div className="delete-confirmation">
          <p>Are you sure you want to delete project "{selectedStartup?.name}"?</p>
          <p className="warning">This action cannot be undone.</p>
          <div className="form-actions">
            <button className="cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </button>
            <button className="delete-btn" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const EventsManagement = ({ events, onDataChange }: { events: Event[], onDataChange: () => void }) => {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Event>>({
    name: '',
    dates: '',
    location: '',
    description: '',
    capacity: undefined,
    organizer: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openViewModal = (event: Event) => {
    setSelectedEvent(event);
    setIsViewModalOpen(true);
  };

  const openEditModal = (event: Event) => {
    setSelectedEvent(event);
    setFormData({
      name: event.name,
      dates: event.dates || '',
      location: event.location || '',
      description: event.description || '',
      capacity: event.capacity,
      organizer: event.organizer || ''
    });
    setIsEditModalOpen(true);
  };

  const openAddModal = () => {
    setFormData({
      name: '',
      dates: '',
      location: '',
      description: '',
      capacity: undefined,
      organizer: ''
    });
    setIsAddModalOpen(true);
  };

  const openDeleteModal = (event: Event) => {
    setSelectedEvent(event);
    setIsDeleteModalOpen(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/events', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAddModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error adding event:', error);
      alert('Failed to add event. Please try again.');
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/events/${selectedEvent.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event. Please try again.');
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/events/${selectedEvent.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsDeleteModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event. Please try again.');
    }
  };

  return (
    <div className="management-section">
      <h2>Events Management</h2>
      <button className="add-button" onClick={openAddModal}>
        <i className="fa-solid fa-plus"></i> Add Event
      </button>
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
                <button className="action-btn view" onClick={() => openViewModal(event)}>
                  <i className="fa-solid fa-eye"></i>
                </button>
                <button className="action-btn edit" onClick={() => openEditModal(event)}>
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button className="action-btn delete" onClick={() => openDeleteModal(event)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="View Event Details"
      >
        {selectedEvent && (
          <div className="view-details">
            <div className="detail-item">
              <span className="label">ID:</span>
              <span className="value">{selectedEvent.id}</span>
            </div>
            <div className="detail-item">
              <span className="label">Name:</span>
              <span className="value">{selectedEvent.name}</span>
            </div>
            <div className="detail-item">
              <span className="label">Dates:</span>
              <span className="value">{selectedEvent.dates || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Location:</span>
              <span className="value">{selectedEvent.location || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Description:</span>
              <span className="value">{selectedEvent.description || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Capacity:</span>
              <span className="value">{selectedEvent.capacity || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Organizer:</span>
              <span className="value">{selectedEvent.organizer || 'N/A'}</span>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Event"
      >
        <form onSubmit={handleSubmitAdd} className="modal-form">
          <div className="form-group">
            <label htmlFor="name">Event Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="dates">Dates</label>
            <input
              type="text"
              id="dates"
              name="dates"
              value={formData.dates}
              onChange={handleInputChange}
              placeholder="e.g. June 10-12, 2025"
            />
          </div>
          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
            />
          </div>
          <div className="form-group">
            <label htmlFor="capacity">Capacity</label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              value={formData.capacity === undefined ? '' : formData.capacity}
              onChange={handleInputChange}
              min="1"
            />
          </div>
          <div className="form-group">
            <label htmlFor="organizer">Organizer</label>
            <input
              type="text"
              id="organizer"
              name="organizer"
              value={formData.organizer}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Add Event
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Event"
      >
        <form onSubmit={handleSubmitEdit} className="modal-form">
          <div className="form-group">
            <label htmlFor="edit-name">Event Name *</label>
            <input
              type="text"
              id="edit-name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-dates">Dates</label>
            <input
              type="text"
              id="edit-dates"
              name="dates"
              value={formData.dates}
              onChange={handleInputChange}
              placeholder="e.g. June 10-12, 2025"
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-location">Location</label>
            <input
              type="text"
              id="edit-location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-description">Description</label>
            <textarea
              id="edit-description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-capacity">Capacity</label>
            <input
              type="number"
              id="edit-capacity"
              name="capacity"
              value={formData.capacity === undefined ? '' : formData.capacity}
              onChange={handleInputChange}
              min="1"
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-organizer">Organizer</label>
            <input
              type="text"
              id="edit-organizer"
              name="organizer"
              value={formData.organizer}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Update Event
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Delete"
      >
        <div className="delete-confirmation">
          <p>Are you sure you want to delete event "{selectedEvent?.name}"?</p>
          <p className="warning">This action cannot be undone.</p>
          <div className="form-actions">
            <button className="cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </button>
            <button className="delete-btn" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const NewsManagement = ({ news, onDataChange }: { news: News[], onDataChange: () => void }) => {
  const [selectedNews, setSelectedNews] = useState<News | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<News>>({
    title: '',
    news_date: '',
    category: '',
    content: '',
    author: '',
    image_url: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openViewModal = (newsItem: News) => {
    setSelectedNews(newsItem);
    setIsViewModalOpen(true);
  };

  const openEditModal = (newsItem: News) => {
    setSelectedNews(newsItem);
    setFormData({
      title: newsItem.title,
      news_date: newsItem.news_date || '',
      category: newsItem.category || '',
      content: newsItem.content || '',
      author: newsItem.author || '',
      image_url: newsItem.image_url || ''
    });
    setIsEditModalOpen(true);
  };

  const openAddModal = () => {
    setFormData({
      title: '',
      news_date: '',
      category: '',
      content: '',
      author: '',
      image_url: ''
    });
    setIsAddModalOpen(true);
  };

  const openDeleteModal = (newsItem: News) => {
    setSelectedNews(newsItem);
    setIsDeleteModalOpen(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/news', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAddModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error adding news:', error);
      alert('Failed to add news. Please try again.');
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNews) return;

    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/news/${selectedNews.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error updating news:', error);
      alert('Failed to update news. Please try again.');
    }
  };

  const handleDelete = async () => {
    if (!selectedNews) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/news/${selectedNews.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsDeleteModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error deleting news:', error);
      alert('Failed to delete news. Please try again.');
    }
  };

  const categoryOptions = ['Technology', 'Business', 'Event', 'Finance', 'Other'];

  return (
    <div className="management-section">
      <h2>News Management</h2>
      <button className="add-button" onClick={openAddModal}>
        <i className="fa-solid fa-plus"></i> Add News
      </button>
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
                <button className="action-btn view" onClick={() => openViewModal(item)}>
                  <i className="fa-solid fa-eye"></i>
                </button>
                <button className="action-btn edit" onClick={() => openEditModal(item)}>
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button className="action-btn delete" onClick={() => openDeleteModal(item)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="View News Details"
      >
        {selectedNews && (
          <div className="view-details">
            <div className="detail-item">
              <span className="label">ID:</span>
              <span className="value">{selectedNews.id}</span>
            </div>
            <div className="detail-item">
              <span className="label">Title:</span>
              <span className="value">{selectedNews.title}</span>
            </div>
            <div className="detail-item">
              <span className="label">Date:</span>
              <span className="value">{selectedNews.news_date || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Category:</span>
              <span className="value">{selectedNews.category || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Author:</span>
              <span className="value">{selectedNews.author || 'N/A'}</span>
            </div>
            <div className="detail-item">
              <span className="label">Content:</span>
              <span className="value">{selectedNews.content || 'N/A'}</span>
            </div>
            {selectedNews.image_url && (
              <div className="detail-item">
                <span className="label">Image:</span>
                <span className="value">
                  <a href={selectedNews.image_url} target="_blank" rel="noopener noreferrer">
                    View Image
                  </a>
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add News"
      >
        <form onSubmit={handleSubmitAdd} className="modal-form">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="news_date">Date</label>
            <input
              type="date"
              id="news_date"
              name="news_date"
              value={formData.news_date}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="">Select Category</option>
              {categoryOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="author">Author</label>
            <input
              type="text"
              id="author"
              name="author"
              value={formData.author}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              rows={5}
            />
          </div>
          <div className="form-group">
            <label htmlFor="image_url">Image URL</label>
            <input
              type="url"
              id="image_url"
              name="image_url"
              value={formData.image_url}
              onChange={handleInputChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Add News
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit News"
      >
        <form onSubmit={handleSubmitEdit} className="modal-form">
          <div className="form-group">
            <label htmlFor="edit-title">Title *</label>
            <input
              type="text"
              id="edit-title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-news_date">Date</label>
            <input
              type="date"
              id="edit-news_date"
              name="news_date"
              value={formData.news_date}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-category">Category</label>
            <select
              id="edit-category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="">Select Category</option>
              {categoryOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="edit-author">Author</label>
            <input
              type="text"
              id="edit-author"
              name="author"
              value={formData.author}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-content">Content</label>
            <textarea
              id="edit-content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              rows={5}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-image_url">Image URL</label>
            <input
              type="url"
              id="edit-image_url"
              name="image_url"
              value={formData.image_url}
              onChange={handleInputChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Update News
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Delete"
      >
        <div className="delete-confirmation">
          <p>Are you sure you want to delete news "{selectedNews?.title}"?</p>
          <p className="warning">This action cannot be undone.</p>
          <div className="form-actions">
            <button className="cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </button>
            <button className="delete-btn" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const UsersManagement = ({ users, onDataChange }: { users: User[], onDataChange: () => void }) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<User & { password: string }>>({
    name: '',
    email: '',
    role: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openViewModal = (user: User) => {
    setSelectedUser(user);
    setIsViewModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      password: ''
    });
    setIsEditModalOpen(true);
  };

  const openAddModal = () => {
    setFormData({
      name: '',
      email: '',
      role: '',
      password: ''
    });
    setIsAddModalOpen(true);
  };

  const openDeleteModal = (user: User) => {
    setSelectedUser(user);
    setIsDeleteModalOpen(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/users', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAddModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Failed to add user. Please try again.');
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    const dataToSend = { ...formData };
    if (!dataToSend.password) {
      delete dataToSend.password;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:3000/users/${selectedUser.id}`, dataToSend, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsEditModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user. Please try again.');
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/users/${selectedUser.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsDeleteModalOpen(false);
      onDataChange();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user. Please try again.');
    }
  };

  const roleOptions = ['admin', 'user', 'investor', 'founder', 'partner'];

  return (
    <div className="management-section">
      <h2>User Management</h2>
      <button className="add-button" onClick={openAddModal}>
        <i className="fa-solid fa-plus"></i> Add User
      </button>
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
                <button className="action-btn view" onClick={() => openViewModal(user)}>
                  <i className="fa-solid fa-eye"></i>
                </button>
                <button className="action-btn edit" onClick={() => openEditModal(user)}>
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button className="action-btn delete" onClick={() => openDeleteModal(user)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="View User Details"
      >
        {selectedUser && (
          <div className="view-details">
            <div className="detail-item">
              <span className="label">ID:</span>
              <span className="value">{selectedUser.id}</span>
            </div>
            <div className="detail-item">
              <span className="label">Name:</span>
              <span className="value">{selectedUser.name}</span>
            </div>
            <div className="detail-item">
              <span className="label">Email:</span>
              <span className="value">{selectedUser.email}</span>
            </div>
            <div className="detail-item">
              <span className="label">Role:</span>
              <span className="value">{selectedUser.role}</span>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add User"
      >
        <form onSubmit={handleSubmitAdd} className="modal-form">
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="role">Role *</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Role</option>
              {roleOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Add User
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit User"
      >
        <form onSubmit={handleSubmitEdit} className="modal-form">
          <div className="form-group">
            <label htmlFor="edit-name">Name *</label>
            <input
              type="text"
              id="edit-name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-email">Email *</label>
            <input
              type="email"
              id="edit-email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-role">Role *</label>
            <select
              id="edit-role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              required
            >
              <option value="">Select Role</option>
              {roleOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="edit-password">Password (Leave blank to keep unchanged)</label>
            <input
              type="password"
              id="edit-password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Update User
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Delete"
      >
        <div className="delete-confirmation">
          <p>Are you sure you want to delete user "{selectedUser?.name}"?</p>
          <p className="warning">This action cannot be undone.</p>
          <div className="form-actions">
            <button className="cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </button>
            <button className="delete-btn" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default GlobalDashboardPage;
