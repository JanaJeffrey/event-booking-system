
import { Request, Response, NextFunction } from "express";
import User from "../models/User";
import { verifyAccessToken } from "../utils/jwt";
import { UserStatus } from "../models/User";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.sub).select(
      "_id role status"
    );

    if (!user || user.status !== UserStatus.ACTIVE) {
      res.status(401).json({
        success: false,
        message: "Invalid or inactive account",
      });
      return;
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};
