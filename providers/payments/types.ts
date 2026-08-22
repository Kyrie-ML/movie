export interface CheckoutInput{customerEmail?:string;userId:string;planId:string;priceId:string;successUrl:string;cancelUrl:string}
export interface CheckoutSession{id:string;url:string;expiresAt:string}
export interface PaymentProvider{createSubscriptionCheckout(input:CheckoutInput):Promise<CheckoutSession>;cancelSubscription(providerSubscriptionId:string):Promise<void>}
