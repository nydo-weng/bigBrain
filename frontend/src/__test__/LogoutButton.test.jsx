import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import LogoutButton from "../components/LogoutButton";
import { BrowserRouter as Router } from "react-router-dom";
import errorHandler from "../utils/errorHandler";

// Mock navigate 和 errorHandler
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../utils/errorHandler", () => ({
  default: vi.fn(),
}));

describe("LogoutButton", () => {
  let logoutMock;

  beforeEach(() => {
    logoutMock = vi.fn();
    mockNavigate.mockClear();
    errorHandler.mockClear();
  });

  // case 1
  it("call logout and navigates to /login on success", async () => {
    logoutMock.mockResolvedValueOnce();
    render(
      <Router>
        <LogoutButton logout={logoutMock} />
      </Router>
    );

    const button = screen.getByRole("button", { name: /logout/i });
    fireEvent.click(button);
    // since the click button will call await logout
    await waitFor(() => {
      expect(logoutMock).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith("/login");
    });
  });

  // case 2
  it("call errorHandler and does not navigate when logout failed", async () => {
    const error = new Error("Logout failed");
    logoutMock.mockRejectedValueOnce(error);
    render(
      <Router>
        <LogoutButton logout={logoutMock} />
      </Router>
    );

    const button = screen.getByRole("button", { name: /logout/i });
    fireEvent.click(button);
    // since the click button will call await logout
    await waitFor(() => {
      expect(logoutMock).toHaveBeenCalledTimes(1);
      expect(errorHandler).toHaveBeenCalledWith(error, "Failed to logout.");
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});
