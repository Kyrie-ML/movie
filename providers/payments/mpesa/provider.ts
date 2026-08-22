import "server-only";
import { z } from "zod";
import { Errors } from "@/lib/api/errors";

const stkResponseSchema = z.object({
  MerchantRequestID: z.string(),
  CheckoutRequestID: z.string(),
  ResponseCode: z.string(),
  ResponseDescription: z.string(),
  CustomerMessage: z.string(),
});

const queryResponseSchema = z.object({
  MerchantRequestID: z.string(),
  CheckoutRequestID: z.string(),
  ResultCode: z.string(),
  ResultDesc: z.string(),
});

export interface MpesaStkInput {
  amountKes: number;
  phone: string;
  accountReference: string;
  description: string;
}

function config() {
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const callbackUrl = process.env.MPESA_CALLBACK_URL;
  if (!consumerKey || !consumerSecret || !shortcode || !passkey || !callbackUrl) throw Errors.provider("M-Pesa");
  const baseUrl = process.env.MPESA_ENVIRONMENT === "production" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke";
  return { consumerKey, consumerSecret, shortcode, passkey, callbackUrl, baseUrl };
}

function timestamp() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}${value.month}${value.day}${value.hour}${value.minute}${value.second}`;
}

export class MpesaProvider {
  private async token() {
    const options = config();
    const response = await fetch(`${options.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { authorization: `Basic ${Buffer.from(`${options.consumerKey}:${options.consumerSecret}`).toString("base64")}` },
      cache: "no-store",
    });
    if (!response.ok) throw Errors.provider("M-Pesa");
    const payload = z.object({ access_token: z.string() }).parse(await response.json());
    return payload.access_token;
  }

  async createStkPush(input: MpesaStkInput) {
    const options = config();
    const time = timestamp();
    const response = await fetch(`${options.baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: { authorization: `Bearer ${await this.token()}`, "content-type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: options.shortcode,
        Password: Buffer.from(`${options.shortcode}${options.passkey}${time}`).toString("base64"),
        Timestamp: time,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(input.amountKes),
        PartyA: input.phone,
        PartyB: options.shortcode,
        PhoneNumber: input.phone,
        CallBackURL: options.callbackUrl,
        AccountReference: input.accountReference,
        TransactionDesc: input.description,
      }),
      cache: "no-store",
    });
    if (!response.ok) throw Errors.provider("M-Pesa");
    return stkResponseSchema.parse(await response.json());
  }

  async query(checkoutRequestId: string) {
    const options = config();
    const time = timestamp();
    const response = await fetch(`${options.baseUrl}/mpesa/stkpushquery/v1/query`, {
      method: "POST",
      headers: { authorization: `Bearer ${await this.token()}`, "content-type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: options.shortcode,
        Password: Buffer.from(`${options.shortcode}${options.passkey}${time}`).toString("base64"),
        Timestamp: time,
        CheckoutRequestID: checkoutRequestId,
      }),
      cache: "no-store",
    });
    if (!response.ok) throw Errors.provider("M-Pesa");
    return queryResponseSchema.parse(await response.json());
  }
}

// An asynchronous callback is only an input to reconciliation. Subscription
// activation must follow a successful provider query and an idempotent DB write.
export const mpesaCallbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      MerchantRequestID: z.string(),
      CheckoutRequestID: z.string(),
      ResultCode: z.number().int(),
      ResultDesc: z.string(),
      CallbackMetadata: z.object({ Item: z.array(z.object({ Name: z.string(), Value: z.union([z.string(), z.number()]).optional() })) }).optional(),
    }),
  }),
});
