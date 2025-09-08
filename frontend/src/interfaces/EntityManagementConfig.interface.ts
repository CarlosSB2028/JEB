import { BaseEntity } from './BaseEntity.interface';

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
    options?: string[] | { value: string; label: string }[]; // <-- allow array of objects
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
