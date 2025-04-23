import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { BrowserRouter as Router } from "react-router-dom";
import NavbarComponent from "../components/NavbarComponent";
import { describe, it, expect, vi, beforeEach } from "vitest";

describe("NavbarComponent", () => {
  // reset to root for every test
  beforeEach(() => {
    window.history.pushState({}, "", "/");
  });

  // case 1
  it("render login and register buttons when not logged in", () => {
    render(
      <Router>
        <NavbarComponent token={null} logout={vi.fn()} />
      </Router>
    );

    expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /register/i })).toBeInTheDocument();
  });

  // case 2
  it("render dashboard and logout buttons when logged in", () => {
    render(
      <Router>
        <NavbarComponent token="my token" logout={vi.fn()} />
      </Router>
    );

    expect(
      screen.getByRole("link", { name: /dashboard/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /logout/i })).toBeInTheDocument();
  });

  // case 3
  it("does not show login link when already on login page", () => {
    window.history.pushState({}, "", "/login");
    render(
      <Router>
        <NavbarComponent token={null} logout={vi.fn()} />
      </Router>
    );

    expect(
      screen.queryByRole("link", { name: /login/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /register/i })).toBeInTheDocument();
  });

  // case 4
  it("does not show register link when already on register page", () => {
    window.history.pushState({}, "", "/register");
    render(
      <Router>
        <NavbarComponent token={null} logout={vi.fn()} />
      </Router>
    );

    expect(
      screen.queryByRole("link", { name: /register/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
  });

  // case 5
  it("call logout function when logout button is clicked", async () => {
    const logoutMock = vi.fn();
    render(
      <Router>
        <NavbarComponent token="fake_token" logout={logoutMock} />
      </Router>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /logout/i }));
    });

    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  // case 6
  it("navigates to /login when login link is clicked", async () => {
    render(
      <Router>
        <NavbarComponent token={null} logout={vi.fn()} />
      </Router>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: /login/i }));
    });

    await waitFor(() => {
      expect(window.location.pathname).toBe("/login");
    });
  });

  // case 7
  it("navigate to /register when register link is clicked", async () => {
    render(
      <Router>
        <NavbarComponent token={null} logout={vi.fn()} />
      </Router>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: /register/i }));
    });

    await waitFor(() => {
      expect(window.location.pathname).toBe("/register");
    });
  });

  // case 8
  it("navigates to /dashboard when dashboard link is clicked", async () => {
    render(
      <Router>
        <NavbarComponent token="fake_token" logout={vi.fn()} />
      </Router>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: /dashboard/i }));
    });

    await waitFor(() => {
      expect(window.location.pathname).toBe("/dashboard");
    });
  });
});
