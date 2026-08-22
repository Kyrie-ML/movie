import "server-only";
import Stripe from "stripe";
import { Errors } from "@/lib/api/errors";
import type { CheckoutInput,CheckoutSession,PaymentProvider } from "@/providers/payments/types";
let client:Stripe|undefined;
export function getStripe(){const key=process.env.STRIPE_SECRET_KEY;if(!key)throw Errors.provider("Stripe");return client??=new Stripe(key,{typescript:true})}
export class StripePaymentProvider implements PaymentProvider{async createSubscriptionCheckout(input:CheckoutInput):Promise<CheckoutSession>{const session=await getStripe().checkout.sessions.create({mode:"subscription",customer_email:input.customerEmail,line_items:[{price:input.priceId,quantity:1}],client_reference_id:input.userId,metadata:{userId:input.userId,planId:input.planId},subscription_data:{metadata:{userId:input.userId,planId:input.planId}},success_url:input.successUrl,cancel_url:input.cancelUrl,allow_promotion_codes:true});if(!session.url)throw new Error("STRIPE_CHECKOUT_URL_MISSING");return{id:session.id,url:session.url,expiresAt:new Date(session.expires_at*1000).toISOString()}}async cancelSubscription(providerSubscriptionId:string){await getStripe().subscriptions.update(providerSubscriptionId,{cancel_at_period_end:true})}}
