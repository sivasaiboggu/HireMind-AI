/** Client-side usage accounting only, not a trusted billing or quota boundary. */
export async function generateThenCharge<T>(
  generate: () => Promise<T>,
  canAfford: () => boolean,
  charge: () => Promise<boolean>,
): Promise<{ result: T; charged: boolean }> {
  if (!canAfford()) throw new Error('Insufficient AI credits.');
  const result = await generate();
  try {
    return { result, charged: await charge() };
  } catch {
    return { result, charged: false };
  }
}
