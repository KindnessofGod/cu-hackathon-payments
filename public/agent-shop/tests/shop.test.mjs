import { test } from "node:test";
import assert from "node:assert/strict";
import { Shop } from "../shop.js";

test("an empty cart has total 0 and no payment request", () => {
  const s = new Shop();
  assert.equal(s.getState().totalMinor, "0");
  assert.deepEqual(s.paymentAsk(), { ok: false, reason: "cart_empty" });
});

test("adding items sums in integer kobo, never floats", () => {
  const s = new Shop();
  s.addItem("bread", 2);
  const r = s.addItem("oil", 1);
  assert.equal(r.ok, true);
  assert.equal(s.getState().totalMinor, "720000"); // 2 x 150000 + 420000
  assert.equal(typeof s.getState().totalMinor, "string");
});

test("unknown item, zero, negative, fractional and huge quantities are refused and change nothing", () => {
  const s = new Shop();
  for (const [id, q] of [["car", 1], ["bread", 0], ["bread", -1], ["bread", 1.5], ["bread", 1000]]) {
    const r = s.addItem(id, q);
    assert.equal(r.ok, false);
  }
  assert.equal(s.getState().totalMinor, "0");
  assert.equal(s.getState().version, 0);
});

test("each change bumps the version", () => {
  const s = new Shop();
  s.addItem("bread", 1);
  s.addItem("rice", 1);
  assert.equal(s.getState().version, 2);
});

test("the payment ask carries only amount, payee, reference and the customer's pay code, with the total from the cart", () => {
  const s = new Shop();
  s.addItem("rice", 1);
  assert.equal(s.setCustomer("201 374").ok, true);
  const a = s.paymentAsk();
  assert.equal(a.ok, true);
  assert.deepEqual(Object.keys(a.ask).sort(), ["amountMinor", "payCode", "payee", "reference"]);
  assert.equal(a.ask.payCode, "201374");
  assert.equal(a.ask.amountMinor, "650000");
  assert.equal(a.ask.payee, "Mama Chidi Shop");
  assert.match(a.ask.reference, /^order-\d+$/);
});

test("a change after the ask invalidates the old reference", () => {
  const s = new Shop();
  s.addItem("rice", 1);
  s.setCustomer("201374");
  const first = s.paymentAsk().ask.reference;
  s.addItem("bread", 1);
  assert.notEqual(s.paymentAsk().ask.reference, first);
});

test("state never contains a PIN or an approval flag", () => {
  const s = new Shop();
  s.addItem("rice", 1);
  s.setCustomer("201374");
  assert.doesNotMatch(JSON.stringify([s.getState(), s.paymentAsk()]), /pin|approved|paid/i);
});

test("the seller's cashier needs the customer's six-digit pay code before it can ask", () => {
  const s = new Shop();
  s.addItem("rice", 1);
  assert.deepEqual(s.paymentAsk(), { ok: false, reason: "no_customer" });
  for (const bad of ["", "12345", "1234567", "abc123", 201374]) assert.equal(s.setCustomer(bad).ok, false);
  assert.deepEqual(s.paymentAsk(), { ok: false, reason: "no_customer" });
  assert.equal(s.setCustomer("201374").ok, true);
  assert.equal(s.getState().customer, "201 374");
});
