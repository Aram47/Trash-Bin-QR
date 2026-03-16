import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import { Role } from '../src/common/enums/role.enum';

describe('Auth endpoints (e2e)', () => {
  let app: INestApplication<App>;
  let usersService: UsersService;

  const userEmail = 'user@example.com';
  const userPassword = 'password123';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    usersService = moduleFixture.get(UsersService);

    const existing = await usersService.findByEmail(userEmail);
    if (!existing) {
      const passwordHash = await bcrypt.hash(userPassword, 10);
      await usersService.createUser({
        email: userEmail,
        passwordHash,
        roles: [Role.User],
      });
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/register (POST) should register new user', async () => {
    const email = 'new-user@example.com';

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'strongPassword1!' })
      .expect(201)
      .expect((res) => {
        expect(res.body).toHaveProperty('accessToken');
      });
  });

  it('/auth/register (POST) should not allow duplicate email', async () => {
    const email = 'duplicate@example.com';
    const password = 'somePassword1!';

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(409);
  });

  it('/auth/login (POST) should login existing user', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: userEmail, password: userPassword })
      .expect(201)
      .expect((res) => {
        expect(res.body).toHaveProperty('accessToken');
      });
  });

  it('/auth/login (POST) should reject invalid credentials', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: userEmail, password: 'wrong-password' })
      .expect(401);
  });

  it('/auth/google (GET) should redirect to Google OAuth', async () => {
    await request(app.getHttpServer())
      .get('/auth/google')
      .expect(302)
      .expect((res) => {
        expect(res.headers).toHaveProperty('location');
        expect(res.headers.location).toContain('accounts.google.com');
      });
  });

  it('/auth/me (GET) should return current user payload', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: userEmail, password: userPassword })
      .expect(201);

    const token = loginResponse.body.accessToken as string;

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('sub');
        expect(res.body).toHaveProperty('email', userEmail);
        expect(Array.isArray(res.body.roles)).toBe(true);
      });
  });
});

