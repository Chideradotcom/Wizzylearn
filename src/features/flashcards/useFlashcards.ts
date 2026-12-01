import { useState } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";

export interface Flashcard {
  question: string;
  answer: string;
}

/** Flashcard deck state, persisted under the original "flashcards" key. */
export function useFlashcards() {
  const [cards, setCards] = useLocalStorage<Flashcard[]>(
    "flashcards",
    [],
    Array.isArray,
  );
  const [rawIndex, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Keep the index valid however the deck changes.
  const index = cards.length === 0 ? 0 : Math.min(rawIndex, cards.length - 1);
  const current = cards[index] ?? null;

  function goTo(i: number) {
    setIndex(i);
    setFlipped(false);
  }

  return {
    cards,
    index,
    current,
    flipped,
    flip: () => setFlipped((f) => !f),
    next: () => cards.length && goTo((index + 1) % cards.length),
    prev: () => cards.length && goTo((index - 1 + cards.length) % cards.length),
    add(card: Flashcard) {
      setCards((prev) => [...prev, card]);
      goTo(cards.length);
    },
    update(at: number, card: Flashcard) {
      setCards((prev) => prev.map((c, i) => (i === at ? card : c)));
      goTo(at);
    },
    removeCurrent() {
      setCards((prev) => prev.filter((_, i) => i !== index));
      setFlipped(false);
    },
    clear() {
      setCards([]);
      goTo(0);
    },
  };
}
