import { BaseEntity } from './BaseEntity.interface';
import { EntityManagementConfig } from './EntityManagementConfig.interface';

export interface EntityConfig<T extends BaseEntity> {
  config: EntityManagementConfig<T>;
  data: T[];
  onRefresh: () => void;
}
