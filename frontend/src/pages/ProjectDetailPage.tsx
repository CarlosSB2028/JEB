import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ProjectList } from '../interfaces/Project.interface';
import { useAuth } from '../AuthContext';
import API from '../api/api';

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<ProjectList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const [likes, setLikes] = useState<number>(0);
  const [dislikes, setDislikes] = useState<number>(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [dislikeLoading, setDislikeLoading] = useState(false);

  useEffect(() => {
    const fetchProjectDetail = async () => {
      try {
        await API.post(`/startups/${id}/view`);
        const response = await API.get<ProjectList>(`/startups/${id}`);
        setProject(response.data);
        setLikes(response.data.likes ?? 0);
        setDislikes(response.data.dislikes ?? 0);
      } catch (error) {
        console.error('Error fetching project details:', error);
        setError('Cannot load project details');
      } finally {
        setLoading(false);
      }
    };
    fetchProjectDetail();
  }, [id]);

  const handleLike = async () => {
    if (!user || !project) return;
    setLikeLoading(true);
    try {
      const res = await API.post(`/startups/${project.id}/engagement`, {
        userId: user.id,
        startupId: project.id,
        action: 'like',
      });
      const data = res.data as { likes: number; dislikes: number };
      setLikes(data.likes);
      setDislikes(data.dislikes);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDislike = async () => {
    if (!user || !project) return;
    setDislikeLoading(true);
    try {
      const res = await API.post(`/startups/${project.id}/engagement`, {
        userId: user.id,
        startupId: project.id,
        action: 'dislike',
      });
      const data = res.data as { likes: number; dislikes: number };
      setLikes(data.likes);
      setDislikes(data.dislikes);
    } finally {
      setDislikeLoading(false);
    }
  };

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
        <div className="project-detail-section">
          <h2>Engagement</h2>
          <div className="engagement-row">
            <i className="fa-solid fa-thumbs-up"></i>
            <span>{likes}</span>
            <i className="fa-solid fa-thumbs-down"></i>
            <span>{dislikes}</span>
            {user && (
              <>
                <button onClick={handleLike} disabled={likeLoading} title="Like this project">Like</button>
                <button onClick={handleDislike} disabled={dislikeLoading} title="Dislike this project">Dislike</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailPage;
