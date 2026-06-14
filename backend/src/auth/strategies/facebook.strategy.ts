import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-facebook';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(config: ConfigService, private auth: AuthService) {
    super({
      clientID:     config.get('FACEBOOK_APP_ID', 'placeholder'),
      clientSecret: config.get('FACEBOOK_APP_SECRET', 'placeholder'),
      callbackURL:  config.get('FACEBOOK_CALLBACK_URL', 'http://localhost:5000/api/v1/auth/facebook/callback'),
      profileFields: ['id', 'emails', 'name', 'picture'],
      scope: ['email'],
    });
  }

  async validate(_at: string, _rt: string, profile: Profile, done: (err: any, user?: any) => void) {
    const email = profile.emails?.[0]?.value || `fb_${profile.id}@facebook.com`;
    const name  = [profile.name?.givenName, profile.name?.familyName].filter(Boolean).join(' ') || email.split('@')[0];
    const user  = await this.auth.loginOrRegisterOAuth({ email, displayName: name, provider: 'facebook' });
    done(null, user);
  }
}
