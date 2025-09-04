import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectList } from '../interfaces/Project.interface';

interface ProjectCardProps {
  project: ProjectList;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/project/${project.id}`);
  };

  return (
    <div className="project-card" onClick={handleClick}>
      <h3 className="project-name">{project.name}</h3>
      <div className="project-info">
        <p className="project-sector">{project.sector || 'Secteur non spécifié'}</p>
        <p className="project-maturity">{project.maturity || 'Maturité non spécifiée'}</p>
      </div>
    </div>
  );
};

export default ProjectCard;
