// Mama Chidi Shop's actions. Each wraps the page object in shop.js; no rule lives here.
import { App } from "./shop.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_shop",
      description: "Read the catalog, the basket, its total in cents (US dollars), the customer being served (pay code or null) and the basket version. Call it before answering about items, prices or the basket.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    });
    actions.register({
      name: "add_item",
      description: "Add items to the basket, only when the customer asks, with an id from website_get_shop. The customer can remove them on the page. Returns the updated basket, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "quantity"],
        properties: {
          id: { type: "string", enum: ["bread", "rice", "oil"], description: "Item id from website_get_shop." },
          quantity: { type: "integer", minimum: 1, maximum: 50, description: "How many to add." },
        },
      },
      execute: (args) => App.page.addItem(args.id, args.quantity),
    });
    actions.register({
      name: "set_customer",
      description: "Set the customer being served, by the six-digit pay code on their Pay Alone card (the seller scans or types it, or the customer reads it out). Returns ok false if it is not six digits.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["payCode"],
        properties: { payCode: { type: "string", minLength: 6, maxLength: 7, description: "Six digits, such as \"201374\" or \"201 374\"." } },
      },
      execute: (args) => App.page.setCustomer(args.payCode),
    });
    actions.register({
      name: "payment_ask",
      description: "Get the exact amount in cents (US dollars), the shop name, the order reference and the customer's pay code to ask Pay Alone for. Changes nothing. Returns ok false when the basket is empty or no customer is set.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.paymentAsk(),
    });
  }
}
export const registerActions = SiteActions.registerActions;
