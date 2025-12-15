import mongoose from "mongoose";

const DonationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan", required: true },
  amountCents: { type: Number, required: true },
  nextChargeAt: { type: Date },
  status: { type: String, enum: ["ACTIVE","CANCELED","COMPLETED","FAILED"], default: "ACTIVE" },
  lastChargedAt: Date,
  stripeSessionId: {
  type: String,
  unique: true,
  index: true,
},

  paymentAccount: { type: mongoose.Schema.Types.ObjectId } // reference to user's payment account id in embedded array
}, { timestamps: true });

export default mongoose.model("Donation", DonationSchema);
