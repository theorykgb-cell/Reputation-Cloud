declare module "passport-vkontakte" {
  import { Strategy as PassportStrategy } from "passport";
  import { Request } from "express";

  interface StrategyOptions {
    clientID: string;
    clientSecret: string;
    callbackURL: string;
    scope?: string[];
    profileFields?: string[];
    apiVersion?: string;
    passReqToCallback?: boolean;
  }

  type VerifyCallback = (
    accessToken: string,
    refreshToken: string,
    params: any,
    profile: any,
    done: (error: any, user?: any) => void
  ) => void;

  type VerifyCallbackWithReq = (
    req: Request,
    accessToken: string,
    refreshToken: string,
    params: any,
    profile: any,
    done: (error: any, user?: any) => void
  ) => void;

  export class Strategy extends PassportStrategy {
    constructor(options: StrategyOptions, verify: VerifyCallback | VerifyCallbackWithReq);
  }
}
