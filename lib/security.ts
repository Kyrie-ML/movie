import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyWebhookSignature(payload: string, signature: string | null, secret: string) {
  if (!signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const actual = signature.replace(/^sha256=/, "");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

export function verifyMuxWebhookSignature(payload:string,signature:string|null,secret:string,toleranceSeconds=300){
  if(!signature||!secret)return false;
  const parts=Object.fromEntries(signature.split(",").map(part=>part.trim().split("=",2)));
  const timestamp=Number(parts.t),received=parts.v1;
  if(!timestamp||!received||Math.abs(Date.now()/1000-timestamp)>toleranceSeconds)return false;
  const expected=createHmac("sha256",secret).update(`${timestamp}.${payload}`).digest("hex");
  if(received.length!==expected.length)return false;
  return timingSafeEqual(Buffer.from(received),Buffer.from(expected));
}
