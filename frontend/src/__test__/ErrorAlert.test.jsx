import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { useState } from "react";
import ErrorAlert from "../components/ErrorAlert";
import { waitFor } from "@testing-library/react";

function Wrapper({
  initialShow = false,
  initialErrorMessage = "My error message!",
}) {
  const [showError, setShowError] = useState(initialShow);
  return (
    <>
      <div data-testid="outside">Outside Element</div>
      <ErrorAlert
        errorMessage={initialErrorMessage}
        showError={showError}
        setShowError={setShowError}
        errorHeader="My Header"
      />
    </>
  );
}

describe("ErrorAlert Component", () => {
  // case 1
  it("does not render anything when showError is false", () => {
    render(<Wrapper initialShow={false} />);

    expect(screen.queryByText("My error message!")).not.toBeInTheDocument();
  });

  // case 2
  it("renders error alert with correct header and error message when showError is true", () => {
    render(<Wrapper initialShow={true} />);

    expect(screen.getByText("My Header")).toBeInTheDocument();
    expect(screen.getByText("My error message!")).toBeInTheDocument();
  });

  // case 3
  it("close alert when clicking outside", async () => {
    render(<Wrapper initialShow={true} />);

    expect(screen.getByText("My error message!")).toBeInTheDocument();

    await userEvent.click(screen.getByTestId("outside"));

    await waitFor(() => {
      expect(screen.queryByText("My error message!")).not.toBeInTheDocument();
    });
  });

  // case 4
  it("close alert when clicking the dismiss button", async () => {
    render(<Wrapper initialShow={true} />);

    expect(screen.getByText("My error message!")).toBeInTheDocument();

    const closeButton = screen.getByRole("button", { name: /close/i });

    await userEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText("My error message!")).not.toBeInTheDocument();
    });
  });
});
