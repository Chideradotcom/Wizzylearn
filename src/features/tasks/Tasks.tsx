import { useState, type FormEvent } from "react";
import { FeatureSection } from "../../components/FeatureSection/FeatureSection";
import { Panel } from "../../components/Panel/Panel";
import { cn } from "../../lib/cn";
import { useTasks } from "./useTasks";
import styles from "./Tasks.module.css";

const smallButton =
  "ml-2 flex items-center gap-1 rounded bg-gold px-2.5 py-1.5 text-[0.95rem] text-ink transition-colors hover:bg-ink hover:text-gold";
const footerButton =
  "rounded bg-ink px-3.5 py-2 font-semibold text-off-white transition-colors hover:bg-gold hover:text-ink";

export default function Tasks() {
  const {
    tasks,
    editingId,
    alert,
    save,
    remove,
    clear,
    startEditing,
    cancelEditing,
  } = useTasks();
  const [text, setText] = useState("");
  const [listHidden, setListHidden] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (save(text)) setText("");
  }

  return (
    <FeatureSection>
      <Panel className="max-w-[600px] px-10 pb-4">
        {/* Space is reserved even when empty so the layout doesn't jump. */}
        <p
          role="status"
          className={cn(
            "mb-4 w-full rounded border-2 p-1.5 text-center font-medium",
            !alert && "invisible border-transparent",
            alert?.type === "success" &&
              "border-[#0a6c0a] bg-[rgb(0_255_0/0.15)] text-white",
            alert?.type === "danger" &&
              "border-[#6c0a0a] bg-[rgb(255_0_0/0.15)] text-white",
          )}
        >
          {/* Keyed inner span replays the pop-in per message without
              replacing the live region itself. */}
          <span
            key={alert?.message}
            className={alert ? `${styles.flash} block` : undefined}
          >
            {alert?.message ?? " "}
          </span>
        </p>
        <h1 className="text-gold mb-6 text-center text-[2em] font-bold">
          Todo List
        </h1>

        <form onSubmit={handleSubmit} className="mb-6 flex">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter task here"
            aria-label="Task"
            className="bg-off-white text-ink min-w-0 flex-1 rounded-l-md px-3 py-2.5 text-base"
            required
          />
          <button
            type="submit"
            className="bg-gold text-ink hover:bg-pink rounded-r-md px-[18px] py-2.5 font-semibold transition-colors"
          >
            {editingId === null ? "Save" : "Edit"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              className="bg-off-white text-ink hover:bg-pink ml-1.5 rounded-md px-[18px] py-2.5 font-semibold transition-colors"
              onClick={() => {
                cancelEditing();
                setText("");
              }}
            >
              Cancel
            </button>
          )}
        </form>

        {!listHidden && (
          <ul>
            {tasks.map((task) => (
              <li
                key={task.id}
                className="bg-pink mb-2.5 flex items-center rounded-md px-3 py-2"
              >
                <p className="flex-1 wrap-anywhere">{task.item}</p>
                <button
                  type="button"
                  className={smallButton}
                  onClick={() => {
                    startEditing(task.id);
                    setText(task.item);
                  }}
                >
                  <i className="fa-solid fa-pen" /> Edit
                </button>
                <button
                  type="button"
                  className={smallButton}
                  onClick={() => {
                    // Deleting the task being edited also leaves edit mode.
                    if (editingId === task.id) setText("");
                    remove(task.id);
                  }}
                >
                  <i className="fa-solid fa-trash" /> Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        <footer className="mt-6 flex justify-center gap-4">
          <button
            type="button"
            className={footerButton}
            onClick={() => {
              clear();
              setText("");
            }}
          >
            Clear
          </button>
          <button
            type="button"
            className={footerButton}
            onClick={() => setListHidden((h) => !h)}
          >
            {listHidden ? "Show" : "Hide"}
          </button>
        </footer>
      </Panel>
    </FeatureSection>
  );
}
