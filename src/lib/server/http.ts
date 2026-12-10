export const ok = (data: Record<string, unknown> = {}, init?: ResponseInit) => Response.json({ ok: true, ...data }, init);
export const bad = (error: string, status = 400) => Response.json({ ok: false, error }, { status });
export async function body<T>(req: Request): Promise<Partial<T>> {
  try { return (await req.json()) as Partial<T>; } catch { return {}; }
}
