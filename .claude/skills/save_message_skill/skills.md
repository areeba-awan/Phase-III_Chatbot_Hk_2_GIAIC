# save_message_skill

Stores messages in database.

## When to Use
- After each AI-user exchange
- When conversation needs persistence

## How to Use
1. Extract message content, role (user/assistant)
2. Get current conversation_id
3. Call save_message MCP tool

## Example
**User:** "Add a task"
→ Save user message, then save assistant response
