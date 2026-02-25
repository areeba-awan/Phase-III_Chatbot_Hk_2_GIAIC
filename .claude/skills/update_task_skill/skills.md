# update_task_skill

Updates task using MCP update_task tool.

## When to Use
- User says change/update/rename/edit

## How to Use
1. Extract task ID or title from user input
2. Extract new title and/or description
3. Call `update_task` MCP tool

## Example
**User:** "Rename task 5 to Review docs"
→ task_id: 5, new_title: "Review docs"

**User:** "Edit the dentist task to say 4pm instead"
→ Find task by title, update description
