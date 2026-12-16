import { createInstantJudge, judgeCookie } from "@/lib/judge";
import { fail, ok } from "@/lib/http";
import { ipOf, recordUsage } from "@/lib/usage";

/** One tap: a judge gets live voice for a day, inside hard caps, with no form and no waiting for the owner. */
export async function POST(req: Request) {
  try {
    await recordUsage(req, "judge_instant");
    const r = await createInstantJudge(ipOf(req));
    const res = ok({ status: "approved", expiresAt: r.expiresAt });
    res.cookies.set("cw_judge", judgeCookie(r.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(r.expiresAt as string),
    });
    return res;
  } catch (e) {
    return fail(e);
  }
}
