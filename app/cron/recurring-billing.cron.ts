import cron from "node-cron";
import DonationModel from "../donation/donation.schema";
import PaymentService from "../payment/payment.service";
import PlanModel from "../plan/plain.schema";
import { logger } from "../common/helper/logger.helper";

export const runRecurringBillingCron = () => {
  /**
   * Recurring charge cron
   * Runs EVERY minute. Finds:
   * - ACTIVE donations
   * - nextChargeAt <= NOW
   * - plan.autoRenew = true (otherwise skip)
   * - plan.isActive = true (plan still open)
   */
  cron.schedule("* * * * *", async () => {
    try {
      logger.info("🔁 Cron: Running recurring donation billing scan...");

      const now = new Date();

      // Fetch eligible donations
      const dueDonations = await DonationModel.find({
        status: "ACTIVE",
        nextChargeAt: { $lte: now }
      })
        .populate("plan")
        .populate("user")
        .limit(50);

      for (const donation of dueDonations) {
        const plan: any = donation.plan;

        // If plan is inactive skip (cannot charge anymore)
        if (!plan?.isActive) {
          logger.warn(`⚠️ Plan is inactive. Skipping donation: ${donation._id}`);
          continue;
        }

        // ONE-TIME donations should NOT run in cron
        if (plan.interval === "ONE_TIME") {
          logger.info(`⛔ ONE_TIME donation skipped: ${donation._id}`);
          continue;
        }

        // If plan auto-renew disabled
        if (!plan.autoRenew) {
          logger.info(`⛔ autoRenew disabled for plan. Marking donation COMPLETE.`);
          donation.status = "COMPLETED";
          await donation.save();
          continue;
        }

        // PROCESS PAYMENT
        // await PaymentService.processDonationCharge(donation);
      }
    } catch (err: any) {
      logger.error("❌ Cron error in recurring billing", err.message);
    }
  });

  /**
   * Plan close safety cron
   * Every 5 minutes check if any plan should be closed.
   * (incrementRaised() usually handles this, but this is a fallback)
   */
  cron.schedule("*/5 * * * *", async () => {
    try {
      logger.info("🔍 Cron: Running plan goal auto-close check...");

      const plans = await PlanModel.find({
        isActive: true,
        goalCents: { $gt: 0 }
      });

      for (const plan of plans) {
        if (plan.raisedCents >= plan.goalCents) {
          plan.isActive = false;
          await plan.save();
          logger.info(`🏁 Plan auto-closed: ${plan.title}`);
        }
      }
    } catch (err: any) {
      logger.error("❌ Cron error in plan close scan", err.message);
    }
  });
};
