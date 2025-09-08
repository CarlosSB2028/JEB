import React from 'react';
import { EntityManagement } from './EntityManagement';
import { formatDate } from '../utils/formatters';
import { EntityManagementConfig } from '../interfaces/EntityManagementConfig.interface';
import { Startup } from '../interfaces/Startup.interface';
import { Event } from '../interfaces/Event.interface';
import { News } from '../interfaces/News.interface';
import { User } from '../interfaces/User.interface';
import { EntityConfig } from '../interfaces/EntityConfig.interface';
import { useEffect, useState } from 'react';

export type { Startup, Event, News, User };

export function useStartupOptions() {
  const [options, setOptions] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    fetch('/startups')
      .then(res => res.json())
      .then(startups => {
        setOptions(
          startups.map((s: { id: string, name: string }) => ({
            value: s.id,
            label: s.name,
          }))
        );
      });
  }, []);
  console.log('Startup options:', options);
  return options;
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
    { key: 'legal_status', label: 'Legal Status', type: 'text' },
    { key: 'address', label: 'Address', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'sector', label: 'Sector', type: 'text' },
    { key: 'maturity', label: 'Maturity', type: 'text' },
  ],
  viewFields: [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'legal_status', label: 'Legal Status' },
    { key: 'address', label: 'Address' },
    { key: 'phone', label: 'Phone' },
    { key: 'sector', label: 'Sector' },
    { key: 'maturity', label: 'Maturity' },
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
    { key: 'date', label: 'Date', type: 'date', required: false },
    { key: 'location', label: 'Location', type: 'text', required: false },
    { key: 'description', label: 'Description', type: 'textarea', required: false },
    { key: 'event_type', label: 'Event Type', type: 'text', required: false },
    { key: 'target_audience', label: 'Target Audience', type: 'text', required: false },
  ],
  viewFields: [
    { key: 'title', label: 'Title' },
    { key: 'date', label: 'Date', render: (value) => formatDate(value) },
    { key: 'location', label: 'Location' },
    { key: 'description', label: 'Description' },
    { key: 'event_type', label: 'Event Type' },
    { key: 'target_audience', label: 'Target Audience' },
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
    { key: 'news_date', label: 'Publication Date', type: 'date', required: false },
    { key: 'location', label: 'Location', type: 'text', required: false },
    { key: 'category', label: 'Content', type: 'textarea', required: false, rows: 6 },
    { key: 'startup_id', label: 'Startup', type: 'select', required: false, options: [] },
  ],
  viewFields: [
    { key: 'title', label: 'Title' },
    { key: 'summary', label: 'Summary' },
    { key: 'content', label: 'Content' },
    { key: 'news_date', label: 'Date', render: (value) => formatDate(value) },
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
