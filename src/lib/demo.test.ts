import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "./testing/memoryStore";

let mem = new MemoryStore();
vi.mock("./store", () => ({ getStore: () => mem }));
vi.mock("./push", () => ({ alertCustomer: async () => {} }));

import { customerHistory, approveRequest, capSummary, createRequest, customerFromDeviceToken, merchantView, pendingRequest, recentCustomers } from "./domain";
import { demoSellerCookie, demoSellerFromCookie, startDemo } from "./demo";
import { MOCK_HOST } from "./op/mock";
import { issueChallenge } from "./approval";

beforeEach(() => {
  mem = new MemoryStore();
  process.env.APP_SECRET = "test-secret-test-secret-test-secret-1234";
  delete process.env.MOCK_OP; // the deployed app runs on the real rail; the demo must not depend on MOCK_OP
});

describe("one-device demo", () => {
  it("makes a simulated customer with a limit already set and a device token", async () => {
    const { customer, deviceToken } = await startDemo("https://example.test");
    expect(customer.demo).toBe(true);
    expect(customer.wallet.id.startsWith(MOCK_HOST)).toBe(true);
    const cap = capSummary(customer.cap);
    expect(cap?.status).toBe("active");
    expect(cap?.limit.value).toBe("100000"); // $1,000 in cents
    expect((await customerFromDeviceToken(deviceToken))?.id).toBe(customer.id);
  });
  it("runs a whole payment on the simulated wallet: seller asks, customer approves, seller sees it received", async () => {
    const { customer } = await startDemo("https://example.test");
    const req = await createRequest(customer.payCode, "20");
    const pending = await pendingRequest(customer);
    expect(pending?.quote?.debitAmount.value).toBe("2004"); // $20 plus the simulated 50 naira charge (4 cents)
    const c = issueChallenge({ requestId: pending!.id, quoteId: pending!.quote!.id, debitValue: pending!.quote!.debitAmount.value, assetCode: "USD", assetScale: 2 });
    expect(c).toBeTruthy();
    const proof = { method: "confirm-button", challenge: pending!.approval!.challenge };
    const done = await approveRequest(customer, req.id, proof, "https://example.test");
    expect(done.request.status).toBe("paid");
    expect((await merchantView(req.id)).status).toBe("received");
  });
  it("saves into the demo's own pretend savings pot, with no charge, approved by the demo PIN", async () => {
    const { saveMoney, growSummary } = await import("./grow");
    const { customer } = await startDemo("https://example.test");
    const r = await saveMoney(customer, "5000"); // naira
    const pending = await pendingRequest(customer);
    expect(pending?.id).toBe(r.id);
    expect(pending?.purpose).toBe("save");
    expect(pending?.quote?.debitAmount.value).toBe(pending?.quote?.receiveAmount.value); // no charge
    const done = await approveRequest(customer, r.id, { method: "demo-pin", pin: "2027", challenge: pending!.approval!.challenge }, "https://example.test");
    expect(done.request.status).toBe("paid");
    expect((await growSummary(customer)).saved?.value).toBe(pending?.quote?.receiveAmount.value);
  });
  it("a limit locked with another server key fails the payment cleanly instead of leaving it stuck", async () => {
    const { customer } = await startDemo("https://example.test");
    process.env.APP_SECRET = "other-secret-other-secret-other-secret-99";
    customer.cap!.sealed = (await import("./secret")).seal(JSON.stringify({ accessToken: "x" })); // sealed with another key
    process.env.APP_SECRET = "test-secret-test-secret-test-secret-1234";
    await mem.put("customers", customer.id, customer);
    const req = await createRequest(customer.payCode, "20");
    const pending = await pendingRequest(customer);
    const done = await approveRequest(customer, req.id, { method: "confirm-button", challenge: pending!.approval!.challenge }, "https://example.test");
    expect(done.request.status).toBe("failed");
    expect(done.request.failure?.message).toMatch(/set again/);
    expect(customer.cap?.status).toBe("stopped");
  });
  it("a real merchant request to a demo customer still uses the simulated seller", async () => {
    process.env.RECEIVER_WALLET_ADDRESS_URL = "https://ilp.interledger-test.dev/real-seller";
    const { customer } = await startDemo("https://example.test");
    const req = await createRequest(customer.payCode, "500");
    expect(req.merchantWalletId.startsWith(MOCK_HOST)).toBe(true);
    delete process.env.RECEIVER_WALLET_ADDRESS_URL;
  });
  it("demo customers never show in the real seller's recent list", async () => {
    const { customer } = await startDemo("https://example.test");
    await createRequest(customer.payCode, "500");
    expect(await recentCustomers()).toEqual([]);
  });
  it("the demo seller cookie names one customer and cannot be forged", async () => {
    const { customer } = await startDemo("https://example.test");
    const cookie = demoSellerCookie(customer.id);
    expect(await demoSellerFromCookie(cookie)).toBe(customer.id);
    expect(await demoSellerFromCookie(`${customer.id}.forged`)).toBeNull();
    expect(await demoSellerFromCookie(`other.${cookie.split(".")[1]}`)).toBeNull();
    expect(await demoSellerFromCookie(undefined)).toBeNull();
  });

  it("a poll reads only its own customer's rows, however many other customers exist", async () => {
    for (let i = 0; i < 15; i++) {
      const other = await startDemo("https://example.test");
      await createRequest(other.customer.payCode, "100");
    }
    const { customer } = await startDemo("https://example.test");
    await createRequest(customer.payCode, "300");
    const before = (mem as MemoryStore).reads;
    await pendingRequest(customer);
    await customerHistory(customer);
    expect((mem as MemoryStore).reads - before).toBeLessThan(6);
  });
});
