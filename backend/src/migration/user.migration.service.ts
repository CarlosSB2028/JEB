import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { UsersService } from '../users/users.service';
import { UserDTO } from '../users/user.model';

@Injectable()
export class UserMigrationService {
  private readonly logger = new Logger(UserMigrationService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async migrateUsers(): Promise<void> {
    console.log('User migration started');
    const apiUrl = this.configService.get<string>('JEB_API_URL');
    const apiKey = this.configService.get<string>('JEB_API_KEY');
    try {
      const response = await axios.get(`${apiUrl}/users`, {
        headers: {
          'X-Group-Authorization': apiKey || '',
        },
      });
      const users = response.data as any[];

      for (const rawUser of users) {
        const user: UserDTO = new UserDTO({
          id: rawUser.id,
          name: rawUser.name,
          email: rawUser.email,
          password: rawUser.password,
          role: rawUser.role,
          founderId: rawUser.founder_id ?? rawUser.founderId,
          investorId: rawUser.investor_id ?? rawUser.investorId,
        });
        try {
          const existing = await this.usersService.findByEmail(user.email);
          if (existing) {
            await this.usersService.update(existing.id, user);
          } else {
            await this.usersService.create(user);
          }
        } catch (err) {
          this.logger.error(`Failed to process user ${user.email}: ${err.message}`);
        }
      }
      this.logger.log('User migration completed');
    } catch (error) {
      this.logger.error('Failed to fetch users from API', error);
    }
  }
}