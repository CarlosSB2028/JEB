import React, { useEffect, useState, useCallback } from 'react';
import { ProjectList } from '../interfaces/Project.interface';
import ProjectCard from '../components/ProjectCard';
import ProjectFilters from '../components/ProjectFilters';
import { FilterState } from '../interfaces/Filter.interface';
import Pagination from '../components/Pagination';
import API from '../api/api';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectList[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<ProjectList[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [projectsPerPage] = useState(16);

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
      setCurrentPage(1);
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
  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const [windowWidth, setWindowWidth] = useState(1200);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const calculateMinHeight = () => {
    const projectsPerRow = windowWidth > 1200 ? 4 : windowWidth > 992 ? 3 : windowWidth > 576 ? 2 : 1;
    const rowCount = Math.ceil(currentProjects.length / projectsPerRow);
    return rowCount < 4 ? '500px' : 'auto';
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <div className="text">Loading...</div>
      </div>
    );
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
            <div className="projects-grid" style={{ minHeight: calculateMinHeight() }}>
              {currentProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </div>
      {filteredProjects.length > 0 && (
        <div className="pagination-wrapper">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
