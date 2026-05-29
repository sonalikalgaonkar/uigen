import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationLabel, getToolLabel } from "../ToolInvocationLabel";

afterEach(() => {
  cleanup();
});

// --- getToolLabel ---

test("getToolLabel: str_replace_editor create in progress", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" }, false)
  ).toBe("Creating App.jsx");
});

test("getToolLabel: str_replace_editor create completed", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" }, true)
  ).toBe("Created App.jsx");
});

test("getToolLabel: str_replace_editor str_replace in progress", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "str_replace", path: "/components/Button.tsx" }, false)
  ).toBe("Editing Button.tsx");
});

test("getToolLabel: str_replace_editor str_replace completed", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "str_replace", path: "/components/Button.tsx" }, true)
  ).toBe("Edited Button.tsx");
});

test("getToolLabel: str_replace_editor insert uses same labels as str_replace", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "insert", path: "/utils/helpers.ts" }, false)
  ).toBe("Editing helpers.ts");
  expect(
    getToolLabel("str_replace_editor", { command: "insert", path: "/utils/helpers.ts" }, true)
  ).toBe("Edited helpers.ts");
});

test("getToolLabel: str_replace_editor view", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" }, false)
  ).toBe("Viewing App.jsx");
  expect(
    getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" }, true)
  ).toBe("Viewed App.jsx");
});

test("getToolLabel: str_replace_editor undo_edit", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" }, false)
  ).toBe("Reverting App.jsx");
  expect(
    getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" }, true)
  ).toBe("Reverted App.jsx");
});

test("getToolLabel: file_manager rename", () => {
  expect(
    getToolLabel("file_manager", { command: "rename", path: "/old.tsx", new_path: "/new.tsx" }, false)
  ).toBe("Renaming old.tsx → new.tsx");
  expect(
    getToolLabel("file_manager", { command: "rename", path: "/old.tsx", new_path: "/new.tsx" }, true)
  ).toBe("Renamed old.tsx → new.tsx");
});

test("getToolLabel: file_manager delete", () => {
  expect(
    getToolLabel("file_manager", { command: "delete", path: "/App.tsx" }, false)
  ).toBe("Deleting App.tsx");
  expect(
    getToolLabel("file_manager", { command: "delete", path: "/App.tsx" }, true)
  ).toBe("Deleted App.tsx");
});

test("getToolLabel: unknown tool falls back to generic label", () => {
  expect(getToolLabel("unknown_tool", {}, false)).toBe("Updating files");
  expect(getToolLabel("unknown_tool", {}, true)).toBe("Updated files");
});

test("getToolLabel: missing path shows ellipsis placeholder", () => {
  expect(
    getToolLabel("str_replace_editor", { command: "create" }, false)
  ).toBe("Creating …");
});

test("getToolLabel: missing command falls back to generic label", () => {
  expect(
    getToolLabel("str_replace_editor", { path: "/App.jsx" }, false)
  ).toBe("Updating files");
});

test("getToolLabel: extracts basename from deeply nested path", () => {
  expect(
    getToolLabel(
      "str_replace_editor",
      { command: "create", path: "/src/components/deep/nested/Card.tsx" },
      false
    )
  ).toBe("Creating Card.tsx");
});

test("getToolLabel: file_manager rename with missing new_path shows ellipsis", () => {
  expect(
    getToolLabel("file_manager", { command: "rename", path: "/Button.tsx" }, false)
  ).toBe("Renaming Button.tsx → …");
});

// --- ToolInvocationLabel component ---

test("ToolInvocationLabel shows in-progress label for call state", () => {
  render(
    <ToolInvocationLabel
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="call"
    />
  );
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("ToolInvocationLabel shows completed label for result state", () => {
  render(
    <ToolInvocationLabel
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="result"
    />
  );
  expect(screen.getByText("Created App.jsx")).toBeDefined();
});

test("ToolInvocationLabel shows spinner when in-progress", () => {
  const { container } = render(
    <ToolInvocationLabel
      toolName="str_replace_editor"
      args={{ command: "str_replace", path: "/App.jsx" }}
      state="call"
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("ToolInvocationLabel shows green dot when completed", () => {
  const { container } = render(
    <ToolInvocationLabel
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      state="result"
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("ToolInvocationLabel shows spinner for partial-call state", () => {
  const { container } = render(
    <ToolInvocationLabel
      toolName="str_replace_editor"
      args={{}}
      state="partial-call"
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("ToolInvocationLabel handles file_manager rename", () => {
  render(
    <ToolInvocationLabel
      toolName="file_manager"
      args={{ command: "rename", path: "/Button.tsx", new_path: "/Card.tsx" }}
      state="result"
    />
  );
  expect(screen.getByText("Renamed Button.tsx → Card.tsx")).toBeDefined();
});

test("ToolInvocationLabel handles file_manager delete in progress", () => {
  render(
    <ToolInvocationLabel
      toolName="file_manager"
      args={{ command: "delete", path: "/unused.tsx" }}
      state="call"
    />
  );
  expect(screen.getByText("Deleting unused.tsx")).toBeDefined();
});

test("ToolInvocationLabel falls back gracefully for unknown tool", () => {
  render(
    <ToolInvocationLabel
      toolName="mystery_tool"
      args={{}}
      state="call"
    />
  );
  expect(screen.getByText("Updating files")).toBeDefined();
});
