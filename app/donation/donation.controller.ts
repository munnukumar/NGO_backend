import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import DonationService from "./donation.service";
import { createResponse } from "../common/helper/response.helper";

// Subscribe to a Plan
export const subscribeToPlan = asyncHandler(async (req: Request, res: Response) => {
  const planId = req.params.id;
  const amountCents = req.body.amountCents
  console.log("paln id", planId)
  console.log("ammont : ", amountCents)
  console.log("user : ", (req as any).user._id )
  const donation = await DonationService.subscribe((req as any).user._id, planId, amountCents);
  res.status(201).send(createResponse(donation, "Subscribed"));
});

// List Donations
export const listDonations = asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user;
  const isAdmin = user?.role === "ADMIN";
  const data = await DonationService.listForUser(user._id, isAdmin);
  res.send(createResponse(data));
});

// Get Donations by User ID
export const getDonationsByUserId = asyncHandler(async (req: Request, res: Response) => {
  const user = (req as any).user;
  const donations = await DonationService.getDonationsByUserId(user._id);
  res.status(200).send(createResponse(donations));
});
