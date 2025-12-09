import mongoose from "mongoose";

const PaymentLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  donation: { type: mongoose.Schema.Types.ObjectId, ref: "Donation" },
  amountCents: Number,
  success: Boolean,
  providerResponse: mongoose.Schema.Types.Mixed,
  chargedAt: { type: Date, default: Date.now }
});

export default mongoose.model("PaymentLog", PaymentLogSchema);
