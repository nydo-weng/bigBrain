import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import FormModal from "../components/FormModal";

// FormModal({ show, onClose, title, onSubmit, children, text1="Cancel", text2="Submit" }) {

describe("FormModal", () => {
  // case 1
  it("render title and children correctly", () => {
    render(
      <FormModal
        show={true}
        onClose={vi.fn()}
        title="Test Modal"
        onSubmit={vi.fn()}
      >
        <div>Children content</div>
      </FormModal>
    );

    expect(screen.getByText("Test Modal")).toBeInTheDocument();
    expect(screen.getByText("Children content")).toBeInTheDocument();
  });

  // case 2
  it("render default button texts", () => {
    render(
      <FormModal
        show={true}
        onClose={vi.fn()}
        title="Test Modal"
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit/i })).toBeInTheDocument();
  });

  // case 3
  it("render custom button texts", () => {
    render(
      <FormModal
        show={true}
        onClose={vi.fn()}
        title="Test Modal"
        onSubmit={vi.fn()}
        text1="custom one"
        text2="custom two"
      />
    );

    expect(
      screen.getByRole("button", { name: /custom one/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /custom two/i })
    ).toBeInTheDocument();
  });

  // case 4
  it("call onCancel when Cancel button is clicked", async () => {
    const onCancelMock = vi.fn();
    render(
      <FormModal
        show={true}
        onClose={onCancelMock}
        title="Test Modal"
        onSubmit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByTestId("modal-cancel-button"));
    await waitFor(() => {
      expect(onCancelMock).toHaveBeenCalledTimes(1);
    });
  });

  // case 5
  it("calls onSubmit when Submit button is clicked", async () => {
    const onSubmitMock = vi.fn();
    render(
      <FormModal
        show={true}
        onClose={vi.fn()}
        title="Test Modal"
        onSubmit={onSubmitMock}
      />
    );

    fireEvent.click(screen.getByTestId("modal-submit-button"));
    await waitFor(() => {
      expect(onSubmitMock).toHaveBeenCalledTimes(1);
    });
  });

  // case 6
  it("does not render when show is false", () => {
    render(
      <FormModal
        show={false}
        onClose={vi.fn()}
        title="Not Show Modal"
        onSubmit={vi.fn()}
      />
    );

    expect(screen.queryByText("Not Show Modal")).not.toBeInTheDocument();
  });
});
