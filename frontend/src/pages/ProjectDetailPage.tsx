import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ProjectList } from '../interfaces/Project.interface';
import API from '../api/api';

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<ProjectList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasIncrementedView = useRef(false);
  useEffect(() => {
    const fetchProjectDetail = async () => {
      try {
        if (!hasIncrementedView.current) {
          await API.post(`/startups/${id}/view`);
          hasIncrementedView.current = true;
        }
        const response = await API.get<ProjectList>(`/startups/${id}`);
        setProject(response.data);
      } catch (error) {
        console.error('Error fetching project details:', error);
        setError('Cannot load project details');
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleBack = () => {
    navigate('/ProjectsPage');
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <div className="text">Loading...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error || 'Project not found'}</p>
        <button onClick={handleBack}>Back to projects</button>
      </div>
    );
  }

  return (
    <div className="project-detail-container">
      <button className="back-button" onClick={handleBack}>Back to projects</button>
      <h1 className="project-title">{project.name}</h1>
      <div className="project-detail-content">
        <div className="project-detail-section">
          <h2>General Information</h2>
          <div className="detail-row">
            <span className="detail-label">Legal Status:</span>
            <span className="detail-value">{project.legal_status || 'Not specified'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Sector:</span>
            <span className="detail-value">{project.sector || 'Not specified'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Maturity:</span>
            <span className="detail-value">{project.maturity || 'Not specified'}</span>
          </div>
        </div>
        <div className="project-detail-section">
          <h2>Contact</h2>
          <div className="detail-row">
            <span className="detail-label">Email:</span>
            <span className="detail-value">{project.email}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Phone:</span>
            <span className="detail-value">{project.phone || 'Not specified'}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Address:</span>
            <span className="detail-value">{project.address || 'Not specified'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailPage;
