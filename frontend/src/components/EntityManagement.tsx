import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { Modal } from '../pages/GlobalDashboardPage';
import '../../SCSS/EntityManagement.scss';
import { BaseEntity } from '../interfaces/BaseEntity.interface';
import { EntityManagementProps } from '../interfaces/EntityManagementProps.interface';
import Pagination from './Pagination';

export function EntityManagement<T extends BaseEntity>({
  config,
  entities,
  onDataChange
}: EntityManagementProps<T>) {
  const [selectedEntity, setSelectedEntity] = useState<T | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<T>>(config.emptyEntity());
  const [sortField, setSortField] = useState<keyof T | 'id'>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [paginatedEntities, setPaginatedEntities] = useState<T[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openViewModal = (entity: T) => {
    setSelectedEntity(entity);
    setIsViewModalOpen(true);
  };

  const openEditModal = (entity: T) => {
    setSelectedEntity(entity);
    setFormData(config.entityToFormData(entity));
    setIsEditModalOpen(true);
  };

  const openAddModal = () => {
    setFormData(config.emptyEntity());
    setIsAddModalOpen(true);
  };

  const openDeleteModal = (entity: T) => {
    setSelectedEntity(entity);
    setIsDeleteModalOpen(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log(`Sending data to create ${config.entityType}:`, formData);
      const token = localStorage.getItem('token');
      const dataToSend = config.transformForApi ? config.transformForApi(formData) : formData;
      const response = await axios.post(`http://localhost:3000/${config.apiEndpoint}`, dataToSend, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`${config.entityType} created successfully:`, response.data);
      setIsAddModalOpen(false);
      onDataChange();
    } catch (error: any) {
      console.error(`Error adding ${config.entityType}:`, error);
      let errorMessage = `Failed to add ${config.entityType}. Please try again.`;
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        errorMessage = `Error ${error.response.status}: ${error.response.data.message || 'Unknown error'}`;
      }
      alert(errorMessage);
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntity) return;

    try {
      console.log(`Sending data to update ${config.entityType}:`, formData);
      const token = localStorage.getItem('token');
      const dataToSend = config.transformForApi ? config.transformForApi(formData) : formData;
      const response = await axios.put(`http://localhost:3000/${config.apiEndpoint}/${selectedEntity.id}`, dataToSend, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`${config.entityType} updated successfully:`, response.data);
      setIsEditModalOpen(false);
      onDataChange();
    } catch (error: any) {
      console.error(`Error updating ${config.entityType}:`, error);
      let errorMessage = `Failed to update ${config.entityType}. Please try again.`;
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        errorMessage = `Error ${error.response.status}: ${error.response.data.message || 'Unknown error'}`;
      }
      alert(errorMessage);
    }
  };

  const handleDelete = async () => {
    if (!selectedEntity) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/${config.apiEndpoint}/${selectedEntity.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsDeleteModalOpen(false);
      onDataChange();
    } catch (error: any) {
      console.error(`Error deleting ${config.entityType}:`, error);
      let errorMessage = `Failed to delete ${config.entityType}. Please try again.`;
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
        errorMessage = `Error ${error.response.status}: ${error.response.data.message || 'Unknown error'}`;
      }
      alert(errorMessage);
    }
  };

  const handleSort = (field: keyof T | 'id') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSearchField = (): keyof T => {
    switch (config.entityType.toLowerCase()) {
      case 'project':
      case 'startup':
        return 'name' as keyof T;
      case 'event':
        return 'title' as keyof T;
      case 'news':
        return 'title' as keyof T;
      case 'user':
        return 'username' as keyof T;
      default:
        if ('name' in config.emptyEntity()) return 'name' as keyof T;
        if ('title' in config.emptyEntity()) return 'title' as keyof T;
        return config.columns[0]?.key || ('id' as keyof T);
    }
  };

  const filteredEntities = useMemo(() => {
    if (!searchTerm.trim()) return entities;

    const searchField = getSearchField();
    return entities.filter(entity => {
      const value = entity[searchField];
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [entities, searchTerm]);

  const sortedEntities = useMemo(() => {
    return [...filteredEntities].sort((a, b) => {
      let valueA: any = sortField === 'id' ? a.id : a[sortField];
      let valueB: any = sortField === 'id' ? b.id : b[sortField];

      if (valueA === null || valueA === undefined) valueA = '';
      if (valueB === null || valueB === undefined) valueB = '';

      if (sortField === 'id') {
        const numA = parseInt(String(valueA), 10);
        const numB = parseInt(String(valueB), 10);
        if (!isNaN(numA) && !isNaN(numB)) {
          return sortDirection === 'asc' ? numA - numB : numB - numA;
        }
      }

      if (typeof valueA === 'string' && typeof valueB === 'string' && !isNaN(Number(valueA)) && !isNaN(Number(valueB))) {
        const numA = Number(valueA);
        const numB = Number(valueB);
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      }

      const strA = typeof valueA === 'string' || typeof valueA === 'number' ? String(valueA).toLowerCase() : '';
      const strB = typeof valueB === 'string' || typeof valueB === 'number' ? String(valueB).toLowerCase() : '';

      if (sortDirection === 'asc') {
        return strA.localeCompare(strB);
      } else {
        return strB.localeCompare(strA);
      }
    });
  }, [filteredEntities, sortField, sortDirection]);

  useEffect(() => {
    setTotalItems(sortedEntities.length);
    setTotalPages(Math.ceil(sortedEntities.length / itemsPerPage));

    setCurrentPage(1);
  }, [sortedEntities, itemsPerPage]);

  const currentItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedEntities.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedEntities, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const tableElement = document.querySelector('.data-table');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const searchFieldName = () => {
    const field = getSearchField();
    return field.toString().charAt(0).toUpperCase() + field.toString().slice(1);
  };

  return (
    <div className="management-section">
      <h2>{config.entityType} Management</h2>
      <div className="management-toolbar">
        <button className="add-button" onClick={openAddModal}>
          <i className="fa-solid fa-plus"></i> Add {config.entityType}
        </button>
        <div className="search-container">
          <label htmlFor="entity-search" className="sr-only">Search by {searchFieldName()}</label>
          <input
            type="text"
            id="entity-search"
            placeholder={`Search by ${searchFieldName()}...`}
            value={searchTerm}
            onChange={handleSearchChange}
            className="search-input"
            aria-label={`Search by ${searchFieldName()}`}
          />
          <i className="fa-solid fa-search search-icon"></i>
        </div>
      </div>
      <table className={"data-table"}>
        <thead>
          <tr>
            <th>
              ID
              <button
                className="sort-button"
                onClick={() => handleSort('id')}
                title={sortDirection === 'asc' ? "Sort Z to A" : "Sort A to Z"}
              >
                {sortField === 'id' && (
                  sortDirection === 'asc'
                    ? <i className="fa-solid fa-arrow-up-z-a"></i>
                    : <i className="fa-solid fa-arrow-down-z-a"></i>
                )}
                {sortField !== 'id' && <i className="fa-solid fa-sort"></i>}
              </button>
            </th>
            {config.columns.map(column => (
              <th key={column.key.toString()}>
                {column.header}
                <button
                  className="sort-button"
                  onClick={() => handleSort(column.key)}
                  title={sortDirection === 'asc' ? "Sort Z to A" : "Sort A to Z"}
                >
                  {sortField === column.key && (
                    sortDirection === 'asc'
                      ? <i className="fa-solid fa-arrow-up-z-a"></i>
                      : <i className="fa-solid fa-arrow-down-z-a"></i>
                  )}
                  {sortField !== column.key && <i className="fa-solid fa-sort"></i>}
                </button>
              </th>
            ))}
            <th style={{ textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.length > 0 ? (
            currentItems.map(entity => (
              <tr key={entity.id}>
                <td>{entity.id}</td>
                {config.columns.map(column => (
                  <td key={column.key.toString()}>
                    {column.render
                      ? column.render(entity[column.key], entity)
                      : entity[column.key] || 'N/A'}
                  </td>
                ))}
                <td className="actions">
                  <button 
                    className="action-btn view" 
                    onClick={() => openViewModal(entity)}
                    aria-label={`View ${config.entityType} details`}
                    title={`View ${config.entityType} details`}
                  >
                    <i className="fa-solid fa-eye" aria-hidden="true"></i>
                  </button>
                  <button 
                    className="action-btn edit" 
                    onClick={() => openEditModal(entity)}
                    aria-label={`Edit ${config.entityType}`}
                    title={`Edit ${config.entityType}`}
                  >
                    <i className="fa-solid fa-pen" aria-hidden="true"></i>
                  </button>
                  <button 
                    className="action-btn delete" 
                    onClick={() => openDeleteModal(entity)}
                    aria-label={`Delete ${config.entityType}`}
                    title={`Delete ${config.entityType}`}
                  >
                    <i className="fa-solid fa-trash" aria-hidden="true"></i>
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={config.columns.length + 2} className="no-data">
                {searchTerm ? 'No results found for your search.' : 'No data available.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {totalItems > 0 && (
        <div className="pagination-container">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={`View ${config.entityType} Details`}
      >
        {selectedEntity && (
          <div className="dashboard-view-details">
            <div className="detail-item">
              <span className="label">ID:</span>
              <span className="value">{selectedEntity.id}</span>
            </div>
            {config.viewFields.map(field => (
              <div key={field.key.toString()} className="detail-item">
                <span className="label">{field.label}:</span>
                <span className="value">
                  {field.render
                    ? field.render(selectedEntity[field.key], selectedEntity)
                    : selectedEntity[field.key] || 'N/A'}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={`Add New ${config.entityType}`}
      >
        <form onSubmit={handleSubmitAdd} className="dashboard-modal-form">
          {config.formFields.map(field => (
            <div key={field.key.toString()} className="dashboard-form-group">
              <label htmlFor={field.key.toString()}>{field.label} {field.required && '*'}</label>
              {field.type === 'textarea' ? (
                <textarea
                  id={field.key.toString()}
                  name={field.key.toString()}
                  value={formData[field.key] as string || ''}
                  onChange={handleInputChange}
                  rows={field.rows || 3}
                  required={field.required}
                  placeholder={field.placeholder}
                />
              ) : field.type === 'select' ? (
                <select
                  id={field.key.toString()}
                  name={field.key.toString()}
                  value={formData[field.key] as string || ''}
                  onChange={handleInputChange}
                  required={field.required}
                >
                  <option value="">{`Select ${field.label}`}</option>
                  {Array.isArray(field.options) &&
                    field.options.map(option =>
                      typeof option === 'string'
                        ? <option key={option} value={option}>{option}</option>
                        : <option key={option.value} value={option.value}>{option.label}</option>
                    )
                  }
                </select>
              ) : (
                <input
                  type={field.type}
                  id={field.key.toString()}
                  name={field.key.toString()}
                  value={formData[field.key] as string || ''}
                  onChange={handleInputChange}
                  required={field.required}
                  placeholder={field.placeholder}
                  min={field.type === 'number' ? 0 : undefined}
                />
              )}
            </div>
          ))}
          <div className="dashboard-form-actions">
            <button type="button" className="dashboard-cancel-btn" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="dashboard-submit-btn">
              Add {config.entityType}
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit ${config.entityType}`}
      >
        <form onSubmit={handleSubmitEdit} className="dashboard-modal-form">
          {config.formFields.map(field => (
            <div key={field.key.toString()} className="dashboard-form-group">
              <label htmlFor={`edit-${field.key.toString()}`}>{field.label} {field.required && '*'}</label>
              {field.type === 'textarea' ? (
                <textarea
                  id={`edit-${field.key.toString()}`}
                  name={field.key.toString()}
                  value={formData[field.key] as string || ''}
                  onChange={handleInputChange}
                  rows={field.rows || 3}
                  required={field.required}
                  placeholder={field.placeholder}
                />
              ) : field.type === 'select' ? (
                <select
                  id={`edit-${field.key.toString()}`}
                  name={field.key.toString()}
                  value={formData[field.key] as string || ''}
                  onChange={handleInputChange}
                  required={field.required}
                >
                  <option value="">{`Select ${field.label}`}</option>
                  {Array.isArray(field.options) &&
                    field.options.map(option =>
                      typeof option === 'string'
                        ? <option key={option} value={option}>{option}</option>
                        : <option key={option.value} value={option.value}>{option.label}</option>
                    )
                  }
                </select>
              ) : (
                <input
                  type={field.type}
                  id={`edit-${field.key.toString()}`}
                  name={field.key.toString()}
                  value={formData[field.key] as string || ''}
                  onChange={handleInputChange}
                  required={field.required}
                  placeholder={field.placeholder}
                  min={field.type === 'number' ? 0 : undefined}
                />
              )}
            </div>
          ))}
          <div className="dashboard-form-actions">
            <button type="button" className="dashboard-cancel-btn" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="dashboard-submit-btn">
              Update {config.entityType}
            </button>
          </div>
        </form>
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Delete"
      >
        <div className="dashboard-delete-confirmation">
          <p>Are you sure you want to delete {config.entityType} "{selectedEntity?.name || selectedEntity?.title}"?</p>
          <p className="warning">This action cannot be undone.</p>
          <div className="dashboard-form-actions">
            <button className="dashboard-cancel-btn" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </button>
            <button className="dashboard-delete-btn" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
