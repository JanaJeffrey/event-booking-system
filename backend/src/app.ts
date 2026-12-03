
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import imageUploadRoutes from "./routes/image-upload.routes";
import categoryRoutes from "./routes/category.routes";

import authRoutes from "./routes/auth.routes";
import eventRoutes from "./routes/event.routes";
import ticketRoutes from "./routes/ticket.routes";
import bookingRoutes from "./routes/booking.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import organizerApplicationRoutes from "./routes/organizer-application.routes";

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

/**
 * CORS CONFIGURATION
 *
 * FRONTEND_URL:
 *   Primary frontend origin.
 *
 * CORS_ORIGINS:
 *   Additional allowed origins, separated by commas.
 *
 * Development automatically allows local Vite origins.
 * Production only allows explicitly configured origins.
 */

const configuredOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.CORS_ORIGINS || "").split(","),
]
  .filter(
    (origin): origin is string =>
      typeof origin === "string" && origin.trim().length > 0,
  )
  .map((origin) => origin.trim().replace(/\/+$/, ""));

const developmentOrigins =
  process.env.NODE_ENV !== "production"
    ? [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
      ]
    : [];

const allowedOrigins = new Set([
  ...configuredOrigins,
  ...developmentOrigins,
]);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Requests without an Origin header include server-to-server
    // and command-line requests.
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, "");

    if (allowedOrigins.has(normalizedOrigin)) {
      return callback(null, true);
    }

    const corsError = new Error("Origin not allowed by CORS") as Error & {
      status?: number;
    };

    corsError.status = 403;

    return callback(corsError);
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  optionsSuccessStatus: 204,
};

// Security middleware
app.use(helmet());

// CORS must run before API routes.
app.use(cors(corsOptions));

// Request parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Cookie parsing
app.use(cookieParser());

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Booking API is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/uploads", imageUploadRoutes);
app.use("/api/organizer-applications", organizerApplicationRoutes);
app.use("/api/categories", categoryRoutes);

// Central error handler
app.use(
  (
    error: Error & { status?: number; statusCode?: number },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    const statusCode =
      error.statusCode ??
      error.status ??
      500;

    const validStatus =
      Number.isInteger(statusCode) &&
      statusCode >= 400 &&
      statusCode <= 599;

    const finalStatus = validStatus ? statusCode : 500;

    console.error("Application error:", error);

    const isProduction = process.env.NODE_ENV === "production";

    res.status(finalStatus).json({
      success: false,
      message:
        isProduction && finalStatus === 500
          ? "An unexpected server error occurred"
          : error.message,
    });
  },
);

export default app;
