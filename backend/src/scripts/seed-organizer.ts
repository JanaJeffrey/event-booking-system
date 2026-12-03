
import "dotenv/config";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "../config/database";
import User, {
  UserRole,
  UserStatus,
} from "../models/User";

const seedOrganizer = async (): Promise<void> => {
  try {
    const email = process.env.SEED_ORGANIZER_EMAIL?.trim().toLowerCase();
    const password = process.env.SEED_ORGANIZER_PASSWORD;
    const fullName =
      process.env.SEED_ORGANIZER_NAME?.trim() ||
      "Evently Test Organizer";

    if (!email || !password) {
      throw new Error(
        "SEED_ORGANIZER_EMAIL and SEED_ORGANIZER_PASSWORD must be configured.",
      );
    }

    if (password.length < 8) {
      throw new Error(
        "Organizer password must contain at least 8 characters.",
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role !== UserRole.ORGANIZER) {
        throw new Error(
          `An account with ${email} already exists with role ${existingUser.role}. Use a different email. No account was modified.`,
        );
      }

      console.log("Organizer account already exists.");
      console.log(`Email: ${existingUser.email}`);
      console.log(`Role: ${existingUser.role}`);

      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const organizer = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: UserRole.ORGANIZER,
      status: UserStatus.ACTIVE,
    });

    console.log("-----------------------------------");
    console.log("Organizer account created successfully");
    console.log(`Name: ${organizer.fullName}`);
    console.log(`Email: ${organizer.email}`);
    console.log(`Role: ${organizer.role}`);
    console.log("-----------------------------------");
  } finally {
    await mongoose.disconnect();
  }
};

seedOrganizer().catch((error: unknown) => {
  console.error("Organizer seeding failed:", error);
  process.exitCode = 1;
});
