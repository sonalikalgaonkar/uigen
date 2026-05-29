"use client";

import { Loader2 } from "lucide-react";

function basename(path: string): string {
  return path.split("/").filter(Boolean).pop() ?? path;
}

export function getToolLabel(
  toolName: string,
  args: Record<string, unknown>,
  completed: boolean
): string {
  const file = args.path ? basename(args.path as string) : "…";

  if (toolName === "str_replace_editor") {
    const cmd = args.command as string | undefined;
    switch (cmd) {
      case "create":
        return completed ? `Created ${file}` : `Creating ${file}`;
      case "str_replace":
      case "insert":
        return completed ? `Edited ${file}` : `Editing ${file}`;
      case "view":
        return completed ? `Viewed ${file}` : `Viewing ${file}`;
      case "undo_edit":
        return completed ? `Reverted ${file}` : `Reverting ${file}`;
    }
  }

  if (toolName === "file_manager") {
    const cmd = args.command as string | undefined;
    const newFile = args.new_path ? basename(args.new_path as string) : "…";
    switch (cmd) {
      case "rename":
        return completed
          ? `Renamed ${file} → ${newFile}`
          : `Renaming ${file} → ${newFile}`;
      case "delete":
        return completed ? `Deleted ${file}` : `Deleting ${file}`;
    }
  }

  return completed ? "Updated files" : "Updating files";
}

interface ToolInvocationLabelProps {
  toolName: string;
  args: Record<string, unknown>;
  state: "partial-call" | "call" | "result";
}

export function ToolInvocationLabel({
  toolName,
  args,
  state,
}: ToolInvocationLabelProps) {
  const completed = state === "result";
  const label = getToolLabel(toolName, args, completed);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {completed ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600 flex-shrink-0" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
