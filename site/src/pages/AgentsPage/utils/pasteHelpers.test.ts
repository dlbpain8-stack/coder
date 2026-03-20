import { describe, expect, it } from "vitest";
import { createPasteFile, isLargePaste } from "./pasteHelpers";

describe("isLargePaste", () => {
	it("returns false for short single-line text", () => {
		expect(isLargePaste("Hello world")).toBe(false);
	});

	it("returns false for 9 lines of short text", () => {
		const text = Array(9).fill("short line").join("\n");
		expect(isLargePaste(text)).toBe(false);
	});

	it("returns true for 10+ lines", () => {
		const text = Array(10).fill("line").join("\n");
		expect(isLargePaste(text)).toBe(true);
	});

	it("returns true for 1000+ characters even on one line", () => {
		const text = "x".repeat(1000);
		expect(isLargePaste(text)).toBe(true);
	});

	it("returns false for 999 characters on one line", () => {
		const text = "x".repeat(999);
		expect(isLargePaste(text)).toBe(false);
	});

	it("returns true for text meeting both thresholds", () => {
		const text = Array(15).fill("x".repeat(100)).join("\n");
		expect(isLargePaste(text)).toBe(true);
	});
});

describe("createPasteFile", () => {
	it("creates a File with text/plain type", () => {
		const file = createPasteFile("hello");
		expect(file.type).toBe("text/plain");
		expect(file.name).toMatch(
			/^pasted-text-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}\.txt$/,
		);
	});

	it("preserves the text content", async () => {
		const text = "Hello\nWorld";
		const file = createPasteFile(text);
		const content = await file.text();
		expect(content).toBe(text);
	});
});
