import DonationModel from "./donation.schema";
import PlanService from "../plan/plain.service";
import PaymentService from "../payment/payment.service";
import UserModel from "../user/user.schema";
import mongoose from "mongoose";

class DonationService {
  // ===================================
  // Subscribe a user to a plan
  // ===================================
  static async subscribe(userId: string, planId: string, amountCents: number) {
    const plan = await PlanService.getById(planId);
    if (!plan || !plan.isActive) throw new Error("Plan not found or inactive");

    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");

    // Pick default payment account if exists
    const account =
      user.paymentAccounts.find((a) => a.isDefault) || user.paymentAccounts[0];
    let session;
    // First-time donation: no attached PaymentMethod
    if (!account || !account.stripePaymentMethodId) {
      console.log("No attached PaymentMethod. Creating Checkout Session...");
      session = await PaymentService.createCheckoutSession(
        user._id.toString(),
        plan._id.toString(),
        plan.amountCents
      );
      return {
        checkoutSession: session,
        message: "Redirect user to Stripe Checkout to complete donation.",
        
      };
    }

    // console.log("dfiohwiuerhgtinfl++++++++++");

    // if (session) {
    //   console.log("confirrrrrrrrrrrrrrr");
    // }

    // // Charge user using saved PaymentMethod
    // const result = await PaymentService.chargeAccount(
    //   user._id.toString(),
    //   account._id!.toString(),
    //   plan.amountCents
    // );

    // console.log("resultssssssss : ", result);

    // if (!result.success)
    //   throw new Error("Initial payment failed: " + result.message);

    // // Create donation record after successful payment
    // const donation = await DonationModel.create({
    //   user: user._id,
    //   plan: plan._id,
    //   amountCents: plan.amountCents,
    //   lastChargedAt: new Date(),
    //   nextChargeAt: PaymentService.calculateNextChargeDate(
    //     plan.interval,
    //     new Date()
    //   ),
    //   paymentAccount: account._id,
    //   status: "SUCCESS",
    // });

    // plan.raisedCents += plan.amountCents;
    // if (plan.goalCents > 0 && plan.raisedCents >= plan.goalCents)
    //   plan.isActive = false;
    // await plan.save();

    // return donation;
  }

  // ===================================
  // Other methods unchanged
  // ===================================
  static async listForUser(userId: string, isAdmin = false) {
    if (isAdmin) {
      return DonationModel.aggregate([
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userInfo",
          },
        },
        { $unwind: "$userInfo" },
        {
          $lookup: {
            from: "plans",
            localField: "plan",
            foreignField: "_id",
            as: "planInfo",
          },
        },
        { $unwind: "$planInfo" },
        {
          $group: {
            _id: "$user",
            name: { $first: "$userInfo.name" },
            email: { $first: "$userInfo.email" },
            totalDonation: { $sum: "$amountCents" },
            donations: {
              $push: {
                plan: "$planInfo.title",
                amount: "$amountCents",
                status: "$status",
              },
            },
          },
        },
        { $sort: { totalDonation: -1 } },
      ]);
    }

    return DonationModel.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: "plans",
          localField: "plan",
          foreignField: "_id",
          as: "planInfo",
        },
      },
      { $unwind: "$planInfo" },
      {
        $group: {
          _id: "$user",
          totalDonation: { $sum: "$amountCents" },
          donations: {
            $push: {
              plan: "$planInfo.name",
              amount: "$amountCents",
              status: "$status",
            },
          },
        },
      },
    ]);
  }

  static async getDonationsByUserId(userId: string) {
    if (!mongoose.Types.ObjectId.isValid(userId))
      throw new Error("Invalid user ID");

    const donations = await DonationModel.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: "plans",
          localField: "plan",
          foreignField: "_id",
          as: "planInfo",
        },
      },
      { $unwind: "$planInfo" },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      { $unwind: "$userInfo" },
      {
        $group: {
          _id: "$user",
          name: { $first: "$userInfo.name" },
          email: { $first: "$userInfo.email" },
          totalDonation: { $sum: "$amountCents" },
          donations: {
            $push: {
              plan: "$planInfo.title",
              amount: "$amountCents",
              status: "$status",
            },
          },
        },
      },
    ]);

    return donations[0] || null;
  }
}

export default DonationService;
