import { Router } from "express";
import passport from "passport";
import * as DonationController from "./donation.controller";

const router = Router();

// Subscribe to a Plan
router.post(
  "/:id/subscribe",
  passport.authenticate("jwt", { session: false }),
  DonationController.subscribeToPlan
); // id => plan id

// List donations for the logged-in user or all users (admin)
router.get(
  "/",
  passport.authenticate("jwt", { session: false }),
  DonationController.listDonations
);

// Fetch donations for a specific user (ADMIN only)
router.get(
  "/user",
  passport.authenticate("jwt", { session: false }),
  DonationController.getDonationsByUserId
);

export default router;
