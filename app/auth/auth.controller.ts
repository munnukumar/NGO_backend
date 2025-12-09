import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import AuthService from "./auth.service";
import { createResponse } from "../common/helper/response.helper";
import { IUser } from "../user/user.dto";
import { createUserTokens } from "../common/services/passport-jwt.service";
import * as userService from "../user/user.service";
import { redisClient } from "../common/services/redis.service"; // adjust path


// Register
export const register = asyncHandler(async (req: Request, res: Response) => {
  try {
    const user = await AuthService.register(req.body);
    res.status(201).send(createResponse(user, "Registration successful"));
  } catch (err: any) {
    res
      .send(createResponse(400, err.message || "Registration failed"));
  }
});

// Login


export const login = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as IUser;

  const { password, ...userWithoutPassword } = user;
  const tokens = createUserTokens(userWithoutPassword);

  // Store refreshToken in DB
  const update: Partial<IUser> & Record<string, any> = {
    refreshToken: tokens.refreshToken,
  };
  await userService.updateUser(user._id!, update);

  // Store refreshToken in Redis
  // Key: `refreshToken:<userId>`, Value: refreshToken, optional TTL: 7 days
  const redisKey = `refreshToken:${user._id}`;
  const ttlInSeconds = 7 * 24 * 60 * 60; // 7 days
  await redisClient.set(redisKey, tokens.refreshToken, "EX", ttlInSeconds);

  res.send(
    createResponse(
      {
        user: userWithoutPassword,
        tokens,
      },
      "Login successful"
    )
  );
});


