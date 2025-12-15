import { Router } from "express";
import passport from "passport";
import { body } from "express-validator";
import * as UserController from "./user.controller";
import { validateRequest } from "../common/middleware/validation.middleware";

const router = Router();

// Get logged-in user info
router.get("/me", passport.authenticate("jwt", { session: false }), UserController.me);

// Add Stripe payment account
router.post(
  "/payment-account",
  passport.authenticate("jwt", { session: false }),
  body("type").isIn(["CARD", "BANK"]),
  body("masked").isString().optional(),
  body("stripePaymentMethodId").isString().optional(),
  validateRequest,
  UserController.addPaymentAccount
);

export default router;
