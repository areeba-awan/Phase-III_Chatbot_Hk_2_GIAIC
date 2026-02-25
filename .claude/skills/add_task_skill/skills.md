# add_task_skill

Creates a task using MCP add_task tool.

## When to Use
- User wants to create or remember something

## How to Use
1. Extract title (required) and optional description from user input
2. Call `add_task` MCP tool

## Parameters
- `title` (required): Task title (1-200 characters)
- `description` (optional): Additional details

## Example
**User:** "Add a task to review PRs by Friday"
→ title: "Review PRs by Friday"
→ description: null
