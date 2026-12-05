/**
 * Shared, deterministic teaching models for EcoVerse.
 *
 * Every default profile in this module is illustrative (ASSUMED). The functions
 * describe how the teaching simulations respond, not empirical limits of a real
 * species. See docs/ARCHITECTURE.md for the scientific boundaries.
 */

export type ResourceDemand = { speciesId: string; demand: number };
export type ResourceAllocation = ResourceDemand & { allocated: number; unmet: number };

const clamp100 = (value: number) => Math.max(0, Math.min(100, value));

/**
 * Illustrative bell-shaped response along one ecological factor.
 * Returns a percentage of suitability that peaks at `optimum` and decays with
 * `spread` (one spread unit away from the optimum scores about 61%).
 */
export function illustrativeResponse(value: number, optimum: number, spread: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(optimum)) return 0;
  const safeSpread = Math.max(0.1, Number.isFinite(spread) ? spread : 1);
  const z = (value - optimum) / safeSpread;
  return clamp100(100 * Math.exp(-0.5 * z * z));
}

/** Allocates one limited resource proportionally to demand; total allocation never exceeds supply. */
export function allocateLimitedResource(supply: number, demands: ResourceDemand[]): ResourceAllocation[] {
  const safeSupply = Math.max(0, Number.isFinite(supply) ? supply : 0);
  const safeDemands = demands.map((item) => ({
    ...item,
    demand: Math.max(0, Number.isFinite(item.demand) ? item.demand : 0),
  }));
  const totalDemand = safeDemands.reduce((sum, item) => sum + item.demand, 0);
  const ratio = totalDemand > safeSupply && totalDemand > 0 ? safeSupply / totalDemand : 1;
  return safeDemands.map((item) => {
    const allocated = item.demand * ratio;
    return { ...item, allocated, unmet: item.demand - allocated };
  });
}

/** Descriptive overlap of normalized use profiles; not a competition verdict or universal threshold. */
export function descriptiveOverlap(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  const sumA = a.reduce((s, v) => s + Math.max(0, v), 0);
  const sumB = b.reduce((s, v) => s + Math.max(0, v), 0);
  if (sumA === 0 || sumB === 0) return 0;
  return a.reduce(
    (sum, value, i) => sum + Math.min(Math.max(0, value) / sumA, Math.max(0, b[i]) / sumB),
    0,
  );
}

/**
 * Builds an illustrative niche-use profile over evenly spaced resource groups.
 * `optimum` and `breadth` are expressed in group-index units.
 */
export function usageProfile(size: number, optimum: number, breadth: number): number[] {
  const count = Math.max(2, Math.round(size));
  return Array.from({ length: count }, (_, index) => illustrativeResponse(index, optimum, breadth));
}

/**
 * Narrows or widens the use of resources around the profile mean while keeping
 * that mean unchanged. `factor` 1 returns the original profile.
 *
 * Widening can push a group above 100% or below 0%; the profile is kept inside
 * those display bounds, so the clamped surplus/deficit is redistributed across
 * the remaining groups in proportion to the room they still have.
 */
export function scaleDispersion(values: number[], factor: number): number[] {
  if (values.length === 0) return [];
  const safeFactor = Math.max(0, Number.isFinite(factor) ? factor : 1);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const scaled = values.map((value) => clamp100(mean + (value - mean) * safeFactor));

  const targetSum = mean * values.length;
  const diff = targetSum - scaled.reduce((sum, value) => sum + value, 0);
  if (Math.abs(diff) < 1e-9) return scaled;

  const room = scaled.map((value) => (diff > 0 ? 100 - value : value));
  const totalRoom = room.reduce((sum, value) => sum + value, 0);
  if (totalRoom <= 1e-9) return scaled;

  const ratio = diff / totalRoom;
  return scaled.map((value, index) => clamp100(value + room[index] * ratio));
}

/**
 * Linear interpolation between two use profiles. `t` is clamped to 0–1 so a
 * teaching model can move from an initial to a shifted profile in discrete
 * ecological steps without ever exceeding the measured end states.
 */
export function lerpProfile(from: number[], to: number[], t: number): number[] {
  if (from.length !== to.length || from.length === 0) return [];
  const ratio = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));
  return from.map((value, index) => value + (to[index] - value) * ratio);
}

/**
 * Moves a use profile along the resource axis, interpolating between groups.
 * A shift of 0 returns an unchanged copy; values outside the axis become 0.
 */
export function shiftProfile(values: number[], shift: number): number[] {
  if (values.length === 0) return [];
  const delta = Number.isFinite(shift) ? shift : 0;
  const last = values.length - 1;
  return values.map((_, index) => {
    const source = index - delta;
    if (source < 0 || source > last) return 0;
    const low = Math.floor(source);
    const high = Math.ceil(source);
    if (low === high) return values[low];
    const ratio = source - low;
    return values[low] * (1 - ratio) + values[high] * ratio;
  });
}
