import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as YandexStrategy } from "passport-yandex";
import { Strategy as VKontakteStrategy } from "passport-vkontakte";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import type { Express, Request, Response, NextFunction } from "express";
import { authStorage } from "./storage";
import { emailRegisterSchema, emailLoginSchema } from "@shared/models/auth";
import { z } from "zod";

const getBaseUrl = (req: Request) => `${req.protocol}://${req.get("host")}`;

export async function setupMultiAuth(app: Express) {
  passport.use(
    "local",
    new LocalStrategy(
      { usernameField: "email", passwordField: "password" },
      async (email, password, done) => {
        try {
          const user = await authStorage.getUserByEmail(email);
          if (!user) {
            return done(null, false, { message: "Неверный email или пароль" });
          }
          if (!user.passwordHash) {
            return done(null, false, { message: "Этот аккаунт использует другой способ входа" });
          }
          const isValid = await bcrypt.compare(password, user.passwordHash);
          if (!isValid) {
            return done(null, false, { message: "Неверный email или пароль" });
          }
          return done(null, { claims: { sub: user.id }, id: user.id });
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  if (process.env.YANDEX_CLIENT_ID && process.env.YANDEX_CLIENT_SECRET) {
    passport.use(
      "yandex",
      new YandexStrategy(
        {
          clientID: process.env.YANDEX_CLIENT_ID,
          clientSecret: process.env.YANDEX_CLIENT_SECRET,
          callbackURL: "/api/auth/yandex/callback",
          passReqToCallback: true,
        },
        async (req: any, accessToken: string, refreshToken: string, profile: any, done: any) => {
          try {
            const pendingAccountType = (req.session as any)?.pendingAccountType || "user";
            let user = await authStorage.getUserByYandexId(profile.id);
            if (!user) {
              const email = profile.emails?.[0]?.value;
              if (email) {
                user = await authStorage.getUserByEmail(email);
                if (user) {
                  user = await authStorage.updateUser(user.id, { yandexId: profile.id });
                }
              }
              if (!user) {
                user = await authStorage.createUser({
                  email: profile.emails?.[0]?.value,
                  firstName: profile.name?.givenName || profile.displayName,
                  lastName: profile.name?.familyName,
                  profileImageUrl: profile.photos?.[0]?.value,
                  authProvider: "yandex",
                  yandexId: profile.id,
                  emailVerified: true,
                  accountType: pendingAccountType,
                });
              }
            }
            return done(null, { claims: { sub: user!.id }, id: user!.id });
          } catch (error) {
            return done(error);
          }
        }
      )
    );
  }

  if (process.env.VK_CLIENT_ID && process.env.VK_CLIENT_SECRET) {
    passport.use(
      "vkontakte",
      new VKontakteStrategy(
        {
          clientID: process.env.VK_CLIENT_ID,
          clientSecret: process.env.VK_CLIENT_SECRET,
          callbackURL: "/api/auth/vk/callback",
          scope: ["email"],
          profileFields: ["email", "photo_100"],
          apiVersion: "5.131",
          passReqToCallback: true,
        },
        async (req: any, accessToken: string, refreshToken: string, params: any, profile: any, done: any) => {
          try {
            const pendingAccountType = (req.session as any)?.pendingAccountType || "user";
            let user = await authStorage.getUserByVkId(profile.id);
            if (!user) {
              const email = params.email || profile.emails?.[0]?.value;
              if (email) {
                user = await authStorage.getUserByEmail(email);
                if (user) {
                  user = await authStorage.updateUser(user.id, { vkId: profile.id });
                }
              }
              if (!user) {
                user = await authStorage.createUser({
                  email: params.email,
                  firstName: profile.name?.givenName || profile.displayName,
                  lastName: profile.name?.familyName,
                  profileImageUrl: profile.photos?.[0]?.value,
                  authProvider: "vk",
                  vkId: profile.id,
                  emailVerified: !!params.email,
                  accountType: pendingAccountType,
                });
              }
            }
            return done(null, { claims: { sub: user!.id }, id: user!.id });
          } catch (error) {
            return done(error);
          }
        }
      )
    );
  }

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const input = emailRegisterSchema.parse(req.body);

      const existing = await authStorage.getUserByEmail(input.email);
      if (existing) {
        return res.status(400).json({ message: "Пользователь с таким email уже существует" });
      }

      const passwordHash = await bcrypt.hash(input.password, 10);
      const user = await authStorage.createUser({
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName || null,
        authProvider: "email",
        accountType: input.accountType,
        emailVerified: false,
      });

      req.login({ claims: { sub: user.id }, id: user.id }, (err) => {
        if (err) {
          return res.status(500).json({ message: "Ошибка создания сессии" });
        }
        const { passwordHash: _, ...safeUser } = user;
        res.status(201).json(safeUser);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Register error:", error);
      res.status(500).json({ message: "Ошибка регистрации" });
    }
  });

  app.post("/api/auth/login/email", (req: Request, res: Response, next: NextFunction) => {
    try {
      emailLoginSchema.parse(req.body);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
    }

    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Ошибка входа" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Неверный email или пароль" });
      }
      req.login({ claims: { sub: user.id }, id: user.id }, (loginErr) => {
        if (loginErr) {
          return res.status(500).json({ message: "Ошибка создания сессии" });
        }
        res.json({ success: true, userId: user.id });
      });
    })(req, res, next);
  });

  if (process.env.YANDEX_CLIENT_ID) {
    app.get("/api/auth/yandex", (req, res, next) => {
      const accountType = req.query.accountType as string || "user";
      (req.session as any).pendingAccountType = accountType;
      passport.authenticate("yandex")(req, res, next);
    });

    app.get(
      "/api/auth/yandex/callback",
      passport.authenticate("yandex", { failureRedirect: "/auth?error=yandex_failed" }),
      (req, res) => {
        res.redirect("/");
      }
    );
  }

  if (process.env.VK_CLIENT_ID) {
    app.get("/api/auth/vk", (req, res, next) => {
      const accountType = req.query.accountType as string || "user";
      (req.session as any).pendingAccountType = accountType;
      passport.authenticate("vkontakte")(req, res, next);
    });

    app.get(
      "/api/auth/vk/callback",
      passport.authenticate("vkontakte", { failureRedirect: "/auth?error=vk_failed" }),
      (req, res) => {
        res.redirect("/");
      }
    );
  }

  app.post("/api/auth/telegram", async (req: Request, res: Response) => {
    try {
      const { id, first_name, last_name, username, photo_url, auth_date, hash, accountType: reqAccountType } = req.body;

      if (!process.env.TELEGRAM_BOT_TOKEN) {
        return res.status(500).json({ message: "Telegram не настроен" });
      }

      const dataCheckArr = Object.keys(req.body)
        .filter((key) => key !== "hash" && key !== "accountType")
        .sort()
        .map((key) => `${key}=${req.body[key]}`);
      const dataCheckString = dataCheckArr.join("\n");

      const secretKey = crypto.createHash("sha256").update(process.env.TELEGRAM_BOT_TOKEN).digest();
      const computedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

      if (computedHash !== hash) {
        return res.status(401).json({ message: "Неверная подпись Telegram" });
      }

      const now = Math.floor(Date.now() / 1000);
      if (now - parseInt(auth_date) > 86400) {
        return res.status(401).json({ message: "Данные авторизации устарели" });
      }

      const pendingAccountType = reqAccountType || (req.session as any)?.pendingAccountType || "user";
      let user = await authStorage.getUserByTelegramId(String(id));
      if (!user) {
        user = await authStorage.createUser({
          firstName: first_name,
          lastName: last_name || null,
          profileImageUrl: photo_url || null,
          authProvider: "telegram",
          telegramId: String(id),
          emailVerified: false,
          accountType: pendingAccountType,
        });
      }

      req.login({ claims: { sub: user.id }, id: user.id }, (err) => {
        if (err) {
          return res.status(500).json({ message: "Ошибка создания сессии" });
        }
        res.json({ success: true, userId: user!.id });
      });
    } catch (error) {
      console.error("Telegram auth error:", error);
      res.status(500).json({ message: "Ошибка авторизации через Telegram" });
    }
  });

  app.get("/api/auth/providers", (req, res) => {
    res.json({
      email: true,
      replit: true,
      yandex: !!process.env.YANDEX_CLIENT_ID,
      vk: !!process.env.VK_CLIENT_ID,
      telegram: !!process.env.TELEGRAM_BOT_TOKEN,
      telegramBotName: process.env.TELEGRAM_BOT_NAME || null,
    });
  });
}
