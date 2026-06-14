import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(config: ConfigService, private auth: AuthService) {
    super({
      clientID:     config.get('GOOGLE_CLIENT_ID', 'placeholder'),
      clientSecret: config.get('GOOGLE_CLIENT_SECRET', 'placeholder'),
      callbackURL:  config.get('GOOGLE_CALLBACK_URL', 'http://localhost:5000/api/v1/auth/google/callback'),
      scope: ['email', 'profile'],
    });
  }

  async validate(_at: string, _rt: string, profile: any, done: VerifyCallback) {
    const email    = profile.emails?.[0]?.value;
    const name     = profile.displayName || profile.emails?.[0]?.value?.split('@')[0];
    const avatar   = profile.photos?.[0]?.value;
    const user = await this.auth.loginOrRegisterOAuth({ email, displayName: name, avatarUrl: avatar, provider: 'google' });
    done(null, user);
  }
}
