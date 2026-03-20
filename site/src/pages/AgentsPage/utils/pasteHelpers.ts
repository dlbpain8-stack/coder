/**
 * Determines whether a pasted text should be treated as a file
 * attachment rather than inline editor content.
 *
 * The heuristic: text with 10+ lines OR 1000+ characters is
 * considered "large" and should become an attachment.
 */
export function isLargePaste(text: string): boolean {
	const LINE_THRESHOLD = 10;
	const CHAR_THRESHOLD = 1000;
	const lineCount = text.split("\n").length;
	return lineCount >= LINE_THRESHOLD || text.length >= CHAR_THRESHOLD;
}

/**
 * Creates a synthetic File object from pasted text for the
 * attachment upload pipeline.
 */
export function createPasteFile(text: string): File {
	const now = new Date();
	const pad = (n: number) => String(n).padStart(2, "0");
	const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
		now.getDate(),
	)}-${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
	const fileName = `pasted-text-${timestamp}.txt`;
	const file = new File([text], fileName, { type: "text/plain" });
	if (typeof file.text !== "function") {
		Object.defineProperty(file, "text", {
			value: async () => text,
		});
	}
	return file;
}
