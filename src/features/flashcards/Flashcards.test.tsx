import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { readStorage, renderApp, TEST_USER } from "../../test/renderApp";
import type { Flashcard } from "./useFlashcards";

const DECK: Flashcard[] = [
  { question: "2+2?", answer: "4" },
  { question: "Capital of France?", answer: "Paris" },
  { question: "H2O is?", answer: "Water" },
];

function renderFlashcards(cards?: unknown) {
  return renderApp("/dashboard/flashcards", {
    user: TEST_USER,
    storage: cards === undefined ? {} : { flashcards: cards },
  });
}

/** The big card is the button labelled "Show answer" / "Show question". */
const card = () =>
  screen.queryByRole("button", { name: /Show (answer|question)/ }) ??
  screen.getByRole("button", { name: "No flashcards yet." });

async function addCard(user: UserEvent, question: string, answer: string) {
  await user.type(screen.getByRole("textbox", { name: "Question" }), question);
  await user.type(screen.getByRole("textbox", { name: "Answer" }), answer);
  await user.click(screen.getByRole("button", { name: "Add Flashcard" }));
}

describe("Flashcards", () => {
  it("shows an empty state", () => {
    renderFlashcards();
    expect(card()).toHaveTextContent("No flashcards yet.");
    expect(card()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Edit" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
  });

  it("adds cards, jumps to the newest and saves them", async () => {
    const { user } = renderFlashcards();
    await addCard(user, "2+2?", "4");
    await addCard(user, "Capital of France?", "Paris");

    expect(card()).toHaveTextContent("Capital of France?");
    expect(screen.getByText("Card 2 of 2")).toBeInTheDocument();
    expect(readStorage<Flashcard[]>("flashcards")).toEqual(DECK.slice(0, 2));
    expect(screen.getByRole("textbox", { name: "Question" })).toHaveValue("");
  });

  it("flips with the Flip button and by clicking the card", async () => {
    const { user } = renderFlashcards(DECK);
    expect(card()).toHaveTextContent("Question2+2?");

    await user.click(screen.getByRole("button", { name: "Flip" }));
    expect(card()).toHaveTextContent("Answer4");

    await user.click(card());
    expect(card()).toHaveTextContent("Question2+2?");
  });

  it("keeps keyboard focus on the card when flipping it", async () => {
    const { user } = renderFlashcards(DECK);
    card().focus();
    await user.keyboard("{Enter}");
    expect(card()).toHaveTextContent("Answer4");
    expect(card()).toHaveFocus();
  });

  it("moves with Next/Prev, wrapping around, and shows the question side", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Flip" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(card()).toHaveTextContent("QuestionCapital of France?");
    expect(screen.getByText("Card 2 of 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Prev" }));
    await user.click(screen.getByRole("button", { name: "Prev" }));
    expect(card()).toHaveTextContent("H2O is?");
    expect(screen.getByText("Card 3 of 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(card()).toHaveTextContent("2+2?");
  });

  it("edits the current card with the inline form", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Edit" }));
    const answer = screen.getByRole("textbox", { name: "Answer" });
    expect(answer).toHaveValue("4");

    await user.clear(answer);
    await user.type(answer, "four");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    await user.click(screen.getByRole("button", { name: "Flip" }));
    expect(card()).toHaveTextContent("Answerfour");
    expect(readStorage<Flashcard[]>("flashcards")?.[0]).toEqual({
      question: "2+2?",
      answer: "four",
    });
    expect(
      screen.getByRole("button", { name: "Add Flashcard" }),
    ).toBeInTheDocument();
  });

  it("saves an edit to the card that was being edited, even after moving to another card", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Next" }));
    const answer = screen.getByRole("textbox", { name: "Answer" });
    await user.clear(answer);
    await user.type(answer, "four");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(readStorage<Flashcard[]>("flashcards")).toEqual([
      { question: "2+2?", answer: "four" },
      DECK[1],
      DECK[2],
    ]);
  });

  it("can cancel an edit", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("textbox", { name: "Question" })).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Add Flashcard" }),
    ).toBeInTheDocument();
  });

  it("deletes the current card", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Delete" }));

    expect(readStorage<Flashcard[]>("flashcards")).toEqual([DECK[0], DECK[2]]);
    expect(screen.getByText("Card 2 of 2")).toBeInTheDocument();
    expect(card()).toHaveTextContent("H2O is?");
  });

  it("deleting the last card keeps a valid position", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Prev" })); // last card
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Card 2 of 2")).toBeInTheDocument();
    expect(card()).toHaveTextContent("Capital of France?");
  });

  it("clears all cards", async () => {
    const { user } = renderFlashcards(DECK);
    await user.click(screen.getByRole("button", { name: "Clear All" }));
    expect(card()).toHaveTextContent("No flashcards yet.");
    expect(readStorage<Flashcard[]>("flashcards")).toEqual([]);
  });
});
