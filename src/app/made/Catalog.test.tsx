import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { snapshot } from "@/lib/directory/schema";
import samples from "@/lib/directory/samples/entries.json";
import { Catalog } from "./Catalog";

it("filters by store and category and refreshes results when entries change", () => {
  const entries = snapshot.parse(samples);
  const { rerender } = render(<Catalog entries={entries} initial="people" />);
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "  aPpLe APP  " } });
  expect(screen.getByRole("status")).toHaveTextContent("0 listings");
  fireEvent.click(screen.getByRole("button", { name: "Apps" }));
  expect(screen.getByRole("link", { name: /Sample Transit/ })).toHaveAttribute(
    "href",
    "/made/apps/sample-transit",
  );
  rerender(<Catalog entries={entries.filter((entry) => entry.slug !== "sample-transit")} />);
  expect(screen.queryByRole("link", { name: /Sample Transit/ })).toBeNull();
  fireEvent.change(search, { target: { value: " " } });
  fireEvent.click(screen.getByRole("button", { name: "All" }));
  expect(screen.getAllByRole("link")).toHaveLength(entries.length - 1);
});
