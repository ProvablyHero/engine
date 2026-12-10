import { floats } from "../../core/floats.ts";

/** Select and remove tiles from the ordered pool using the published HMAC stream. */
export async function bchGamesDraw(serverSeed: string, clientSeed: string, nonce: number, size: number, count: number): Promise<number[]> {
  const fractions = await floats(serverSeed, clientSeed, nonce, count);
  const remaining = Array.from({ length: size }, (_, index) => index);
  return fractions.map(fraction => {
    const [tile] = remaining.splice(Math.floor(fraction * remaining.length), 1);
    return tile;
  });
}
