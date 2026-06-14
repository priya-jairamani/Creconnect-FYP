import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
declare const GoogleStrategy_base: new (...args: any[]) => Strategy;
export declare class GoogleStrategy extends GoogleStrategy_base {
    private auth;
    constructor(config: ConfigService, auth: AuthService);
    validate(_at: string, _rt: string, profile: any, done: VerifyCallback): Promise<void>;
}
export {};
