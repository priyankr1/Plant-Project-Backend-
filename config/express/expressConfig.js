import express from "express";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import rateLimit from "express-rate-limit";
import cors from "cors";

export default function configureExpress(app) {
  // CORS setup
  app.use(
    cors({
      origin:"http://localhost:5173",
      credentials: true,
    })
  );

  const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60,
  message: { error: "Too many requests, please try again later." },
  });

  app.use(limiter)

  // Body parsing
  app.use(express.json({ limit: "10mb" }));
  
  app.use(express.urlencoded({ limit: "10mb", extended: true }));
  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: true }));

  // Cookies
  app.use(cookieParser());

  // Logger
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });
}
