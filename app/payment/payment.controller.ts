import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import PaymentService from "./payment.service";
import { createResponse } from "../common/helper/response.helper";

// Charge manually a payment account (for testing or admin)
export const chargeUserAccount = asyncHandler(
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { userId, paymentAccountId, amountCents } = req.body;

    try {
      const result = await PaymentService.chargeAccount(
        userId,
        paymentAccountId,
        amountCents
      );
      res.send(createResponse(result, result.success ? "Charged successfully" : "Charge failed"));
    } catch (error) {
      next(error);  // Pass error to the next middleware for centralized error handling
    }
  }
);

export const createCheckoutSession = asyncHandler(
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { userId, planId, amountCents } = req.body;
    console.log("body : ", req.body)

    try {
      // Call the service to create a Stripe Checkout session
      const session = await PaymentService.createCheckoutSession(
        userId,
        planId,
        amountCents
      );

      console.log("session url :", session.url)

      // Return the session ID to the frontend
      res.status(200).json({ session });
    } catch (error: unknown) {
      // We need to check the type of `error` to be sure it's an `Error` and access its `message` property
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        // Handle unexpected errors
        res.status(400).json({ message: "An unexpected error occurred." });
      }
    }
  }
);
