# list_tasks_skill

Lists tasks using MCP list_tasks tool.

## When to Use
- User asks to show/view tasks

## How to Use
1. Detect filter from user input:
   - `pending` - show incomplete tasks
   - `completed` - show completed tasks
   - `all` - show all tasks (default)
2. Call `list_tasks` MCP tool with filter

## Example
**User:** "Show my pending tasks"
→ filter: "pending"

**User:** "Show completed tasks"
→ filter: "completed"

**User:** "List all tasks"
→ filter: "all"
