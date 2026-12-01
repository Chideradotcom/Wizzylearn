import { useState, type FormEvent } from "react";
import { useFlashcards } from "./useFlashcards";
import "./Flashcards.css";

export default function Flashcards() {
  const deck = useFlashcards();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  // Index of the card being edited (null = adding a new card).
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const editing = editingIndex !== null;

  function resetForm() {
    setQuestion("");
    setAnswer("");
    setEditingIndex(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const card = { question: question.trim(), answer: answer.trim() };
    if (!card.question || !card.answer) return;
    if (editingIndex !== null) deck.update(editingIndex, card);
    else deck.add(card);
    resetForm();
  }

  function startEditing() {
    if (!deck.current) return;
    setQuestion(deck.current.question);
    setAnswer(deck.current.answer);
    setEditingIndex(deck.index);
  }

  return (
    <section className="feature-section flashcards-feature">
      <div className="flashcard-container">
        <button
          type="button"
          className="flashcard"
          onClick={deck.flip}
          disabled={!deck.current}
          aria-label={deck.flipped ? "Show question" : "Show answer"}
        >
          {!deck.current ? (
            "No flashcards yet."
          ) : (
            <>
              <span className="flashcard-side">
                {deck.flipped ? "Answer" : "Question"}
              </span>
              {deck.flipped ? deck.current.answer : deck.current.question}
            </>
          )}
        </button>
        {deck.cards.length > 0 && (
          <p className="flashcard-count">
            Card {deck.index + 1} of {deck.cards.length}
          </p>
        )}

        <div className="flashcard-controls">
          <button type="button" onClick={deck.prev}>
            Prev
          </button>
          <button type="button" onClick={deck.flip}>
            Flip
          </button>
          <button type="button" onClick={deck.next}>
            Next
          </button>
        </div>
        <div className="flashcard-actions">
          <button type="button" onClick={startEditing} disabled={!deck.current}>
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              deck.removeCurrent();
              resetForm();
            }}
            disabled={!deck.current}
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => {
              deck.clear();
              resetForm();
            }}
          >
            Clear All
          </button>
        </div>

        <form className="add-flashcard-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter Question"
            aria-label="Question"
            required
          />
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter Answer"
            aria-label="Answer"
            required
          />
          <button type="submit">
            {editing ? "Save Changes" : "Add Flashcard"}
          </button>
          {editing && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
