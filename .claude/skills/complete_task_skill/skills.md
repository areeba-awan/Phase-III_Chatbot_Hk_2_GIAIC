# complete_task_skill

Marks task as complete using MCP complete_task tool.

## When to Use
- User says task is done/completed/finished

## How to Use
1. Extract task ID or title from user input
2. Call `complete_task` MCP tool

## Example
**User:** "Mark task 5 as done"
→ task_id: 5

**User:** "Finished reviewing PRs"
→ Find task by title, then call tool
