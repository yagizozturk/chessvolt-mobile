import { type ReactTestRenderer, act, create } from "react-test-renderer";

import { AppErrorScreen } from "@/components/app-error-screen/app-error-screen";

jest.mock("expo-router", () => ({ router: { back: jest.fn(), canGoBack: () => true } }));

describe("AppErrorScreen", () => {
  it("shows the message and calls retry", async () => {
    const retry = jest.fn(() => Promise.resolve());
    let renderer!: ReactTestRenderer;
    await act(async () => {
      renderer = create(<AppErrorScreen error={new Error("boom")} retry={retry} />);
    });

    const labels = renderer.root.findAll((node) => typeof node.props.onPress === "function" && !!node.props.label);
    expect(labels.map((node) => node.props.label)).toEqual(["Try again", "Go back"]);

    await act(async () => {
      labels[0].props.onPress();
    });
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
