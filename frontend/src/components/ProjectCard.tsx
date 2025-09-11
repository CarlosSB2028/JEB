import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectCardProps } from '../interfaces/ProjectCardProps.interface';
import API from '../api/api';
import { useAuth } from '../AuthContext';

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [likes, setLikes] = useState(project.likes ?? 0);
  const [dislikes, setDislikes] = useState(project.dislikes ?? 0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [dislikeLoading, setDislikeLoading] = useState(false);

  const handleClick = () => {
    navigate(`/project/${project.id}`);
  };

  const getMaturityClass = () => {
    if (!project.maturity) return '';
    const maturity = project.maturity.trim();
    if (maturity.toLowerCase().includes('idea')) {
      return 'maturity-Idea';
    } else if (maturity.toLowerCase().includes('prototype')) {
      return 'maturity-Prototype';
    } else if (maturity.toLowerCase().includes('poc')) {
      return 'maturity-POC';
    } else if (maturity.toLowerCase().includes('mvp')) {
      return 'maturity-MVP';
    } else if (maturity.toLowerCase().includes('product-market fit') || maturity.toLowerCase().includes('pmf')) {
      return 'maturity-PMF';
    } else if (maturity.toLowerCase().includes('growth')) {
      return 'maturity-Growth';
    }
    return '';
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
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

  const handleDislike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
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

  return (
    <div className={`project-card ${getMaturityClass()}`} onClick={handleClick}>
      <h3 className="project-name">{project.name}</h3>
      <div className="project-info">
        <p className="project-sector">{project.sector || 'Secteur non spécifié'}</p>
        <p className="project-maturity">{project.maturity || 'Maturité non spécifiée'}</p>
      </div>
      <div className="project-engagement">
        <span>👍 {likes}</span>
        <span>👎 {dislikes}</span>
        {user && (
          <>
            <button onClick={handleLike} disabled={likeLoading} title="Like this project">Like</button>
            <button onClick={handleDislike} disabled={dislikeLoading} title="Dislike this project">Dislike</button>
          </>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
