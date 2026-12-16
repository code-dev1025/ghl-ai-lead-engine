import { runJob_ } from "@/lib/engine";
import { bad, consoleAuthorized, json } from "@/lib/http";

/** "Run now": fast-forward a waiting workflow step. */
export async function POST(req: Request, ctx: RouteContext<"/api/jobs/[id]/run">) {
  if (!consoleAuthorized(req)) return bad("Unauthorized", 401);
  const { id } = await ctx.params;
  void runJob_(id);
  return json({ ok: true });
}
