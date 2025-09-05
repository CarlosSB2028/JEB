import {User} from "./User.interface";

export interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}