import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { readStorage, renderApp, TEST_USER } from "../../test/renderApp";
import type { Task } from "./useTasks";

function renderTasks(storage?: Record<string, unknown>) {
  return renderApp("/dashboard/tasks", { user: TEST_USER, storage });
}

const taskInput = () => screen.getByRole("textbox", { name: "Task" });
/** Buttons inside the add/edit form (row buttons share the "Edit" name). */
const formButton = (name: string) =>
  within(taskInput().closest("form")!).getByRole("button", { name });
const taskItems = () =>
  screen
    .queryAllByRole("listitem")
    .filter((li) => within(li).queryByRole("button", { name: /Delete/ }));
const taskTexts = () =>
  taskItems().map((li) => li.querySelector("p")?.textContent);

describe("Tasks", () => {
  it("adds a task, shows a confirmation and saves it to localStorage", async () => {
    const { user } = renderTasks();
    expect(
      screen.getByRole("heading", { name: "Todo List" }),
    ).toBeInTheDocument();

    await user.type(taskInput(), "Read chapter 3");
    await user.click(formButton("Save"));

    expect(taskTexts()).toEqual(["Read chapter 3"]);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Item added successfully!",
    );
    expect(taskInput()).toHaveValue("");
    expect(readStorage<Task[]>("list")).toMatchObject([
      { item: "Read chapter 3" },
    ]);
  });
});

describe("Tasks (editing, deleting, clearing)", () => {
  const seeded = {
    list: [
      { id: 1, item: "Read chapter 3" },
      { id: 2, item: "Write essay" },
    ],
  };

  it('loads tasks saved by the original site ("list" key)', () => {
    renderTasks(seeded);
    expect(taskTexts()).toEqual(["Read chapter 3", "Write essay"]);
  });

  it("ignores blank input", async () => {
    const { user } = renderTasks();
    await user.type(taskInput(), "   ");
    await user.click(formButton("Save"));
    expect(taskItems()).toHaveLength(0);
  });

  it("edits a task in place", async () => {
    const { user } = renderTasks(seeded);
    await user.click(
      within(taskItems()[0]).getByRole("button", { name: /Edit/ }),
    );

    expect(taskInput()).toHaveValue("Read chapter 3");
    await user.clear(taskInput());
    await user.type(taskInput(), "Read chapter 4");
    await user.click(formButton("Edit"));

    expect(taskTexts()).toEqual(["Read chapter 4", "Write essay"]);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Item edited successfully!",
    );
    expect(readStorage<Task[]>("list")?.[0]).toEqual({
      id: 1,
      item: "Read chapter 4",
    });
    expect(formButton("Save")).toBeInTheDocument();
  });

  it("can cancel an edit", async () => {
    const { user } = renderTasks(seeded);
    await user.click(
      within(taskItems()[1]).getByRole("button", { name: /Edit/ }),
    );
    await user.click(formButton("Cancel"));

    expect(taskInput()).toHaveValue("");
    expect(formButton("Save")).toBeInTheDocument();
    expect(taskTexts()).toEqual(["Read chapter 3", "Write essay"]);
  });

  it("deletes a task and shows a message", async () => {
    const { user } = renderTasks(seeded);
    await user.click(
      within(taskItems()[0]).getByRole("button", { name: /Delete/ }),
    );

    expect(taskTexts()).toEqual(["Write essay"]);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Item deleted successfully",
    );
    expect(readStorage<Task[]>("list")).toEqual([
      { id: 2, item: "Write essay" },
    ]);
  });

  it("leaves edit mode when the task being edited is deleted", async () => {
    const { user } = renderTasks(seeded);
    await user.click(
      within(taskItems()[0]).getByRole("button", { name: /Edit/ }),
    );
    await user.click(
      within(taskItems()[0]).getByRole("button", { name: /Delete/ }),
    );

    expect(taskInput()).toHaveValue("");
    expect(formButton("Save")).toBeInTheDocument();
  });

  it("clears all tasks", async () => {
    const { user } = renderTasks(seeded);
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(taskItems()).toHaveLength(0);
    expect(readStorage<Task[]>("list")).toEqual([]);
  });

  it("hides and shows the list", async () => {
    const { user } = renderTasks(seeded);
    await user.click(screen.getByRole("button", { name: "Hide" }));
    expect(taskItems()).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Show" }));
    expect(taskTexts()).toEqual(["Read chapter 3", "Write essay"]);
  });

  it("falls back to an empty list if stored data is not an array", () => {
    renderTasks({ list: { not: "an array" } });
    expect(taskItems()).toHaveLength(0);
    expect(
      screen.getByRole("heading", { name: "Todo List" }),
    ).toBeInTheDocument();
  });
});
