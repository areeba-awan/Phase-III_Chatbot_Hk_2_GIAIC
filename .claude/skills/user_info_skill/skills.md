# user_info_skill

Respond when user asks about their identity.

## When to Use
- User asks: "mera email kya hai?"
- User asks: "main kaun hoon?"
- User requests account info

## How to Use
1. Get current user from auth context
2. Return email/name from user object

## Example
**User:** "Mera email kya hai?"
→ Return: "Aapka email hai: user@example.com"

**User:** "Main kaun hoon?"
→ Return: "Aap [name] hain, email: [email]"
