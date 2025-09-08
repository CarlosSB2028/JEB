import { BaseEntity } from './BaseEntity.interface';
import { EntityManagementConfig } from './EntityManagementConfig.interface';

export interface EntityManagementProps<T extends BaseEntity> {
  config: EntityManagementConfig<T>;
  entities: T[];
  onDataChange: () => void;
}
