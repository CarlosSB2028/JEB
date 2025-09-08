import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectList } from '../interfaces/Project.interface';
import { ProjectCardProps } from '../interfaces/ProjectCardProps.interface';

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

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

  return (
    <div className={`project-card ${getMaturityClass()}`} onClick={handleClick}>
      <h3 className="project-name">{project.name}</h3>
      <div className="project-info">
        <p className="project-sector">{project.sector || 'Secteur non spécifié'}</p>
        <p className="project-maturity">{project.maturity || 'Maturité non spécifiée'}</p>
      </div>
    </div>
  );
};

export default ProjectCard;
