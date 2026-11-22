import { describe, it, expect } from "vitest";
import {
  formatCurrency,
  formatDate,
  formatDateForInput,
  formatBytes,
} from "@/lib/utils/formatters";

describe("Formatting Utilities", () => {
  it("formats currency cleanly in INR and USD", () => {
    const inr = formatCurrency(50000, "INR");
    expect(inr).toContain("50,000");

    const usd = formatCurrency(1250.5, "USD");
    expect(usd).toContain("1,250.5");
  });

  it("handles 0 or invalid currency input gracefully", () => {
    expect(formatCurrency(0, "INR")).toContain("0");
    expect(formatCurrency(NaN, "INR")).toContain("0");
  });

  it("formats dates into readable human strings", () => {
    const formatted = formatDate("2026-11-21T00:00:00.000Z");
    expect(formatted).toContain("2026");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("invalid-date")).toBe("—");
  });

  it("formats dates for HTML date inputs (YYYY-MM-DD)", () => {
    const dateInput = formatDateForInput("2026-05-15T10:00:00.000Z");
    expect(dateInput).toBe("2026-05-15");
    expect(formatDateForInput(null)).toBe("");
  });

  it("formats byte sizes into KB, MB, GB", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(1024 * 1024 * 5)).toBe("5 MB");
  });
});
