import { Router } from "express";
import passport from "passport";
import * as PaymentController from "./payment.controller";

const router = Router();

// Admin/manual charge endpoint
router.post(
  "/charge",
  passport.authenticate("jwt", { session: false }),
  PaymentController.chargeUserAccount
);

router.post(
  "/checkout",
  //passport.authenticate("jwt", { session: false }),  // Ensure the user is authenticated
  PaymentController.createCheckoutSession  // Call controller method to create checkout session
);


export default router;
