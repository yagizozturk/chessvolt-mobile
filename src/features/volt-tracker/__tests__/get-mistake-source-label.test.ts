import { getMistakeSourceLabel } from "@/features/volt-tracker/utilities/get-mistake-source-label";

describe("getMistakeSourceLabel", () => {
  it("labels the stored platform like the web", () => {
    expect(getMistakeSourceLabel("chesscom")).toBe("chess.com");
    expect(getMistakeSourceLabel("lichess")).toBe("lichess");
    expect(getMistakeSourceLabel("chess-com")).toBe("chess.com");
    expect(getMistakeSourceLabel("other")).toBe("other");
  });
});
