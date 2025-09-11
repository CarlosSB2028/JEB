import React, { useEffect, useState, useRef } from 'react';
import axios from '../api/axios';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';

interface Founder {
  id: number;
  name: string;
  startup_id?: number;
  startup?: Startup[];
  startupId?: number;
  startupIds?: number[];
}

interface Investor {
  id: number;
  name: string;
  email: string;
  legal_status?: string;
  address?: string;
  phone?: string;
  created_at?: string;
  description?: string;
  investor_type?: string;
  investment_focus?: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  founder?: Founder;
  investor?: Investor;
}

interface Startup {
  id: number;
  name: string;
  email: string;
  legal_status: string;
  address: string;
  phone: string;
  sector: string;
  maturity: string;
  likes?: number;
  dislikes?: number;
  views?: number;
}

interface FundingOpportunity {
  id: number;
  title: string;
  description: string;
  deadline: string;
  type: string;
}

interface InvestorMatch {
  id: number;
  investor_name: string;
  investment_focus: string;
  investor_type: string;
  match_score: number;
}

interface ProjectCall {
  id: number;
  title: string;
  deadline: string;
  requirements: string;
}

interface Document {
  id: string;
  name: string;
  type: string;
  path: string;
  uploadDate: Date;
}

const FounderPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [founder, setFounder] = useState<Founder | null>(null);
  const [startup, setStartup] = useState<Startup | null>(null);
  const [founderStartups, setFounderStartups] = useState<Startup[]>([]);
  const [currentStartupIndex, setCurrentStartupIndex] = useState<number>(0);
  interface Stats {
    startups_count: number;
    founders_count: number;
    news_count: number;
    events_count: number;
  }

  const [stats, setStats] = useState<Stats>({
    startups_count: 0,
    founders_count: 0,
    news_count: 0,
    events_count: 0
  });
  const [fundingOpportunities, setFundingOpportunities] = useState<FundingOpportunity[]>([]);
  const [investorMatches, setInvestorMatches] = useState<InvestorMatch[]>([]);
  const [projectCalls, setProjectCalls] = useState<ProjectCall[]>([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [updatedStartup, setUpdatedStartup] = useState<Partial<Startup>>({});
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user || user.role !== 'founder') {
      navigate('/HomePage');
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchFounderData = async () => {
      try {
        if (user) {
          const user_data = await axios.get(`/users/${user.id}`) as { data: User };
          const founder_data = (await axios.get(`/founders/${user_data.data.founder?.id}`) as { data: Founder }).data;
          setFounder(founder_data);

          if (!founder_data) {
            setFounder({
              id: 0,
              name: user.name || 'New Founder',
              startup_id: 0
            });
          } else {
            try {
              if (founder_data && founder_data.startupIds && Array.isArray(founder_data.startupIds) && founder_data.startupIds.length > 0) {
                const allStartups: Startup[] = [];

                for (const startupId of founder_data.startupIds) {
                  try {
                    const startupResponse = await axios.get(`/startups/${startupId}`);

                    if (startupResponse.data) {
                      allStartups.push(startupResponse.data as Startup);
                    }
                  } catch (err) {
                    console.error(`Error fetching startup with ID ${startupId}:`, err);
                  }
                }

                setFounderStartups(allStartups);

                if (allStartups.length > 0) {
                  setStartup(allStartups[0]);
                  setUpdatedStartup(allStartups[0]);
                  setCurrentStartupIndex(0);
                }
              } else if (founder_data && founder_data.startupId) {
                try {
                  const startupResponse = await axios.get(`/startups/${founder_data.startupId}`);
                  const startupData = startupResponse.data as Startup;
                  setStartup(startupData);
                  setUpdatedStartup(startupData);
                  setFounderStartups([startupData]);
                } catch (err) {
                  console.error('Error fetching startup data:', err);
                }
              }
            } catch (err) {
              console.error('Error fetching founder data:', err);
              setFounder({
                id: 0,
                name: user.name || 'New Founder',
                startup_id: 0
              });
            }
          }

          try {
            const statsResponse = await axios.get<Stats>(`/dashboard-stats`);
            if (statsResponse.data) {
              setStats({
                startups_count: statsResponse.data.startups_count ?? 0,
                founders_count: statsResponse.data.founders_count ?? 0,
                news_count: statsResponse.data.news_count ?? 0,
                events_count: statsResponse.data.events_count ?? 0
              });
            }
          } catch (err) {
            console.error('Error fetching dashboard stats:', err);
            setStats({
              startups_count: 0,
              founders_count: 0,
              news_count: 0,
              events_count: 0
            });
          }

          try {
            const opportunitiesResponse = await axios.get('/funding-opportunities');
            if (opportunitiesResponse.data) {
              setFundingOpportunities(Array.isArray(opportunitiesResponse.data) ? opportunitiesResponse.data : []);
            }
          } catch (err) {
            console.error('Error fetching opportunities:', err);
            setFundingOpportunities([]);
          }

          try {
            const matchesResponse = await axios.get(`/founders/${founder_data.id}/investor-matches`);
            setInvestorMatches(matchesResponse.data as InvestorMatch[]);
          } catch (err) {
            console.error('Error fetching investor matches:', err);
            setInvestorMatches([]);
          }

          try {
            const projectCallsResponse = await axios.get('/project-calls');
            setProjectCalls(projectCallsResponse.data as ProjectCall[]);
          } catch (err) {
            console.error('Error fetching project calls:', err);
            setProjectCalls([]);
          }

          try {
            const documentsResponse = await axios.get(`/founder-documents/${founder_data.id}`);
            if (documentsResponse.data) {
              setDocuments(Array.isArray(documentsResponse.data) ? documentsResponse.data : []);
            }
          } catch (err) {
            console.error('Error fetching documents:', err);
            setDocuments([]);
          }
        }
      } catch (error) {
        console.error('Error in main fetchFounderData function:', error);
      }
    };

    fetchFounderData();
  }, [user]);

  const handleProfileUpdate = async () => {
    try {
      if (startup && startup.id) {
        await axios.put(`/startups/${startup.id}`, updatedStartup);
        setStartup({ ...startup, ...updatedStartup });
        setIsEditingProfile(false);
        alert('Profile updated successfully!');
      } else {
        const response = await axios.post('/startups', updatedStartup);
        setStartup(response.data as Startup);
        setIsEditingProfile(false);
        alert('Profile created successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUpdatedStartup(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsUploading(true);
      const user_data = (await axios.get(`/users/${user?.id}`));
      const userData = user_data.data as User;
      const founder = userData.founder as Founder;
      const response = await axios.post(`/founder-documents/${founder.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const data = response.data as { success: boolean; document: Document };
      if (data.success) {
        setDocuments(prev => [...prev, data.document]);
        alert('Document uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading document:', error);
      alert('Failed to upload document. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleViewDocument = async (documentId: string) => {
    const user_data = (await axios.get(`/users/${user?.id}`));
    const userData = user_data.data as User;
    const founder = userData.founder as Founder;
    const backendUrl = `http://localhost:3000/founder-documents/${founder.id}/view/${documentId}`;
    window.open(backendUrl, '_blank');
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const user_data = (await axios.get(`/users/${user?.id}`));
      const userData = user_data.data as User;
      const founder = userData.founder as Founder;
      const founderId = founder.id || 0;
      const response = await axios.delete(`/founder-documents/${founderId}/${documentId}`);

      const data = response.data as { success: boolean };
      if (data.success) {
        setDocuments(prev => prev.filter(doc => doc.id !== documentId));
        alert('Document deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document. Please try again.');
    }
  };

  const handleNextStartup = () => {
    if (founderStartups.length <= 1) return;

    const nextIndex = (currentStartupIndex + 1) % founderStartups.length;
    setCurrentStartupIndex(nextIndex);

    const nextStartup = founderStartups[nextIndex];
    setStartup(nextStartup);
    setUpdatedStartup(nextStartup);
  };

  const handlePreviousStartup = () => {
    if (founderStartups.length <= 1) return;

    const prevIndex = (currentStartupIndex - 1 + founderStartups.length) % founderStartups.length;
    setCurrentStartupIndex(prevIndex);

    const prevStartup = founderStartups[prevIndex];
    setStartup(prevStartup);
    setUpdatedStartup(prevStartup);
  };

  const renderDashboard = () => (
    <div className="founder-dashboard">
      <h2>Dashboard Overview</h2>
      <div className="profile-overview">
        <div className="profile-header">
          <div className="profile-avatar">
            <i className="fa-solid fa-building"></i>
          </div>
          <div className="profile-info">
            <h3>{founder?.name}</h3>
            <p>{startup?.name || 'No startup associated'}</p>
            <p className="maturity-badge">{startup?.maturity || 'Not specified'}</p>
          </div>
        </div>
      </div>

      <div className="stats-cards">
        <div className="stat-card">
          <i className="fa-solid fa-building"></i>
          <h4>Startups</h4>
          <p className="stat-value">{stats.startups_count}</p>
        </div>
        <div className="stat-card">
          <i className="fa-solid fa-user-tie"></i>
          <h4>Founders</h4>
          <p className="stat-value">{stats.founders_count}</p>
        </div>
        <div className="stat-card">
          <i className="fa-solid fa-newspaper"></i>
          <h4>News</h4>
          <p className="stat-value">{stats.news_count}</p>
        </div>
        <div className="stat-card">
          <i className="fa-solid fa-calendar-days"></i>
          <h4>Events</h4>
          <p className="stat-value">{stats.events_count}</p>
        </div>
      </div>

      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <div className="activity-timeline">
          <div className="activity-item">
            <div className="activity-icon"><i className="fa-solid fa-envelope"></i></div>
            <div className="activity-content">
              <p className="activity-title">New investor message</p>
              <p className="activity-time">2 hours ago</p>
            </div>
          </div>
          <div className="activity-item">
            <div className="activity-icon"><i className="fa-solid fa-star"></i></div>
            <div className="activity-content">
              <p className="activity-title">New investor match</p>
              <p className="activity-time">Yesterday</p>
            </div>
          </div>
          <div className="activity-item">
            <div className="activity-icon"><i className="fa-solid fa-calendar"></i></div>
            <div className="activity-content">
              <p className="activity-title">New upcoming event</p>
              <p className="activity-time">3 days ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="founder-profile">
      <h2>My Profile</h2>

      {isEditingProfile ? (
        <div className="edit-profile-form">
          <div className="form-group">
            <label>Startup Name</label>
            <input
              type="text"
              name="name"
              value={updatedStartup.name || ''}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={updatedStartup.email || ''}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Legal Status</label>
            <input
              type="text"
              name="legal_status"
              value={updatedStartup.legal_status || ''}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              name="address"
              value={updatedStartup.address || ''}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={updatedStartup.phone || ''}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Sector</label>
            <input
              type="text"
              name="sector"
              value={updatedStartup.sector || ''}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Maturity</label>
            <select
              name="maturity"
              value={updatedStartup.maturity || ''}
              onChange={handleInputChange}
            >
              <option value="">Select Maturity</option>
              <option value="idea">Idea</option>
              <option value="prototype">Prototype</option>
              <option value="mvp">MVP</option>
              <option value="pmf">Product-Market Fit</option>
            </select>
          </div>
          <div className="form-actions">
            <button className="cancel-btn" onClick={() => setIsEditingProfile(false)}>Cancel</button>
            <button className="save-btn" onClick={handleProfileUpdate}>Save Changes</button>
          </div>
        </div>
      ) : (
        <div className="profile-view">
          <div className="profile-section">
            <h3>Startup Information</h3>
            <div className="startup-navigation">
              <button
                className="nav-arrow-btn"
                onClick={handlePreviousStartup}
                disabled={founderStartups.length <= 1}
                aria-label="Previous Startup"
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>
              <span className="startup-counter">
                {founderStartups.length > 0 ? `${currentStartupIndex + 1} / ${founderStartups.length}` : '0 / 0'}
              </span>
              <button
                className="nav-arrow-btn"
                onClick={handleNextStartup}
                disabled={founderStartups.length <= 1}
                aria-label="Next Startup"
              >
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>
            <div className="profile-info-grid">
              <div className="info-item">
                <span className="info-label">Name:</span>
                <span className="info-value">{startup?.name || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Email:</span>
                <span className="info-value">{startup?.email || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Legal Status:</span>
                <span className="info-value">{startup?.legal_status || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Address:</span>
                <span className="info-value">{startup?.address || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Phone:</span>
                <span className="info-value">{startup?.phone || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Sector:</span>
                <span className="info-value">{startup?.sector || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Maturity:</span>
                <span className="info-value maturity-badge">{startup?.maturity || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Likes:</span>
                <span className="info-value">{startup?.likes ?? '0'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Dislikes:</span>
                <span className="info-value">{startup?.dislikes ?? '0'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Views:</span>
                <span className="info-value">{startup?.views ?? '0'}</span>
              </div>
            </div>
            <button className="edit-profile-btn" onClick={() => setIsEditingProfile(true)}>
              <i className="fa-solid fa-pen"></i> Edit Profile
            </button>
          </div>

          <div className="profile-section">
            <h3>Media & Documents</h3>
            <div className="media-section">
              <div className="upload-area">
                <i className="fa-solid fa-upload"></i>
                <p>Drag & drop files here or click to upload</p>
                <small>Supported formats: PDF, JPG, PNG (Max size: 10MB)</small>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="upload-btn">
                  {isUploading ? 'Uploading...' : 'Choose Files'}
                </label>
              </div>
              <div className="documents-list">
                {documents.length > 0 ? (
                  documents.map(document => (
                    <div className="document-item" key={document.id}>
                      <i className={`fa-solid ${document.type === 'pdf' ? 'fa-file-pdf' : 'fa-file-image'}`}></i>
                      <span>{document.name}</span>
                      <div className="document-actions">
                        <button onClick={() => handleViewDocument(document.id)}>
                          <i className="fa-solid fa-eye"></i>
                        </button>
                        <a
                          href={`http://localhost:3000/founder-documents/${founder?.id}/download/${document.id}`}
                          download={document.name}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ marginLeft: '8px' }}
                        >
                          <i className="fa-solid fa-download"></i>
                        </a>
                        <button onClick={() => handleDeleteDocument(document.id)}>
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-documents">No documents uploaded yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderOpportunities = () => (
    <div className="founder-opportunities">
      <h2>Opportunities</h2>
      <div className="opportunities-section">
        <h3>Project Calls</h3>
        <div className="opportunities-grid">
          {projectCalls.length > 0 ? (
            projectCalls.map(call => (
              <div className="opportunity-card" key={call.id}>
                <div className="opportunity-header">
                  <h4>{call.title}</h4>
                  <span className="deadline">Deadline: {new Date(call.deadline).toLocaleDateString()}</span>
                </div>
                <p>{call.requirements}</p>
                <button className="apply-btn">Apply Now</button>
              </div>
            ))
          ) : (
            <p className="no-data">No project calls available at the moment.</p>
          )}
        </div>
      </div>
      <div className="opportunities-section">
        <h3>Funding Opportunities</h3>
        <div className="opportunities-grid">
          {fundingOpportunities.length > 0 ? (
            fundingOpportunities.map(opportunity => (
              <div className="opportunity-card" key={opportunity.id}>
                <div className="opportunity-header">
                  <h4>{opportunity.title}</h4>
                  <span className="opportunity-type">{opportunity.type}</span>
                </div>
                <p>{opportunity.description}</p>
                <div className="opportunity-footer">
                  <span className="deadline">Deadline: {new Date(opportunity.deadline).toLocaleDateString()}</span>
                  <button className="details-btn">View Details</button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No funding opportunities available at the moment.</p>
          )}
        </div>
      </div>
      <div className="opportunities-section">
        <h3>Investor Matches</h3>
        <div className="matches-grid">
          {investorMatches.length > 0 ? (
            investorMatches.map(match => (
              <div className="match-card" key={match.id}>
                <div className="match-header">
                  <h4>{match.investor_name}</h4>
                  <div className="match-score">
                    <span>{match.match_score}%</span>
                    <div className="match-progress" style={{ width: `${match.match_score}%` }}></div>
                  </div>
                </div>
                <div className="match-details">
                  <p><strong>Focus:</strong> {match.investment_focus}</p>
                  <p><strong>Type:</strong> {match.investor_type}</p>
                </div>
                <div className="match-actions">
                  <button className="connect-btn">Connect</button>
                  <button className="view-profile-btn">View Profile</button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No investor matches available at the moment.</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderDebug = () => (
    <div className="debug-section">
      <h2>Debug Data</h2>
      <div className="debug-container">
        <h3>User Data</h3>
        <pre>{JSON.stringify(user, null, 2)}</pre>

        <h3>Founder Data</h3>
        <pre>{JSON.stringify(founder, null, 2)}</pre>

        <h3>Startup Data</h3>
        <pre>{JSON.stringify(startup, null, 2)}</pre>

        <h3>All Startups</h3>
        <pre>{JSON.stringify(founderStartups, null, 2)}</pre>

        <h3>Stats Data</h3>
        <pre>{JSON.stringify(stats, null, 2)}</pre>

        <h3>Funding Opportunities</h3>
        <pre>{JSON.stringify(fundingOpportunities, null, 2)}</pre>

        <h3>Investor Matches</h3>
        <pre>{JSON.stringify(investorMatches, null, 2)}</pre>

        <h3>Project Calls</h3>
        <pre>{JSON.stringify(projectCalls, null, 2)}</pre>

        <h3>Documents</h3>
        <pre>{JSON.stringify(documents, null, 2)}</pre>
      </div>
    </div>
  );

  const [showDebug, setShowDebug] = useState(false);

  return (
    <div className="founder-page fade-in">
      <div className="founder-header">
        <h1>Founder Portal</h1>
        <p>Manage your startup and explore opportunities</p>
      </div>
      <div className="founder-content">
        <div className="founder-navigation">
          <button
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <i className="fa-solid fa-chart-line"></i> Dashboard
          </button>
          <button
            className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="fa-solid fa-user"></i> My Profile
          </button>
          <button
            className={`nav-tab ${activeTab === 'opportunities' ? 'active' : ''}`}
            onClick={() => setActiveTab('opportunities')}
          >
            <i className="fa-solid fa-lightbulb"></i> Opportunities
          </button>
        </div>
        <div className="founder-tab-content">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'profile' && renderProfile()}
          {activeTab === 'opportunities' && renderOpportunities()}
          {showDebug && renderDebug()}
        </div>
      </div>
    </div>
  );
};

export default FounderPage;
