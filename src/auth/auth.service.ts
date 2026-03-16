import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private signToken(payload: JwtPayload): string {
    return this.jwtService.sign(payload);
  }

  async register(dto: RegisterDto): Promise<{ accessToken: string }> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.createUser({
      email: dto.email,
      passwordHash,
    });

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    return { accessToken: this.signToken(payload) };
  }

  async login(dto: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    return { accessToken: this.signToken(payload) };
  }

  async handleGoogleLogin(googleData: {
    googleId: string;
    email: string;
  }): Promise<{ accessToken: string }> {
    let user = await this.usersService.findByGoogleId(googleData.googleId);

    if (!user) {
      const existingByEmail = await this.usersService.findByEmail(
        googleData.email,
      );

      if (existingByEmail) {
        existingByEmail.googleId = googleData.googleId;
        user = await this.usersService.save(existingByEmail);
      } else {
        user = await this.usersService.createUser({
          email: googleData.email,
          googleId: googleData.googleId,
        });
      }
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
    };

    return { accessToken: this.signToken(payload) };
  }
}
