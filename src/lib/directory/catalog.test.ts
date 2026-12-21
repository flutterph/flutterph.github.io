import { afterEach, expect, it, vi } from "vitest";
import { directory } from "./catalog";
import { readDirectory } from "./read-directory";
import { snapshot } from "./schema";
import samples from "./samples/entries.json";

vi.mock("server-only", () => ({}));
vi.mock("./read-directory", () => ({ readDirectory: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("reads listings once per build worker and keeps page sorting local", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SHOW_SAMPLE_CONTENT", "false");
  vi.mocked(readDirectory).mockImplementation(() => snapshot.parse(samples));
  directory().reverse();
  expect(directory()).toEqual(samples);
  expect(readDirectory).toHaveBeenCalledTimes(1);
});

it("picks up listing edits in development", () => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("SHOW_SAMPLE_CONTENT", "false");
  vi.mocked(readDirectory).mockReturnValueOnce([]).mockReturnValueOnce(snapshot.parse(samples));
  expect(directory()).toEqual([]);
  expect(directory()).toEqual(samples);
});
