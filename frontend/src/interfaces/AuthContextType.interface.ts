import {User} from "../../../backend/src/entities/user.entity";

export interface AuthContextType {
  user: User | null;
  login: (user: { id: any; name: any; email: any; password: string }) => void;
  logout: () => void;
}