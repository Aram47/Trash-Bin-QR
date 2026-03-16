import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import { Role } from '../src/common/enums/role.enum';
import { BinType } from '../src/bins/bin-type.enum';

describe('Domain endpoints (cities, bins, scans) (e2e)', () => {
  let app: INestApplication<App>;
  let usersService: UsersService;

  let adminToken: string;
  let userToken: string;
  let cityId: string;
  let binQrCodeId: string;

  const adminEmail = 'admin@example.com';
  const adminPassword = 'adminPassword1!';
  const userEmail = 'scanner@example.com';
  const userPassword = 'userPassword1!';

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

    const adminExisting = await usersService.findByEmail(adminEmail);
    if (!adminExisting) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await usersService.createUser({
        email: adminEmail,
        passwordHash,
        roles: [Role.Admin],
      });
    }

    const userExisting = await usersService.findByEmail(userEmail);
    if (!userExisting) {
      const passwordHash = await bcrypt.hash(userPassword, 10);
      await usersService.createUser({
        email: userEmail,
        passwordHash,
        roles: [Role.User],
      });
    }

    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: adminEmail, password: adminPassword })
      .expect(201);
    adminToken = adminLogin.body.accessToken as string;

    const userLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: userEmail, password: userPassword })
      .expect(201);
    userToken = userLogin.body.accessToken as string;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/cities (POST) should create city for admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/cities')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test City',
        region: 'Test Region',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('name', 'Test City');
    cityId = response.body.id as string;
  });

  it('/cities (GET) should return list of cities for authenticated user', async () => {
    const response = await request(app.getHttpServer())
      .get('/cities')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThanOrEqual(1);
  });

  it('/bins (POST) should create bin for admin', async () => {
    const response = await request(app.getHttpServer())
      .post('/bins')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Central Bin',
        cityId,
        type: BinType.Mixed,
        isActive: true,
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('qrCodeId');
    binQrCodeId = response.body.qrCodeId as string;
  });

  it('/bins (GET) should return list of bins for authenticated user', async () => {
    const response = await request(app.getHttpServer())
      .get('/bins')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThanOrEqual(1);
  });

  it('/scans (POST) should create scan for authenticated user', async () => {
    const response = await request(app.getHttpServer())
      .post('/scans')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        qrCodeId: binQrCodeId,
        wasteType: 'plastic',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('pointsAwarded', 10);
  });
});

