import { type ReactTestRenderer, act, create } from "react-test-renderer";

import { AboutCard } from "@/features/about/components/about-card";
import { LicensesScreen } from "@/features/about/components/licenses-screen";
import { OPEN_SOURCE_NOTICES, STOCKFISH_NOTICE } from "@/features/about/constants/open-source-notices";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true } }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn() }));
jest.mock("expo-linking", () => ({ createURL: (path: string) => `chessvolt://${path}` }));

function texts(renderer: ReactTestRenderer): string {
  return renderer.root
    .findAll((node) => (node.type as unknown) === "Text")
    .map((node) => node.props.children as unknown)
    .flat()
    .join(" ");
}

describe("open-source notices", () => {
  it("ships the full GPL-3.0 text and source links for Stockfish", () => {
    expect(STOCKFISH_NOTICE.license).toBe("GPL-3.0");
    expect(STOCKFISH_NOTICE.text).toContain("GNU GENERAL PUBLIC LICENSE");
    expect(STOCKFISH_NOTICE.text).toContain("Version 3, 29 June 2007");
    expect(STOCKFISH_NOTICE.sources.map((source) => source.url)).toContain(
      "https://github.com/official-stockfish/Stockfish",
    );
  });

  it("has a license text for every runtime package", () => {
    expect(OPEN_SOURCE_NOTICES.length).toBeGreaterThan(10);
    for (const notice of OPEN_SOURCE_NOTICES) expect(notice.text.length).toBeGreaterThan(100);
  });
});

describe("about screens", () => {
  it("renders the licenses screen with Stockfish first", async () => {
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<LicensesScreen />);
    });
    const content = texts(renderer);
    expect(content).toContain("Open-source licenses");
    expect(content).toContain("View source code");
    expect(content).toContain(STOCKFISH_NOTICE.name);
    expect(content).toContain("chess.js");
  });

  it("renders the about card links", async () => {
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<AboutCard />);
    });
    const content = texts(renderer);
    for (const label of [
      "Contact & support",
      "Privacy Policy",
      "Terms of Service",
      "Source code",
      "Open-source licenses",
    ]) {
      expect(content).toContain(label);
    }
  });
});
