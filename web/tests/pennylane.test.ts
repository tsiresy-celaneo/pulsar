import { afterEach, describe, expect, it } from "vitest";
import { emitInvoice, pennylaneIsSimulated } from "@/sim/pennylane";

const input = { milestoneId: 7, dealCode: "SOL-2026-0001", on: "2026-11-10", paymentDays: 30 };

afterEach(() => {
  delete process.env.PENNYLANE_API_KEY;
});

describe("Port Pennylane (réel prêt à brancher)", () => {
  it("simule l'émission sans clé API", async () => {
    expect(pennylaneIsSimulated()).toBe(true);
    const invoice = await emitInvoice(input);
    expect(invoice).toEqual({ number: "PL-2026-00007", issuedOn: "2026-11-10", dueOn: "2026-12-10" });
  });

  it("bascule sur l'API réelle dès qu'une clé est présente", async () => {
    process.env.PENNYLANE_API_KEY = "test-key";
    expect(pennylaneIsSimulated()).toBe(false);
    await expect(emitInvoice(input)).rejects.toThrow("à compléter");
  });

  it("simule une panne avec PENNYLANE_DOWN", async () => {
    process.env.PENNYLANE_DOWN = "1";
    try {
      await expect(emitInvoice(input)).rejects.toThrow("indisponible");
    } finally {
      delete process.env.PENNYLANE_DOWN;
    }
  });
});
