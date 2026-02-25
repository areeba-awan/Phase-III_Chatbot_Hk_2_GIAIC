# Data Model: AI Chatbot Integration

**Feature**: 003-ai-chatbot-cohere  
**Date**: 2026-02-19  
**Extends**: Existing Task and User models from Phase-II

---

## New Entities

### Conversation

Represents a chat session between user and AI chatbot.

**Fields**:
- `id`: int (primary key, auto-increment)
- `conversation_id`: str (UUID, unique, indexed) - Client-side generatable
- `user_id`: str (foreign key → users.id, indexed) - Owner isolation
- `created_at`: datetime (UTC) - Session start time
- `updated_at`: datetime (UTC) - Last message time

**Relationships**:
- Many-to-One: User → Conversations
- One-to-Many: Conversation → Messages

**Validation Rules**:
- conversation_id MUST be valid UUID format
- user_id MUST reference existing authenticated user
- Conversation MUST belong to exactly one user
- Timestamps MUST be UTC

**Example**:
```json
{
  "id": 1,
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "user_123",
  "created_at": "2026-02-19T10:00:00Z",
  "updated_at": "2026-02-19T10:05:00Z"
}
```

---

### Message

Represents individual chat message within a conversation.

**Fields**:
- `id`: int (primary key, auto-increment)
- `conversation_id`: str (UUID, foreign key → conversations.conversation_id, indexed)
- `role`: str (enum: 'user' | 'assistant') - Message sender type
- `content`: text (min 1 char, max 10000 chars) - Message content
- `timestamp`: datetime (UTC) - Message creation time

**Relationships**:
- Many-to-One: Conversation → Messages

**Validation Rules**:
- conversation_id MUST reference existing conversation
- role MUST be either 'user' or 'assistant'
- content MUST NOT be empty or null
- content MUST be sanitized (no HTML/script tags)
- Message inherits user isolation from parent conversation

**Example**:
```json
{
  "id": 1,
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "role": "user",
  "content": "Add a task to review pull requests by Friday",
  "timestamp": "2026-02-19T10:00:00Z"
}
```

---

## Existing Entities (Extended)

### User (No Changes)

Existing Phase-II User model - no modifications required.

**Fields**: id, email, name, hashed_password, created_at

**New Relationships**:
- One-to-Many: User → Conversations (new)
- One-to-Many: User → Messages (through conversations)

---

### Task (No Changes)

Existing Phase-II Task model - no modifications required. AI operations work with existing structure.

**Fields**: id, user_id, title, description, completed, created_at, updated_at

**AI Operations**:
- All task operations MUST validate user ownership
- AI MUST NOT hallucinate task IDs
- AI MUST use existing task endpoints via MCP tools

---

## Database Schema (SQL)

```sql
-- Conversations table
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    conversation_id UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_conversations_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- Index for fast user lookup
CREATE INDEX idx_conversations_user_id ON conversations(user_id);

-- Index for conversation lookup
CREATE INDEX idx_conversations_conversation_id ON conversations(conversation_id);

-- Messages table
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    conversation_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_messages_conversation
        FOREIGN KEY (conversation_id)
        REFERENCES conversations(conversation_id)
        ON DELETE CASCADE
);

-- Index for fast conversation history retrieval
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);

-- Composite index for ordered retrieval
CREATE INDEX idx_messages_conversation_timestamp 
ON messages(conversation_id, timestamp DESC);

-- Trigger to update updated_at on conversation update
CREATE OR REPLACE FUNCTION update_conversation_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_conversation_timestamp
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_conversation_updated_at();
```

---

## Entity Relationships Diagram

```
┌─────────────┐
│    User     │
│             │
│ - id        │
│ - email     │
│ - name      │
│ - password  │
└──────┬──────┘
       │
       │ 1:N
       │
       ▼
┌─────────────┐         ┌─────────────┐
│ Conversation│         │    Task     │
│             │         │             │
│ - id        │         │ - id        │
│ - conv_id   │         │ - user_id   │
│ - user_id   │         │ - title     │
│ - created   │         │ - desc      │
│ - updated   │         │ - completed │
└──────┬──────┘         │ - created   │
       │                │ - updated   │
       │ 1:N            └─────────────┘
       │
       ▼
┌─────────────┐
│   Message   │
│             │
│ - id        │
│ - conv_id   │
│ - role      │
│ - content   │
│ - timestamp │
└─────────────┘
```

---

## Validation Rules Summary

### Conversation Validation
- ✅ conversation_id is valid UUID
- ✅ user_id references existing user
- ✅ created_at ≤ updated_at
- ✅ User isolation enforced (user can only access own conversations)

### Message Validation
- ✅ conversation_id exists in conversations table
- ✅ role is 'user' or 'assistant'
- ✅ content length: 1 ≤ len ≤ 10000
- ✅ content sanitized (no HTML/script tags)
- ✅ timestamp is UTC
- ✅ User isolation inherited from conversation

### AI Operation Validation
- ✅ JWT authentication required before any operation
- ✅ user_id extracted from validated JWT
- ✅ Task operations validate ownership
- ✅ No cross-user data access possible
- ✅ Task IDs validated against database (no hallucination)

---

## Query Patterns

### Get Conversation History (Ordered)
```sql
SELECT m.id, m.role, m.content, m.timestamp
FROM messages m
JOIN conversations c ON m.conversation_id = c.conversation_id
WHERE c.user_id = :user_id
  AND c.conversation_id = :conversation_id
ORDER BY m.timestamp ASC;
```

### Get Recent Conversations for User
```sql
SELECT c.conversation_id, c.created_at, c.updated_at, 
       (SELECT content FROM messages 
        WHERE conversation_id = c.conversation_id 
        ORDER BY timestamp DESC LIMIT 1) as last_message
FROM conversations c
WHERE c.user_id = :user_id
ORDER BY c.updated_at DESC
LIMIT 20;
```

### Create New Conversation
```sql
INSERT INTO conversations (conversation_id, user_id, created_at, updated_at)
VALUES (:conversation_id, :user_id, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
RETURNING *;
```

### Save Message
```sql
INSERT INTO messages (conversation_id, role, content, timestamp)
VALUES (:conversation_id, :role, :content, CURRENT_TIMESTAMP)
RETURNING *;
```

---

## Migration Strategy

**Phase**: Post-Phase-II (after task system stable)

**Steps**:
1. Create conversations table with indexes
2. Create messages table with indexes
3. Create trigger for updated_at
4. Test with sample data
5. Deploy to production
6. Monitor query performance

**Rollback**:
- Drop messages table
- Drop conversations table
- No data loss to existing Task/User entities

---

## Data Retention Policy

**Default**: Retain all conversation history indefinitely (MVP)

**Future Considerations**:
- Archive conversations older than 90 days
- Allow user-initiated conversation deletion
- Implement conversation export feature
- GDPR compliance for data deletion requests

---

**Data Model Complete**: Yes  
**Ready for Contracts**: Yes
