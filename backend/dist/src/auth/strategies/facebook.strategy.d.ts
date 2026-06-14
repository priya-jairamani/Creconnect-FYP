import { Strategy, Profile } from 'passport-facebook';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
declare const FacebookStrategy_base: new (...args: any[]) => Strategy;
export declare class FacebookStrategy extends FacebookStrategy_base {
    private auth;
    constructor(config: ConfigService, auth: AuthService);
    validate(_at: string, _rt: string, profile: Profile, done: (err: any, user?: any) => void): Promise<void>;
}
export {};
