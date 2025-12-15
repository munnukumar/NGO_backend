export enum PaymentAccountType {
  CARD = "CARD",
  BANK = "BANK",
}

export interface IPaymentAccount {
  _id?: string;
  type: PaymentAccountType;
  provider?: string;
  masked?: string;                    // only masked/tokenized PAN
  metadata?: Record<string, any>;     // token only, no real PAN
  stripePaymentMethodId?: string;     // Stripe PM ID
  isDefault: boolean;
}

export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  is2FAEnabled: boolean;
  stripeCustomerId?: string;
  paymentAccounts: IPaymentAccount[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserCreateDTO {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  is2FAEnabled?: boolean;
  paymentAccounts?: IPaymentAccount[];
}

export interface IUserLoginDTO {
  email: string;
  password: string;
}

export interface IUserUpdateDTO {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  is2FAEnabled?: boolean;
  paymentAccounts?: IPaymentAccount[];
}

export interface IJwtPayload {
  _id: string;
  role: UserRole;
}
