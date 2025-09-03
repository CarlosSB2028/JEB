import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService) {}

    @Post('login')
    login(@Body() body: { identifier: string; password: string }) {
        return this.auth.login(body.identifier, body.password);
    }
}
