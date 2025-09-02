import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) {}

    async getAllUsers(page: number = 1, limit: number = 10): Promise<{ users: User[]; total: number; pages: number }> {
        try {
            const [users, total] = await this.usersRepository.findAndCount({
                skip: (page - 1) * limit,
                take: limit,
                order: {
                    name: 'ASC',
                },
            });

            const pages = Math.ceil(total / limit);

            return {
                users,
                total,
                pages,
            };
        } catch (error) {
            console.error('Error fetching users:', error);
            throw new HttpException('Erreur lors de la récupération des utilisateurs', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    async createUser(name: string, email: string, password: string): Promise<User> {
        try {
            const existingUser = await this.usersRepository.findOne({ where: { email } });
            if (existingUser) {
                throw new HttpException('Cet email est déjà utilisé', HttpStatus.CONFLICT);
            }

            const user = this.usersRepository.create({ name: name, email, password });
            return await this.usersRepository.save(user);
        } catch (error) {
            console.error('Error creating user:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Erreur lors de la création de l\'utilisateur', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    findByUsernameOrEmail(identifier: string) {
        return this.usersRepository.findOne({
            where: [{ name: identifier }, { email: identifier }],
        });
    }

    async deleteUser(id: string): Promise<void> {
        try {
            const result = await this.usersRepository.delete(id);
            if (result.affected === 0) {
                throw new HttpException('Utilisateur non trouvé', HttpStatus.NOT_FOUND);
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException('Erreur lors de la suppression de l\'utilisateur', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
