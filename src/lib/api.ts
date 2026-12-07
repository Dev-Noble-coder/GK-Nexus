import type { z } from "zod";

/** Network latency for the mock API, so loading states (skeletons, spinners) are real. */
const LATENCY = { min: 220, max: 520 };

function wait() {
  return new Promise((resolve) =>
    setTimeout(resolve, LATENCY.min + Math.random() * (LATENCY.max - LATENCY.min)),
  );
}

export class ApiError extends Error {}

/**
 * Every data call goes through here, from a feature's `api/` folder — never from a component.
 * Today the handler is the in-browser mock database (`src/mocks/db.ts`); swapping it for axios
 * against a real backend only changes this file. The response is validated with `schema`.
 */
export async function request<S extends z.ZodType>(
  schema: S,
  handler: () => unknown,
): Promise<z.infer<S>> {
  await wait();
  const data = handler();
  return schema.parse(data);
}
