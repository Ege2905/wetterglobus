/** Holt eine Adresse und versucht es bei Fehlern bis zu viermal. */
export async function hole(adresse: string, kopf: Record<string, string> = {}): Promise<Response> {
  for (let versuch = 1; ; versuch++) {
    try {
      const antwort = await fetch(adresse, { headers: kopf, signal: AbortSignal.timeout(60_000) });
      if (antwort.ok) return antwort;
      throw new Error(`Status ${antwort.status}`);
    } catch (fehler) {
      if (versuch === 4) throw new Error(`${adresse} antwortet nicht`, { cause: fehler });
      await new Promise((weiter) => setTimeout(weiter, versuch * 5000));
    }
  }
}

export const holeJson = async (adresse: string): Promise<unknown> => (await hole(adresse)).json();
