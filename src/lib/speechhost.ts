/** The window whose built-in voice to use: the same-site page holding this frame (payalone.tech/demo), else this one. */
export function speechHost(w: Window): Window {
  try {
    if (w.parent && w.parent !== w && w.parent.location.origin === w.location.origin) return w.parent;
  } catch {
    /* another site's page: never touch it */
  }
  return w;
}

/** Tells the guided demo (payalone.tech/demo, holding this frame) what just happened, so its guide moves on.
 * `said` is exactly what the app is saying out loud, so the guide can show the same words. */
export function tellDemo(w: Window, step: "arrived" | "paid" | "not_paid" | "said", said?: string): void {
  const host = speechHost(w);
  if (host !== w) host.postMessage(said ? { type: "pa-demo", step, said } : { type: "pa-demo", step }, w.location.origin);
}
