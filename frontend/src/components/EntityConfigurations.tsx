import React from 'react';
import { EntityManagement, EntityManagementConfig, BaseEntity } from './EntityManagement';
import { formatDate } from '../utils/formatters';

export interface Startup extends BaseEntity {
  name: string;
  description: string;
  email: string;
  website: string;
  logo: string;
  industry: string;
  founding_date: string;
  funds_raised: number;
  legal_status: string;
  address: string;
  phone: string;
}

export interface Event extends BaseEntity {
  title: string;
  description: string;
  date: string;
  location: string;
  poster: string;
}

export interface News extends BaseEntity {
  title: string;
  summary: string;
  content: string;
  publication_date: string;
  image: string;
}

export interface User extends BaseEntity {
  username: string;
  email: string;
  role: string;
  name?: string;
}

interface EntityConfig<T extends BaseEntity> {
  config: EntityManagementConfig<T>;
  data: T[];
  onRefresh: () => void;
}

export const ProjectsManagement: React.FC<EntityConfig<Startup>> = ({ config, data, onRefresh }) => {
  return <EntityManagement<Startup> config={config} entities={data} onDataChange={onRefresh} />;
};

export const EventsManagement: React.FC<EntityConfig<Event>> = ({ config, data, onRefresh }) => {
  return <EntityManagement<Event> config={config} entities={data} onDataChange={onRefresh} />;
};

export const NewsManagement: React.FC<EntityConfig<News>> = ({ config, data, onRefresh }) => {
  return <EntityManagement<News> config={config} entities={data} onDataChange={onRefresh} />;
};

export const UsersManagement: React.FC<EntityConfig<User>> = ({ config, data, onRefresh }) => {
  return <EntityManagement<User> config={config} entities={data} onDataChange={onRefresh} />;
};

export const startupConfig: EntityManagementConfig<Startup> = {
  entityType: 'Project',
  apiEndpoint: 'startups',
  columns: [
    { key: 'name', header: 'Name' },
    { key: 'industry', header: 'Industry' },
    { key: 'email', header: 'Email' },
    { key: 'founding_date', header: 'Founded', render: (value) => formatDate(value) },
  ],
  formFields: [
    { key: 'name', label: 'Name', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'website', label: 'Website', type: 'url' },
    { key: 'logo', label: 'Logo URL', type: 'url' },
    { key: 'industry', label: 'Industry', type: 'text', required: true },
    { key: 'founding_date', label: 'Founding Date', type: 'date' },
    { key: 'funds_raised', label: 'Funds Raised (€)', type: 'number' },
    { key: 'legal_status', label: 'Legal Status', type: 'text' },
    { key: 'address', label: 'Address', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
  ],
  viewFields: [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    { key: 'email', label: 'Email' },
    { key: 'website', label: 'Website', render: (value) => value ?
      <a href={value} target="_blank" rel="noopener noreferrer">{value}</a> : 'N/A' },
    { key: 'logo', label: 'Logo', render: (value) => value ?
      <img src={value} alt="Logo" style={{ maxWidth: '100px', maxHeight: '100px' }} /> : 'N/A' },
    { key: 'industry', label: 'Industry' },
    { key: 'founding_date', label: 'Founded', render: (value) => formatDate(value) },
    { key: 'funds_raised', label: 'Funds Raised', render: (value) => value ? `€${value}` : 'N/A' },
    { key: 'legal_status', label: 'Legal Status' },
    { key: 'address', label: 'Address' },
    { key: 'phone', label: 'Phone' },
  ],
  emptyEntity: () => ({
    name: '',
    description: '',
    email: '',
    website: '',
    logo: '',
    industry: '',
    founding_date: '',
    funds_raised: 0,
    legal_status: '',
    address: '',
    phone: '',
  }),
  entityToFormData: (entity) => ({
    name: entity.name,
    description: entity.description,
    email: entity.email,
    website: entity.website,
    logo: entity.logo,
    industry: entity.industry,
    founding_date: entity.founding_date,
    funds_raised: entity.funds_raised,
    legal_status: entity.legal_status,
    address: entity.address,
    phone: entity.phone,
  }),
};

export const eventConfig: EntityManagementConfig<Event> = {
  entityType: 'Event',
  apiEndpoint: 'events',
  columns: [
    { key: 'title', header: 'Title' },
    { key: 'date', header: 'Date', render: (value) => formatDate(value) },
    { key: 'location', header: 'Location' },
  ],
  formFields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'date', label: 'Date', type: 'date', required: true },
    { key: 'location', label: 'Location', type: 'text', required: true },
    { key: 'poster', label: 'Poster URL', type: 'url' },
  ],
  viewFields: [
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description' },
    { key: 'date', label: 'Date', render: (value) => formatDate(value) },
    { key: 'location', label: 'Location' },
    { key: 'poster', label: 'Poster', render: (value) => value ?
      <img src={value} alt="Poster" style={{ maxWidth: '200px', maxHeight: '200px' }} /> : 'N/A' },
  ],
  emptyEntity: () => ({
    title: '',
    description: '',
    date: '',
    location: '',
    poster: '',
  }),
  entityToFormData: (entity) => ({
    title: entity.title,
    description: entity.description,
    date: entity.date,
    location: entity.location,
    poster: entity.poster,
  }),
  transformForApi: (formData) => ({
    name: formData.title,
    dates: formData.date,
    description: formData.description,
    location: formData.location,
  }),
  transformFromApi: (apiData) => ({
    id: apiData.id,
    title: apiData.name,
    description: apiData.description,
    date: apiData.dates,
    location: apiData.location || '',
    poster: '',
  }),
};

export const newsConfig: EntityManagementConfig<News> = {
  entityType: 'News',
  apiEndpoint: 'news',
  columns: [
    { key: 'title', header: 'Title' },
    { key: 'publication_date', header: 'Date', render: (value) => formatDate(value) },
  ],
  formFields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'summary', label: 'Summary', type: 'textarea', required: true },
    { key: 'content', label: 'Content', type: 'textarea', required: true, rows: 6 },
    { key: 'publication_date', label: 'Publication Date', type: 'date', required: true },
    { key: 'image', label: 'Image URL', type: 'url' },
  ],
  viewFields: [
    { key: 'title', label: 'Title' },
    { key: 'summary', label: 'Summary' },
    { key: 'content', label: 'Content' },
    { key: 'publication_date', label: 'Date', render: (value) => formatDate(value) },
    { key: 'image', label: 'Image', render: (value) => value ? 
      <img src={value} alt="News Image" style={{ maxWidth: '200px', maxHeight: '200px' }} /> : 'N/A' },
  ],
  emptyEntity: () => ({
    title: '',
    summary: '',
    content: '',
    publication_date: '',
    image: '',
  }),
  entityToFormData: (entity) => ({
    title: entity.title,
    summary: entity.summary,
    content: entity.content,
    publication_date: entity.publication_date,
    image: entity.image,
  }),
};

export const userConfig: EntityManagementConfig<User> = {
  entityType: 'User',
  apiEndpoint: 'users',
  columns: [
    { key: 'username', header: 'Username' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role' },
  ],
  formFields: [
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'role', label: 'Role', type: 'select', required: true, options: ['admin', 'user'] },
  ],
  viewFields: [
    { key: 'username', label: 'Username' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
  ],
  emptyEntity: () => ({
    username: '',
    email: '',
    role: '',
  }),
  entityToFormData: (entity) => ({
    username: entity.username,
    email: entity.email,
    role: entity.role,
  }),
};
