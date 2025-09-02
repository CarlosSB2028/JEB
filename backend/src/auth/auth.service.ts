import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwt: JwtService,
        private readonly users: UsersService,
    ) {}

    async login(identifier: string, password: string) {
        const user = await this.users.findByUsernameOrEmail(identifier);
        if (!user || user.password !== password) {
            throw new UnauthorizedException();
        }
        const payload = { sub: user.id, username: user.name, email: user.email };
        return { access_token: await this.jwt.signAsync(payload) };
    }

    verifyToken(token: string) {
        return this.jwt.verifyAsync(token);
    }
}
