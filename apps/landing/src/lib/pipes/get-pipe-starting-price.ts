import {
  getLowestPipeCreditAmount,
  getPipeEntry,
  getPipeOperationPrices,
  type PipeId,
} from "@pipe0/base";

/**
 * A pipe's headline price: the standard starting price, the same number the
 * agent's list_pipes quotes. `from` is set when its providers charge different
 * prices. High-volume tiers need an enrollment, so they never stand in for it;
 * the Providers table shows them per provider.
 */
export function getPipeStartingPrice(pipeId: PipeId): {
  credits: number;
  from: boolean;
} {
  const entry = getPipeEntry(pipeId);
  const paid = new Set(
    getPipeOperationPrices(entry).flatMap((op) =>
      op.standard ? [op.standard] : [],
    ),
  );
  return { credits: getLowestPipeCreditAmount(entry), from: paid.size > 1 };
}
