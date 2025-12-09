// app/plan/plan.dto.ts

export enum PlanInterval {
  MONTH = "MONTH",
  QUARTER = "QUARTER",
  HALF_YEAR = "HALF_YEAR",
  YEAR = "YEAR",
  ONE_TIME = "ONE_TIME",
}

export interface IPlan {
  _id: string;
  title: string;
  description?: string;
  amountCents: number;
  interval: PlanInterval;
  goalCents: number;
  raisedCents: number;
  isActive: boolean;
  autoRenew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPlanCreateDTO {
  title: string;
  description?: string;
  amountCents: number;
  interval?: PlanInterval;   // defaults to MONTH
  goalCents?: number;
  autoRenew?: boolean;        // default true
}

export interface IPlanUpdateDTO {
  title?: string;
  description?: string;
  amountCents?: number;
  interval?: PlanInterval;
  goalCents?: number;
  raisedCents?: number;
  isActive?: boolean;
  autoRenew?: boolean;
}
