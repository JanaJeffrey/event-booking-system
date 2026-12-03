
import "dotenv/config";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "../config/database";
import User, { UserRole, UserStatus } from "../models/User";

const seedAdmin = async (): Promise<void> => {
  try {
    const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SEED_ADMIN_PASSWORD;
    const fullName =
      process.env.SEED_ADMIN_NAME?.trim() || "Evently Administrator";

    if (!email || !password) {
      throw new Error(
        "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be configured.",
      );
    }

    if (password.length < 12) {
      throw new Error(
        "Admin password must contain at least 12 characters.",
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role !== UserRole.ADMIN) {
        throw new Error(
          `An account with ${email} already exists with role ${existingUser.role}. No account was modified.`,
        );
      }

      console.log("Admin account already exists.");
      console.log(`Email: ${existingUser.email}`);
      console.log(`Role: ${existingUser.role}`);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    });

    console.log("-----------------------------------");
    console.log("ADMIN ACCOUNT CREATED SUCCESSFULLY");
    console.log(`Name: ${admin.fullName}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
    console.log("-----------------------------------");
  } catch (error) {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void seedAdmin();
