/** Shared, deterministic teaching models. Every default profile here is illustrative. */
export type ResourceDemand = { speciesId: string; demand: number };
export type ResourceAllocation = ResourceDemand & { allocated: number; unmet: number };

export function illustrativeResponse(value: number, optimum: number, spread: number): number {
  const score = 100 - Math.pow((value - optimum) / spread, 2);
  return Math.max(0, Math.min(100, score));
}

/** Allocates one limited resource proportionally to demand; total allocation never exceeds supply. */
export function allocateLimitedResource(supply: number, demands: ResourceDemand[]): ResourceAllocation[] {
  const safeSupply = Math.max(0, Number.isFinite(supply) ? supply : 0);
  const safeDemands = demands.map((item) => ({ ...item, demand: Math.max(0, Number.isFinite(item.demand) ? item.demand : 0) }));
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
  return a.reduce((sum, value, i) => sum + Math.min(Math.max(0, value) / sumA, Math.max(0, b[i]) / sumB), 0);
}
