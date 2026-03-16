import { Test, TestingModule } from '@nestjs/testing';
import type { Request } from 'express';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: { handleGoogleLogin: jest.Mock };

  beforeEach(async () => {
    authService = {
      handleGoogleLogin: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should delegate Google callback data to AuthService.handleGoogleLogin', async () => {
    const googleData = { googleId: 'google-123', email: 'google@example.com' };
    const req = { user: googleData } as unknown as Request;
    const expectedResult = { accessToken: 'test-token' };
    authService.handleGoogleLogin.mockResolvedValue(expectedResult);

    const result = await controller.googleCallback(req);

    expect(authService.handleGoogleLogin).toHaveBeenCalledWith(googleData);
    expect(result).toBe(expectedResult);
  });
});

