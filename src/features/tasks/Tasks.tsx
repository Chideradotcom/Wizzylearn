import { useState, type FormEvent } from "react";
import { useTasks } from "./useTasks";
import "./Tasks.css";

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
    <section className="feature-section tasks-feature">
      <div className="tasks-panel">
        {/* Space is reserved even when empty so the layout doesn't jump. */}
        <p className={`msg ${alert ? alert.type : "hide-msg"}`} role="status">
          {alert?.message ?? " "}
        </p>
        <h1>Todo List</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-control">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter task here"
              aria-label="Task"
              required
            />
            <button type="submit" className="save-btn">
              {editingId === null ? "Save" : "Edit"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  cancelEditing();
                  setText("");
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {!listHidden && (
          <section className="list">
            {tasks.map((task) => (
              <div className="task" key={task.id}>
                <p>{task.item}</p>
                <button
                  type="button"
                  className="edit-btn"
                  onClick={() => {
                    startEditing(task.id);
                    setText(task.item);
                  }}
                >
                  <i className="fa-solid fa-pen" /> Edit
                </button>
                <button
                  type="button"
                  className="del-btn"
                  onClick={() => {
                    // Deleting the task being edited also leaves edit mode.
                    if (editingId === task.id) setText("");
                    remove(task.id);
                  }}
                >
                  <i className="fa-solid fa-trash" /> Delete
                </button>
              </div>
            ))}
          </section>
        )}

        <footer>
          <button
            type="button"
            onClick={() => {
              clear();
              setText("");
            }}
          >
            Clear
          </button>
          <button type="button" onClick={() => setListHidden((h) => !h)}>
            {listHidden ? "Show" : "Hide"}
          </button>
        </footer>
      </div>
    </section>
  );
}
