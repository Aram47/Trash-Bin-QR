import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import type { Profile, StrategyOptions } from 'passport-google-oauth20';
import { Strategy } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    const clientID =
      process.env.GOOGLE_CLIENT_ID ?? 'test-google-client-id';
    const clientSecret =
      process.env.GOOGLE_CLIENT_SECRET ?? 'test-google-client-secret';
    const callbackURL =
      process.env.GOOGLE_CALLBACK_URL ?? 'http://localhost/auth/google/callback';

    const options: StrategyOptions = {
      clientID,
      clientSecret,
      callbackURL,
      scope: ['email', 'profile'],
    };

    super(options);
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
  ): Promise<{
    googleId: string;
    email: string;
  }> {
    const email = profile.emails?.[0]?.value;
    return {
      googleId: profile.id,
      email: email ?? `${profile.id}@google.local`,
    };
  }
}

