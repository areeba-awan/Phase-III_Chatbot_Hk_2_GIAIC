# conversation_id_skill

Ensures conversation continuity.

## When to Use
- Start of each interaction
- When switching contexts

## How to Use
1. Generate or retrieve conversation_id
2. Pass to all message-related MCP tools
3. Maintain across session

## Example
**New chat:** Generate UUID → conversation_id
**Existing chat:** Use stored conversation_id
