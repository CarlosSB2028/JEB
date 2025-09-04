import React, { useEffect, useState, useCallback } from 'react';
import { ProjectList } from '../interfaces/Project.interface';
import ProjectCard from '../components/ProjectCard';
import ProjectFilters, { FilterState } from '../components/ProjectFilters';
import API from '../api/api';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectList[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<ProjectList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentFilters, setCurrentFilters] = useState<FilterState>({
    searchTerm: '',
    selectedSectors: [],
    selectedMaturityLevels: [],
    sortOrder: null
  });

  const fetchProjects = useCallback(async (filters?: FilterState) => {
    setLoading(true);
    try {
      let queryParams = '';

      if (filters) {
        const params = new URLSearchParams();

        if (filters.searchTerm) {
          params.append('name', filters.searchTerm);
        }

        if (filters.selectedSectors.length > 0) {
          params.append('sector', filters.selectedSectors.join(','));
        }

        if (filters.selectedMaturityLevels.length > 0) {
          params.append('maturity', filters.selectedMaturityLevels.join(','));
        }

        if (filters.sortOrder) {
          params.append('sort', `name:${filters.sortOrder}`);
        }

        queryParams = params.toString() ? `?${params.toString()}` : '';
      }

      const response = await API.get<ProjectList[]>(`/startups${queryParams}`);
      setProjects(response.data);
      setFilteredProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setError('Impossible de charger les projets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleFilterChange = useCallback((filters: FilterState) => {
    setCurrentFilters(filters);

    if (!filters.searchTerm && filters.selectedSectors.length === 0 &&
        filters.selectedMaturityLevels.length === 0 && !filters.sortOrder) {
      fetchProjects();
      return;
    }

    fetchProjects(filters);
  }, [fetchProjects]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Erreur</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="projects-page">
      <h1 className="projects-title">Projects</h1>

      <div className="projects-container">
        <div className="projects-sidebar">
          <ProjectFilters
            onFilterChange={handleFilterChange}
            initialFilters={currentFilters}
          />
        </div>

        <div className="projects-content">
          {filteredProjects.length === 0 ? (
            <p className="no-projects">No projects match your criteria</p>
          ) : (
            <div className="projects-grid">
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectsPage;
