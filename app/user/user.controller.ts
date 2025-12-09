import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import * as UserService from "./user.service";
import { createResponse } from "../common/helper/response.helper";

// Replace controller methods with inline asyncHandler functions

export const me = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const user = await UserService.findUserById(userId);
  res.send(createResponse(user));
});

export const addPaymentAccount = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const accounts = await UserService.addPaymentAccount(
        (req as any).user._id,
        req.body
      );
      res.status(201).send(createResponse(accounts, "Payment account added"));
    } catch (err: any) {
      res.send(createResponse(400, err.message));
    }
  }
);
