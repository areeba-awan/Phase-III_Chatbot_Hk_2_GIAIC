# delete_task_skill

Deletes task using MCP delete_task tool.

## When to Use
- User says delete/remove/cancel

## How to Use
1. Extract task ID or title from user input
2. Call `delete_task` MCP tool

## Example
**User:** "Delete task 5"
→ task_id: 5

**User:** "Remove the dentist appointment task"
→ Find task by title, then call tool
