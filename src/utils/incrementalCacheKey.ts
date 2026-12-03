import { createHash } from "node:crypto";

/** Stable cache key for Astro's experimental incremental static builds. */
export function incrementalCacheKey(value: unknown): string {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) {
    throw new TypeError("Incremental build cache data must be JSON-serializable");
  }
  return createHash("sha256").update(serialized).digest("hex");
}
