import { Router } from "express";
import { jwtAuth } from "../common/middleware/jwt-auth.middleware";
import * as UserController from "./user.controller";
import { body } from "express-validator";
import passport from "passport";
import { validateRequest } from "../common/middleware/validation.middleware";

const router = Router();

router.get(
  "/me",
  passport.authenticate("jwt", { session: false }),
  UserController.me
);

router.post(
  "/payment-account",
  passport.authenticate("jwt", { session: false }),
  body("type").isIn(["CARD", "BANK"]),
  body("masked").isString().optional(),
  validateRequest,
  UserController.addPaymentAccount
);

export default router;
