import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { verifyMuxWebhookSignature, verifyWebhookSignature } from "../lib/security";

test("generic webhook signatures are checked in constant-time compatible form", () => {
  const payload = "{\"id\":\"event-1\"}";
  const signature = createHmac("sha256", "secret").update(payload).digest("hex");
  assert.equal(verifyWebhookSignature(payload, `sha256=${signature}`, "secret"), true);
  assert.equal(verifyWebhookSignature(`${payload}x`, `sha256=${signature}`, "secret"), false);
});

test("Mux webhook signature binds timestamp and rejects stale requests", () => {
  const payload = "{\"type\":\"video.asset.ready\"}";
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", "mux-secret").update(`${timestamp}.${payload}`).digest("hex");
  assert.equal(verifyMuxWebhookSignature(payload, `t=${timestamp},v1=${signature}`, "mux-secret"), true);
  assert.equal(verifyMuxWebhookSignature(payload, `t=${timestamp - 1000},v1=${signature}`, "mux-secret", 300), false);
});
