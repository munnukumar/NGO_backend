import cron from "node-cron";
import DonationModel from "../donation/donation.schema";
import PaymentService from "../payment/payment.service";
import { logger } from "../common/helper/logger.helper";

/**
 * This file registers the cron tasks.
 * We run every minute for demo. In production change to appropriate schedule.
 */
export const runRecurringBillingCron = () => {
  // every minute: check donations with nextChargeAt <= now and ACTIVE
  cron.schedule("* * * * *", async () => {
    logger.info("Running recurring billing scan");
    const dueDonations = await DonationModel.find({
      status: "ACTIVE",
      nextChargeAt: { $lte: new Date() }
    }).limit(50);
    for (const donation of dueDonations) {
      await PaymentService.processDonationCharge(donation);
    }
  });

  // every 5 minutes: close plans whose goal reached (safety)
  cron.schedule("*/5 * * * *", async () => {
    logger.info("Running plan close scan");
    // handled during incrementRaised, but double-check:
    // (could set isActive false if raised >= goal)
  });
};
