import mongoose from "mongoose";

const PaymentLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  donation: { type: mongoose.Schema.Types.ObjectId, ref: "Donation" },
  amountCents: { type: Number, required: true },
  success: { type: Boolean, default: false },
  providerResponse: mongoose.Schema.Types.Mixed,
  chargedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("PaymentLog", PaymentLogSchema);
