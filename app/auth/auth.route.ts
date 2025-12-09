import { Router } from "express";
import { body } from "express-validator";
import { validateRequest } from "../common/middleware/validation.middleware";
import * as AuthController from "./auth.controller";
import passport from "passport";
import { loginRateLimiter, apiRateLimiter } from "../config/rateLimiter";

const router = Router();

router.post("/register", 
    validateRequest, 
    AuthController.register
);


router.post(
  "/login",
  loginRateLimiter,
  //   userValidator.loginUser,
  validateRequest,
  passport.authenticate("login", { session: false }),
  AuthController.login
);

export default router;
