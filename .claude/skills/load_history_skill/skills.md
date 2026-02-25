# load_history_skill

Fetches conversation history from database.

## When to Use
- User starts new session
- Context needs restoration
- User references past conversation

## How to Use
1. Get conversation_id
2. Call load_history MCP tool
3. Restore context from returned messages

## Example
**User:** "Continue from yesterday"
→ Load history for conversation_id
