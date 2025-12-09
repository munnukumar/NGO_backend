import { Router } from "express";
import { jwtAuth } from "../common/middleware/jwt-auth.middleware";
import passport from "passport";
import { requireRole } from "../common/middleware/role-auth.middleware";
import { body } from "express-validator";
import { validateRequest } from "../common/middleware/validation.middleware";
import * as PlanController from "./plain.controller";

const router = Router();

router.post("/", 
    passport.authenticate("jwt", { session: false }),
    requireRole(["ADMIN"]), 
  body("title").isString(), body("amountCents").isNumeric(), validateRequest, PlanController.createPlan );

router.get("/", PlanController.listPlans);
router.get("/:id", PlanController.getPlan);

export default router;
