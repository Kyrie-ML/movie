import assert from "node:assert/strict";
import test from "node:test";
import { allowedPlaybackQuality, isRightsWindowActive, progressState } from "../services/playback/policy";

test("quality is capped by both plan and generated rendition", () => {
  assert.equal(allowedPlaybackQuality("2160p", "1080p"), "1080p");
  assert.equal(allowedPlaybackQuality("720p", "PREMIUM"), "720p");
  assert.equal(allowedPlaybackQuality("4K", "4K"), "2160p");
});

test("movies complete at 90 percent and episodes at 92 percent", () => {
  assert.equal(progressState("MOVIE", 900, 1000).completed, true);
  assert.equal(progressState("EPISODE", 910, 1000).completed, false);
  assert.equal(progressState("EPISODE", 920, 1000).completed, true);
});

test("progress is bounded and division by zero is safe", () => {
  assert.deepEqual(progressState("MOVIE", -10, 0), { progressPercent: 0, completed: false });
  assert.equal(progressState("MOVIE", 200, 100).progressPercent, 100);
});

test("rights windows enforce start and exclusive expiration", () => {
  const now = new Date("2026-08-23T12:00:00Z");
  assert.equal(isRightsWindowActive(new Date("2026-08-20T00:00:00Z"), null, now), true);
  assert.equal(isRightsWindowActive(new Date("2026-08-24T00:00:00Z"), null, now), false);
  assert.equal(isRightsWindowActive(new Date("2026-08-20T00:00:00Z"), now, now), false);
});
