import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Login from "../features/auth/Login";
import errorHandler from "../utils/errorHandler";

// Mock errorHandler
vi.mock("../utils/errorHandler", () => ({
  default: vi.fn(),
}));

// Register page for routing test
function Register() {
  return <div>Register test page</div>;
}

describe("Login component", () => {
  let loginMock;

  beforeEach(() => {
    loginMock = vi.fn();
    errorHandler.mockClear();
  });

  // ui is the component need to render
  const renderWithRouter = (ui, { route = "/login" } = {}) => {
    return render(
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/login" element={ui} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </MemoryRouter>
    );
  };

  // case 1
  it("shows error if email is empty", async () => {
    renderWithRouter(<Login login={loginMock} />);
    // Trigger an error since all inputs are empty now, including email
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => {
      expect(screen.getByText("Email is required.")).toBeInTheDocument();
    });
  });

  // case 2
  it("show error if password is empty", async () => {
    renderWithRouter(<Login login={loginMock} />);
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "jiaxin@test.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => {
      expect(screen.getByText("Password is required.")).toBeInTheDocument();
    });
  });

  // case 3
  it("show error if email is invalid", async () => {
    renderWithRouter(<Login login={loginMock} />);
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "bad^mail" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: "unswpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => {
      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });
  });

  // case 4
  it("call login function on valid submit", async () => {
    loginMock.mockResolvedValueOnce();
    renderWithRouter(<Login login={loginMock} />);
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "jiaxin@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: "unswpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith("jiaxin@test.com", "unswpassword");
    });
  });

  // case 5
  it("shows API error when login failure", async () => {
    const error = {
      response: {
        data: { error: "Invalid username or password" },
      },
    };
    // login in failed with error message
    loginMock.mockRejectedValueOnce(error);
    renderWithRouter(<Login login={loginMock} />);
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: "wrongpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    await waitFor(() => {
      expect(errorHandler).toHaveBeenCalledWith(error, "Failed to login");
      expect(
        screen.getByText("Invalid username or password")
      ).toBeInTheDocument();
    });
  });

  // case 6
  it("show and hide ErrorAlert correctly", async () => {
    renderWithRouter(<Login login={loginMock} />);
    // Trigger an error
    fireEvent.click(screen.getByRole("button", { name: /login/i }));
    const alert = await waitFor(() => screen.getByRole("alert"));
    expect(alert).toHaveTextContent("Email is required.");

    fireEvent.click(screen.getByLabelText("Close alert"));
    await waitFor(() => {
      expect(alert).not.toBeInTheDocument();
    });
  });

  // case 7
  it('navigate to register page when "Create your account" clicked', async () => {
    renderWithRouter(<Login login={loginMock} />);
    const link = screen.getByRole("link", { name: /create your account/i });
    fireEvent.click(link);
    await waitFor(() => {
      expect(screen.getByText("Register test page")).toBeInTheDocument();
    });
  });
});
