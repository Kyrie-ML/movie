import "server-only";
import { Errors } from "@/lib/api/errors";
import { StripePaymentProvider } from "@/providers/payments/stripe/provider";
import type { PaymentProvider } from "@/providers/payments/types";
let provider:PaymentProvider|undefined;
export function getPaymentProvider():PaymentProvider{if(provider)return provider;switch(process.env.PAYMENT_PROVIDER??"stripe"){case"stripe":provider=new StripePaymentProvider();return provider;default:throw Errors.provider("Payment provider")}}
export type * from "@/providers/payments/types";
