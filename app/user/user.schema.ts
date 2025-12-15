import mongoose from "mongoose";

const PaymentAccountSchema = new mongoose.Schema({
  type: { type: String, enum: ["CARD", "BANK"], default: "CARD" },
  provider: String,
  masked: String,
  metadata: mongoose.Schema.Types.Mixed, // only tokenized data
  stripePaymentMethodId: String,
  isDefault: { type: Boolean, default: true }
}, { _id: true });

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  is2FAEnabled: { type: Boolean, default: false },
  stripeCustomerId: String,
  paymentAccounts: [PaymentAccountSchema]
}, { timestamps: true });

const UserModel = mongoose.model("User", UserSchema);
export default UserModel;
