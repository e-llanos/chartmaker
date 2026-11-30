export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

/** Resultado de una Server Action sin valor de retorno. */
export type ActionResult = { ok: true } | { ok: false; error: string };