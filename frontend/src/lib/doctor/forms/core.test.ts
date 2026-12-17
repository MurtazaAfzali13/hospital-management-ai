import { describe, expect, it, vi } from "vitest";
import {
  emptyRow, mapServerErrors, mergeHistory, parseFee, prepareMedications, runAction,
} from "./core";

describe("runAction", () => {
  it("returns the value", async () => {
    expect(await runAction(async () => 1)).toEqual({ ok: true, value: 1 });
  });
  it("turns a network error into ok:false", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await runAction(async () => { throw new TypeError("Failed to fetch"); }))
      .toEqual({ ok: false });
  });
  it("rethrows Next redirect errors", async () => {
    const redirect = Object.assign(new Error(), { digest: "NEXT_REDIRECT;x" });
    await expect(runAction(async () => { throw redirect; })).rejects.toBe(redirect);
  });
});

describe("parseFee", () => {
  it.each([["۵۰۰", 500], ["٥٠٠", 500], ["۱٬۵۰۰", 1500], ["1,500", 1500], ["۱۲٫۵", 12.5], [" 0 ", 0]])(
    "%s", (raw, n) => expect(parseFee(raw)).toBe(n));
  it.each(["", "-1", "1,5", "1e3", "abc", "0x10"])("rejects %s", (raw) =>
    expect(parseFee(raw)).toBeNull());
});

describe("medications", () => {
  const full = { name: "a", dosage: "b", frequency: "c", duration: "d" };
  it("skips empty rows and flags half-filled ones by row key", () => {
    const r = prepareMedications([emptyRow(0), { ...emptyRow(7), name: "x" }]);
    expect(r.rowKeys).toEqual([7]);
    expect(Object.keys(r.errors)).toEqual([
      "medications.7.dosage", "medications.7.frequency", "medications.7.duration",
    ]);
  });
  it("uses the message key for a missing name", () => {
    const r = prepareMedications([{ ...full, name: "", key: 2 }]);
    expect(r.errors).toEqual({ "medications.2.name": "medicationNameRequired" });
  });
  it("does not send the row key", () => {
    expect(prepareMedications([{ ...full, key: 3 }]).medications[0]).not.toHaveProperty("key");
  });
  it("maps server indexes back to row keys", () => {
    expect(mapServerErrors({ "medications.0.dosage": "x", diagnosis: "y" }, [4]))
      .toEqual({ "medications.4.dosage": "x", diagnosis: "y" });
  });
});

describe("mergeHistory", () => {
  it("drops local items once the server has them", () => {
    expect(mergeHistory([{ id: "1" }], [{ id: "1" }, { id: "2" }]))
      .toEqual([{ id: "2" }, { id: "1" }]);
  });
});
