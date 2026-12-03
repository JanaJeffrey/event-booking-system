
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User, {
  UserRole,
  UserStatus,
} from "../models/User";

import OrganizerApplication, {
  OrganizerApplicationStatus,
} from "../models/OrganizerApplication";

import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator";

import { generateAccessToken } from "../utils/jwt";

export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export const registerUser = async (
  data: RegisterInput
) => {
  const existingUser = await User.findOne({
    email: data.email,
  });

  if (existingUser) {
    throw new AuthError(
      "An account with this email already exists",
      409
    );
  }

  const hashedPassword = await bcrypt.hash(
    data.password,
    12
  );

  const isOrganizer = data.role === "ORGANIZER";

  const session = await mongoose.startSession();

  // Store the ID rather than the document assigned inside
  // the transaction callback to avoid TypeScript narrowing issues.
  const transactionResult: { userId?: string } = {};

  try {
    await session.withTransaction(async () => {
      const [createdUser] = await User.create(
        [
          {
            fullName: data.fullName,
            email: data.email,
            password: hashedPassword,
            role: isOrganizer
              ? UserRole.ORGANIZER_APPLICANT
              : UserRole.ATTENDEE,
            status: isOrganizer
              ? UserStatus.PENDING_APPROVAL
              : UserStatus.ACTIVE,
          },
        ],
        { session }
      );

      transactionResult.userId = createdUser._id.toString();

      if (isOrganizer) {
        await OrganizerApplication.create(
          [
            {
              applicant: createdUser._id,
              organizationName: data.organizationName,
              phone: data.phone,
              website: data.website,
              experience: data.experience,
              reason: data.reason,
              status: OrganizerApplicationStatus.PENDING,
            },
          ],
          { session }
        );
      }
    });

    if (!transactionResult.userId) {
      throw new AuthError(
        "Unable to create your account",
        500
      );
    }

    const user = await User.findById(transactionResult.userId);

    if (!user) {
      throw new AuthError(
        "Unable to retrieve your newly created account",
        500
      );
    }

    if (isOrganizer) {
      return {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          status: user.status,
        },
        requiresApproval: true,
        accessToken: null,
      };
    }

    const accessToken = generateAccessToken(
      user._id.toString(),
      user.role
    );

    return {
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      requiresApproval: false,
      accessToken,
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AuthError(
        "An account with this email already exists",
        409
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

export const loginUser = async (
  data: LoginInput
) => {
  const invalidCredentials = () =>
    new AuthError(
      "Invalid email or password. Please check your credentials and try again.",
      401
    );

  const user = await User.findOne({
    email: data.email,
  }).select("+password");

  if (!user) {
    throw invalidCredentials();
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!passwordMatches) {
    throw invalidCredentials();
  }

  // ORGANIZER_APPLICANT is treated as an Organizer
  // for account-type selection, but still requires approval.
  const roleMatches =
    (data.role === "ATTENDEE" &&
      user.role === UserRole.ATTENDEE) ||
    (data.role === "ORGANIZER" &&
      (
        user.role === UserRole.ORGANIZER ||
        user.role === UserRole.ORGANIZER_APPLICANT
      )) ||
    (data.role === "ADMIN" &&
      user.role === UserRole.ADMIN);

  if (!roleMatches || user.status !== UserStatus.ACTIVE) {
    throw invalidCredentials();
  }

  const accessToken = generateAccessToken(
    user._id.toString(),
    user.role
  );

  return {
    user: {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
    },
    accessToken,
  };
};

const verifyCurrentPassword = async (
  userId: string,
  password: string
) => {
  const user = await User.findById(userId).select("+password");

  if (!user || user.status !== UserStatus.ACTIVE) {
    throw new AuthError("Unable to authenticate this request", 401);
  }

  const matches = await bcrypt.compare(password, user.password);

  if (!matches) {
    throw new AuthError("Current password is incorrect", 400);
  }

  return user;
};

export const updateUserProfile = async (
  userId: string,
  data: {
    fullName: string;
    currentPassword: string;
  }
) => {
  const user = await verifyCurrentPassword(
    userId,
    data.currentPassword
  );

  user.fullName = data.fullName;

  await user.save();

  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
};

export const changeUserPassword = async (
  userId: string,
  data: {
    currentPassword: string;
    newPassword: string;
  }
) => {
  const user = await verifyCurrentPassword(
    userId,
    data.currentPassword
  );

  user.password = await bcrypt.hash(data.newPassword, 12);

  await user.save();

  return {
    message: "Password changed successfully",
  };
};

export const deactivateUserAccount = async (
  userId: string,
  password: string
) => {
  const user = await verifyCurrentPassword(userId, password);

  if (user.role === UserRole.ADMIN) {
    throw new AuthError(
      "This account cannot be deactivated through account settings",
      403
    );
  }

  user.status = UserStatus.DEACTIVATED;

  await user.save();

  return {
    message: "Account deactivated successfully",
  };
};
