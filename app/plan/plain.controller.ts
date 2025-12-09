import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import PlanService from "./plain.service";
import { createResponse } from "../common/helper/response.helper";

// Create Plan
export const createPlan = asyncHandler(async (req: Request, res: Response) => {
  try {
    const plan = await PlanService.create(req.body);
    res.status(201).send(createResponse(plan, "Plan created"));
  } catch (err: any) {
    res.status(400).send(createResponse(null, err.message));
  }
});

// List Plans
export const listPlans = asyncHandler(async (_req: Request, res: Response) => {
  const plans = await PlanService.list();
  res.send(createResponse(plans));
});

// Get Single Plan
export const getPlan = asyncHandler(async (req: Request, res: Response) => {
  const plan = await PlanService.getById(req.params.id);

  if (!plan) {
    res.status(404).send(createResponse(null, "Plan not found"));
    return;
  }

  res.send(createResponse(plan));
});
