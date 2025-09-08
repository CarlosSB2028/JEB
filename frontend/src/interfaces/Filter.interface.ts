export interface FilterState {
  searchTerm: string;
  selectedSectors: string[];
  selectedMaturityLevels: string[];
  sortOrder: 'asc' | 'desc' | null;
}

export interface FilterProps {
  onFilterChange: (filters: FilterState) => void;
  initialFilters?: FilterState;
}
