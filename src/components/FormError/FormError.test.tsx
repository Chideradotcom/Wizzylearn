import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { FormError } from "./FormError";

describe("FormError", () => {
  it("renders nothing without a message", () => {
    const { container } = render(<FormError>{""}</FormError>);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders the message as an alert", () => {
    render(<FormError>Oops</FormError>);
    expect(screen.getByRole("alert")).toHaveTextContent("Oops");
  });
});
