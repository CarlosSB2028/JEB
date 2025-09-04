import React, { useState, useEffect } from 'react';
import API from '../api/api';
import { ProjectList } from '../interfaces/Project.interface';

interface FilterProps {
  onFilterChange: (filters: FilterState) => void;
  initialFilters?: FilterState;
}

export interface FilterState {
  searchTerm: string;
  selectedSectors: string[];
  selectedMaturityLevels: string[];
  sortOrder: 'asc' | 'desc' | null;
}

const ProjectFilters: React.FC<FilterProps> = ({ onFilterChange, initialFilters }) => {
  const [searchTerm, setSearchTerm] = useState(initialFilters?.searchTerm || '');
  const [sectors, setSectors] = useState<string[]>([]);
  const [maturityLevels, setMaturityLevels] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>(initialFilters?.selectedSectors || []);
  const [selectedMaturityLevels, setSelectedMaturityLevels] = useState<string[]>(initialFilters?.selectedMaturityLevels || []);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | null>(initialFilters?.sortOrder || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFilterOptions = async () => {
      setLoading(true);
      try {
        const response = await API.get<ProjectList[]>('/startups');

        const uniqueSectors = [...new Set(
          response.data
            .map((project) => project.sector)
            .filter((sector): sector is string => !!sector)
        )];

        const uniqueMaturityLevels = [...new Set(
          response.data
            .map((project) => project.maturity)
            .filter((maturity): maturity is string => !!maturity)
        )];

        setSectors(uniqueSectors);
        setMaturityLevels(uniqueMaturityLevels);
      } catch (error) {
        console.error('Error fetching filter options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilterOptions();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSectorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    if (checked) {
      setSelectedSectors(prev => [...prev, value]);
    } else {
      setSelectedSectors(prev => prev.filter(sector => sector !== value));
    }
  };

  const handleMaturityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    if (checked) {
      setSelectedMaturityLevels(prev => [...prev, value]);
    } else {
      setSelectedMaturityLevels(prev => prev.filter(maturity => maturity !== value));
    }
  };

  const handleSortChange = () => {
    if (sortOrder === null) {
      setSortOrder('asc');
    } else if (sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortOrder(null);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSectors([]);
    setSelectedMaturityLevels([]);
    setSortOrder(null);

    onFilterChange({
      searchTerm: '',
      selectedSectors: [],
      selectedMaturityLevels: [],
      sortOrder: null
    });
  };

  const applyFilters = () => {
    onFilterChange({
      searchTerm,
      selectedSectors,
      selectedMaturityLevels,
      sortOrder
    });
  };

  useEffect(() => {
    if (initialFilters) {
      setSearchTerm(initialFilters.searchTerm || '');
      setSelectedSectors(initialFilters.selectedSectors || []);
      setSelectedMaturityLevels(initialFilters.selectedMaturityLevels || []);
      setSortOrder(initialFilters.sortOrder || null);
    }
  }, [initialFilters]);

  return (
    <div className="project-filters">
      <h2>Filtres</h2>
      <div className="filter-section">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>

        <div className="sort-filter">
          <button
            onClick={handleSortChange}
            className={`sort-button ${sortOrder ? 'active' : ''}`}
            type="button"
          >
            Trier par nom {sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : ''}
          </button>
        </div>
      </div>

      <div className="filter-section">
        <h3>Secteurs</h3>
        {loading ? (
          <p>Chargement des secteurs...</p>
        ) : (
          <div className="checkbox-group">
            {sectors.map(sector => (
              <div key={sector} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`sector-${sector}`}
                  value={sector}
                  checked={selectedSectors.includes(sector)}
                  onChange={handleSectorChange}
                />
                <label htmlFor={`sector-${sector}`}>{sector}</label>
              </div>
            ))}
            {sectors.length === 0 && <p>Aucun secteur disponible</p>}
          </div>
        )}
      </div>

      <div className="filter-section">
        <h3>Maturité</h3>
        {loading ? (
          <p>Chargement des niveaux de maturité...</p>
        ) : (
          <div className="checkbox-group">
            {maturityLevels.map(maturity => (
              <div key={maturity} className="checkbox-item">
                <input
                  type="checkbox"
                  id={`maturity-${maturity}`}
                  value={maturity}
                  checked={selectedMaturityLevels.includes(maturity)}
                  onChange={handleMaturityChange}
                />
                <label htmlFor={`maturity-${maturity}`}>{maturity}</label>
              </div>
            ))}
            {maturityLevels.length === 0 && <p>Aucun niveau de maturité disponible</p>}
          </div>
        )}
      </div>

      <div className="filter-buttons">
        <button onClick={applyFilters} className="apply-filters-button">
          Appliquer les filtres
        </button>
        <button onClick={clearFilters} className="clear-filters-button">
          Effacer les filtres
        </button>
      </div>
    </div>
  );
};

export default ProjectFilters;
