import UserModel from "./user.schema";
import { IPaymentAccount, IUser } from "./user.dto";
import { ProjectionFields } from "mongoose";
import bcrypt from "bcryptjs";
import { stripe } from "../config/stripe.config";

// -----------------------------------------------------
// Fetch User By ID
// -----------------------------------------------------
export const findUserById = async (id: string) => {
  return UserModel.findById(id).select("-password");
};

// -----------------------------------------------------
// Add Payment Account
// -----------------------------------------------------
export const addPaymentAccount = async (
  userId: string,
  account: IPaymentAccount
) => {
  const user = await UserModel.findById(userId);
  if (!user) throw new Error("User not found");

  // Ensure Stripe customer exists
  if (!user.stripeCustomerId) {
    const customer = await stripe.customers.create({
      name: user.name,
      email: user.email,
    });
    user.stripeCustomerId = customer.id;
  }

  // Handle default flag
  if (account.isDefault) {
    user.paymentAccounts.forEach(a => (a.isDefault = false));
  }

  user.paymentAccounts.push(account);
  await user.save();

  return user.paymentAccounts;
};


// -----------------------------------------------------
// Get User by Email (with optional projection)
// -----------------------------------------------------
export const getUserByEmail = async (
  email: string,
  projection: ProjectionFields<IUser> = {}
) => {
  return UserModel.findOne({ email }, projection).lean();
};

// -----------------------------------------------------
// Update Logged-In User (Self Update)
// -----------------------------------------------------
export const updateUser = async (id: string, data: Partial<IUser>) => {
  if (data.password) {
    const salt = await bcrypt.genSalt(10);
    data.password = await bcrypt.hash(data.password, salt);
  }

  return UserModel.findByIdAndUpdate(id, data, {
    new: true,
    select: "-password -refreshToken",
  });
};
