// The step-by-step guide on payalone.tech/demo: shop on the left, the customer's Pay Alone on the right.
// Each step points at one side; the apps report what happened and the guide moves on by itself.
export type GuideEvent = "added" | "sending" | "arrived" | "paid" | "not_paid";
export type GuideStep = { side: "seller" | "customer" | null; title: string; say: (code: string) => string; next: string; speak: boolean; show?: string };

const theCode = (code: string) => (code ? code : "the big number on their card");

export const GUIDE: GuideStep[] = [
  {
    side: null,
    title: "Welcome to the shop counter",
    say: () => "On the left is Mama Chidi's shop and its AI cashier. On the right is the customer's Pay Alone. The customer is blind. They only listen, and approve it themselves.",
    next: "Show me",
    speak: true,
  },
  {
    side: "seller",
    title: "Fill the basket",
    say: () => "In the shop on the left, add what the customer is buying. Add as many items as you like. When the basket is ready, press Ready to pay.",
    next: "Ready to pay",
    speak: true,
    show: "#items",
  },
  {
    side: "seller",
    title: "Ask for the pay code",
    say: (code) => `Now the customer pays. Their pay code is the big number on their Pay Alone: ${theCode(code)}. Type it in the shop and press Send payment request. A small Pay Alone window opens for you, the seller. Press Enter to send it.`,
    next: "I sent it",
    speak: true,
    show: "#cust", // the element in the shop to scroll into view
  },
  {
    side: "customer",
    title: "The customer hears it",
    say: () => "The customer's phone moves to the front. The request lands on their Pay Alone and is read aloud. Tap the request to hear it again, then tap once more to approve.",
    next: "Next",
    speak: false, // the customer's own Pay Alone voice is speaking now: one voice at a time
  },
  {
    side: null,
    title: "Paid, with no helper",
    say: () => "Paid. The shop's AI asked, Pay Alone spoke, and only the customer approved it, with their own tap. Play money.",
    next: "Done",
    speak: true,
  },
];

// Adding items never moves the guide on: the seller may add several. Only the welcome step jumps to the basket.
const AFTER: Record<GuideEvent, number> = { added: 1, sending: 2, arrived: 3, paid: 4, not_paid: -1 };

/** The step to show after an app reports an event: forward only, never back. */
export function guideAfter(current: number, e: GuideEvent): number {
  const to = AFTER[e] ?? -1;
  return to > current ? to : current;
}

/** What the customer's Pay Alone said out loud, word for word (sent by the app with its event). */
export type Heard = { arrived?: string; paid?: string };

/**
 * The words on the guide card for a step, and whether the guide itself says them.
 * Rule: what you hear is what you see. When the customer's Pay Alone is the one speaking (the request, the
 * receipt), the card shows its exact words and the guide stays quiet, so there is one voice and one text.
 */
export function guideText(i: number, code: string, heard: Heard): { text: string; speak: boolean } {
  const s = GUIDE[i];
  if (!s) return { text: "", speak: false };
  if (i === 3) return { text: heard.arrived ?? s.say(code), speak: false };
  if (i === 4 && heard.paid) return { text: heard.paid, speak: false };
  return { text: s.say(code), speak: s.speak };
}
