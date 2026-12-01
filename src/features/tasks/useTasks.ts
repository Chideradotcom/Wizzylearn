import { useEffect, useRef, useState } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";

export interface Task {
  id: number;
  item: string;
}

export interface TaskAlert {
  message: string;
  type: "success" | "danger";
}

/** Task list state, persisted under the original "list" localStorage key. */
export function useTasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>("list", [], Array.isArray);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [alert, setAlert] = useState<TaskAlert | null>(null);
  const alertTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(alertTimer.current), []);

  function flash(message: string, type: TaskAlert["type"]) {
    clearTimeout(alertTimer.current);
    setAlert({ message, type });
    alertTimer.current = setTimeout(() => setAlert(null), 2000);
  }

  /** Adds a new task, or saves the edit if one is in progress. Returns false if `text` is blank. */
  function save(text: string): boolean {
    const item = text.trim();
    if (!item) return false;
    if (editingId === null) {
      setTasks((prev) => [...prev, { id: Date.now(), item }]);
      flash("Item added successfully!", "success");
    } else {
      setTasks((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, item } : t)),
      );
      setEditingId(null);
      flash("Item edited successfully!", "success");
    }
    return true;
  }

  function remove(id: number) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) setEditingId(null);
    flash("Item deleted successfully", "danger");
  }

  function clear() {
    setTasks([]);
    setEditingId(null);
  }

  return {
    tasks,
    editingId,
    alert,
    save,
    remove,
    clear,
    startEditing: setEditingId,
    cancelEditing: () => setEditingId(null),
  };
}
