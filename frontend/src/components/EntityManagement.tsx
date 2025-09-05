import React, { useState } from 'react';
import axios from 'axios';
import { Modal } from '../pages/GlobalDashboardPage';
import '../../SCSS/EntityManagement.scss';

export interface BaseEntity {
  id: number;
  [key: string]: any;
}

export interface EntityManagementConfig<T extends BaseEntity> {
  entityType: string;
  apiEndpoint: string;
  columns: {
    key: keyof T;
    header: string;
    render?: (value: any, entity: T) => React.ReactNode;
  }[];
  formFields: {
    key: keyof T;
    label: string;
    type: 'text' | 'email' | 'number' | 'textarea' | 'date' | 'select' | 'url';
    required?: boolean;
    options?: string[];
    placeholder?: string;
    rows?: number;
  }[];
  viewFields: {
    key: keyof T;
    label: string;
    render?: (value: any, entity: T) => React.ReactNode;
  }[];
  emptyEntity: () => Partial<T>;
  entityToFormData: (entity: T) => Partial<T>;
  transformForApi?: (formData: Partial<T>) => any;
  transformFromApi?: (apiData: any) => Partial<T>;
}

interface EntityManagementProps<T extends BaseEntity> {
  config: EntityManagementConfig<T>;
  entities: T[];
  onDataChange: () => void;
}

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

  return (
    <div className="management-section">
      <h2>{config.entityType} Management</h2>
      <button className="add-button" onClick={openAddModal}>
        <i className="fa-solid fa-plus"></i> Add {config.entityType}
      </button>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            {config.columns.map(column => (
              <th key={column.key.toString()}>{column.header}</th>
            ))}
            <th style={{ textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {entities.map(entity => (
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
                <button className="action-btn view" onClick={() => openViewModal(entity)}>
                  <i className="fa-solid fa-eye"></i>
                </button>
                <button className="action-btn edit" onClick={() => openEditModal(entity)}>
                  <i className="fa-solid fa-pen"></i>
                </button>
                <button className="action-btn delete" onClick={() => openDeleteModal(entity)}>
                  <i className="fa-solid fa-trash"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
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
                  {field.options?.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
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
                  {field.options?.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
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
