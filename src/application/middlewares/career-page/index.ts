import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { Express } from "express";

export function applyCareerMiddlewares(app: Express) {
  const publicOrigins = (process.env.CAREER_ALLOWED_ORIGINS || "").split(",").filter(Boolean);

  app.use("/public",
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      hsts: process.env.NODE_ENV === "production" ? { maxAge: 15552000, includeSubDomains: true, preload: true } : false,
    }),
    cors({
      origin: publicOrigins.length ? publicOrigins : true, // dev=true, prod=restricted
      methods: ["GET","POST","OPTIONS"],
      allowedHeaders: ["Content-Type","Authorization"],
      credentials: false,
    }),
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 200,
      standardHeaders: true,
      legacyHeaders: false
    })
  );
}
