import { describe, expect, it } from "vitest";
import { viewport } from "../src/app/layout";

describe("root viewport metadata", () => {
  it("uses the real device width on mobile browsers", () => {
    expect(viewport).toMatchObject({
      width: "device-width",
      initialScale: 1,
    });
  });
});
