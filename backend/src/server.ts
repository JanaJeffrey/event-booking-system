
import "dotenv/config";

import app from "./app";
import connectDB from "./config/database";
import mongoose from "mongoose";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("Event Booking API");
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`Server running on port ${PORT}`);
      console.log("-----------------------------------");
    });

    const shutdown = (signal: string): void => {
      console.log(`${signal} received. Shutting down...`);

      server.close(() => {
        console.log("HTTP server closed");

        void mongoose
          .disconnect()
          .finally(() => process.exit(0));
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Application startup failed:", error);
    process.exit(1);
  }
};

void startServer();
