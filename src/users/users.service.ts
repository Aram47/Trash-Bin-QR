import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Role } from '../common/enums/role.enum';

interface CreateUserOptions {
  email: string;
  passwordHash?: string;
  googleId?: string;
  roles?: Role[];
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { googleId } });
  }

  async save(user: User): Promise<User> {
    return this.usersRepository.save(user);
  }

  async createUser(options: CreateUserOptions): Promise<User> {
    const roles =
      options.roles && options.roles.length > 0 ? options.roles : [Role.User];

    const user = this.usersRepository.create({
      email: options.email,
      passwordHash: options.passwordHash,
      googleId: options.googleId,
      roles,
    });

    return this.usersRepository.save(user);
  }

  async addPoints(userId: string, points: number): Promise<User> {
    const user = await this.findById(userId);
    user.points += points;
    return this.usersRepository.save(user);
  }
}
