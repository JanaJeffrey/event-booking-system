
import jwt, { SignOptions } from "jsonwebtoken";
import { UserRole } from "../models/User";

interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

const getJwtSecret = (): string => {
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_ACCESS_SECRET must contain at least 32 characters"
    );
  }

  return secret;
};

export const generateAccessToken = (
  userId: string,
  role: UserRole
): string => {
  const payload: AccessTokenPayload = {
    sub: userId,
    role,
  };

  const expiresIn = (
    process.env.JWT_ACCESS_EXPIRES_IN || "15m"
  ) as SignOptions["expiresIn"];

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn,
    issuer: "event-booking-api",
    audience: "event-booking-client",
  });
};

export const verifyAccessToken = (
  token: string
): AccessTokenPayload => {
  return jwt.verify(token, getJwtSecret(), {
    issuer: "event-booking-api",
    audience: "event-booking-client",
  }) as AccessTokenPayload;
};
