import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwt: JwtService,
        private readonly users: UsersService,
    ) {}

    async login(identifier: string, password: string) {
        const user = await this.users.findByUsernameOrEmail(identifier);
        if (!user) 
            throw new UnauthorizedException();

        if (!user.password)
            throw new UnauthorizedException('Account not initialized');

        const match = await bcrypt.compare(password, user.password);
        if (!match)
            throw new UnauthorizedException();
        const payload = { sub: user.id, username: user.name, email: user.email };
        return { access_token: await this.jwt.signAsync(payload) };
    }

    verifyToken(token: string) {
        return this.jwt.verifyAsync(token);
    }
}
