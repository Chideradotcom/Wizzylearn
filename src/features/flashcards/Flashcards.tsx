import { useState, type FormEvent } from "react";
import { useFlashcards } from "./useFlashcards";
import { FeatureSection } from "../../components/FeatureSection/FeatureSection";
import { Panel } from "../../components/Panel/Panel";
import styles from "./Flashcards.module.css";

const button =
  "rounded bg-gold px-4 py-2 font-semibold text-ink transition-colors hover:enabled:bg-pink hover:enabled:text-off-white disabled:cursor-not-allowed disabled:opacity-60";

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
    <FeatureSection>
      <Panel className="max-w-[600px]">
        <button
          type="button"
          className={`bg-pink mb-2 flex min-h-20 w-full flex-col justify-center rounded-lg p-6 text-left text-[1.2rem] wrap-anywhere disabled:cursor-default`}
          onClick={deck.flip}
          disabled={!deck.current}
          aria-label={deck.flipped ? "Show question" : "Show answer"}
        >
          {!deck.current ? (
            "No flashcards yet."
          ) : (
            // Re-keyed on flip/change so the flip animation replays; the
            // button itself stays mounted so keyboard focus isn't lost.
            <span
              key={`${deck.index}-${deck.flipped}`}
              className={`${styles.flip} flex flex-col`}
            >
              <span className="mb-1 text-xs tracking-widest uppercase opacity-80">
                {deck.flipped ? "Answer" : "Question"}
              </span>
              {deck.flipped ? deck.current.answer : deck.current.question}
            </span>
          )}
        </button>
        {deck.cards.length > 0 && (
          <p className="mb-2 text-sm opacity-85">
            Card {deck.index + 1} of {deck.cards.length}
          </p>
        )}

        <div className="flex flex-wrap gap-2 py-2">
          <button type="button" className={button} onClick={deck.prev}>
            Prev
          </button>
          <button type="button" className={button} onClick={deck.flip}>
            Flip
          </button>
          <button type="button" className={button} onClick={deck.next}>
            Next
          </button>
        </div>
        <div className="flex flex-wrap gap-2 py-2">
          <button
            type="button"
            className={button}
            onClick={startEditing}
            disabled={!deck.current}
          >
            Edit
          </button>
          <button
            type="button"
            className={button}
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
            className={button}
            onClick={() => {
              deck.clear();
              resetForm();
            }}
          >
            Clear All
          </button>
        </div>

        <form className="my-4 flex flex-wrap gap-2" onSubmit={handleSubmit}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter Question"
            aria-label="Question"
            className="text-ink min-w-[140px] flex-1 rounded bg-white p-2 max-md:basis-full"
            required
          />
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter Answer"
            aria-label="Answer"
            className="text-ink min-w-[140px] flex-1 rounded bg-white p-2 max-md:basis-full"
            required
          />
          <button type="submit" className={`${button} max-md:basis-full`}>
            {editing ? "Save Changes" : "Add Flashcard"}
          </button>
          {editing && (
            <button
              type="button"
              className={`${button} max-md:basis-full`}
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </form>
      </Panel>
    </FeatureSection>
  );
}
