import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Link } from "react-router";
import { describe, expect, it } from "vite-plus/test";
import { NavMenu } from "./NavMenu";

function renderMenu() {
  render(
    <MemoryRouter>
      <p>Outside</p>
      <NavMenu>
        <li>
          <Link to="/a">Link A</Link>
        </li>
      </NavMenu>
    </MemoryRouter>,
  );
  return {
    user: userEvent.setup(),
    toggle: screen.getByRole("button", { name: "Toggle navigation" }),
    list: screen.getByRole("list"),
  };
}

describe("NavMenu", () => {
  it("opens and closes with the hamburger button", async () => {
    const { user, toggle, list } = renderMenu();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(list).not.toHaveAttribute("data-open");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(list).toHaveAttribute("data-open");

    await user.click(toggle);
    expect(list).not.toHaveAttribute("data-open");
  });

  it("closes on an outside click", async () => {
    const { user, toggle, list } = renderMenu();
    await user.click(toggle);
    await user.click(screen.getByText("Outside"));
    expect(list).not.toHaveAttribute("data-open");
  });

  it("closes on Escape", async () => {
    const { user, toggle, list } = renderMenu();
    await user.click(toggle);
    await user.keyboard("{Escape}");
    expect(list).not.toHaveAttribute("data-open");
  });

  it("closes when a link is chosen", async () => {
    const { user, toggle, list } = renderMenu();
    await user.click(toggle);
    await user.click(screen.getByRole("link", { name: "Link A" }));
    expect(list).not.toHaveAttribute("data-open");
  });
});
