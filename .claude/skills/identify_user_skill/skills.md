# identify_user_skill

Extract authenticated user ID.

## When to Use
- Before any user-specific operation
- When creating/listing tasks

## How to Use
1. Get current user from auth context/JWT
2. Extract user_id
3. Pass to MCP tools

## Example
**Any task operation:**
→ Get user_id from token → pass to add_task, list_tasks, etc.
