import { Router } from "express";
import passport from "passport";
import * as DonationController from "./donation.controller";

const router = Router();

// Subscribe to a Plan
router.post("/:id/subscribe", passport.authenticate("jwt", { session: false }), DonationController.subscribeToPlan);

// List donations (user/admin)
router.get("/", passport.authenticate("jwt", { session: false }), DonationController.listDonations);

// Get donations by user (admin)
router.get("/user", passport.authenticate("jwt", { session: false }), DonationController.getDonationsByUserId);

export default router;
