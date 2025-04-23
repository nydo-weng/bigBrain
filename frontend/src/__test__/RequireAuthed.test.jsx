import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import { describe, it, expect } from "vitest";
import RequireAuthed from "../components/RequireAuthed";

describe("RequireAuthed component", () => {
  // case 1
  it("renders children when token is provided", () => {
    render(
      <MemoryRouter>
        {/* token is provideded */}
        <RequireAuthed token="valid-token">
          {/* the children should be rendered */}
          <div>Children content</div>
        </RequireAuthed>
      </MemoryRouter>
    );

    expect(screen.getByText("Children content")).toBeInTheDocument();
  });

  // case 2
  it("redirects to /login when token is not provided", () => {
    render(
      <MemoryRouter initialEntries={["/current"]}>
        <Routes>
          <Route
            path="/current"
            element={
              //  token is not provideded
              <RequireAuthed token={null}>
                {/* the children should not be rendered */}
                <div>Children content</div>
              </RequireAuthed>
            }
          />
          {/* redirect to this route */}
          <Route path="/login" element={<h1>Login Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });
});
