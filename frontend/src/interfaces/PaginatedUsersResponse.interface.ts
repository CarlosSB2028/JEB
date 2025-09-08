import { User } from '../components/EntityConfigurations';

export interface PaginatedUsersResponse {
  users: User[];
  pages: number;
  total: number;
}
