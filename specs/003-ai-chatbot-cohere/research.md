# Research: AI Chatbot Integration with Cohere

**Feature**: 003-ai-chatbot-cohere  
**Date**: 2026-02-19  
**Purpose**: Resolve all NEEDS CLARIFICATION items and establish technical foundations

---

## Decision 1: Cohere API Integration with OpenAI Agents SDK

**What was chosen**: Use Cohere's API through OpenAI Agents SDK with compatible endpoint configuration

**Rationale**: 
- Cohere provides excellent natural language understanding for task-oriented conversations
- OpenAI Agents SDK supports alternative providers through base_url configuration
- Cohere's tool calling capabilities align with MCP tool skills pattern
- Temperature control (0.3-0.5) ensures deterministic task operations

**Alternatives considered**:
- Direct Cohere SDK: More control but loses agent orchestration benefits
- Gemini API: Already in use but Cohere offers better tool calling for structured tasks
- Custom NLU pipeline: Over-engineered for this use case

**Implementation**:
```python
from openai import AsyncOpenAI

client = AsyncOpenAI(
    api_key=os.getenv("COHERE_API_KEY"),
    base_url="https://api.cohere.com/compatibility/v1"
)
```

---

## Decision 2: Conversation History Persistence Schema

**What was chosen**: Two-table schema (conversations, messages) with UUID conversation_id

**Rationale**:
- UUID conversation_id enables client-side generation without round-trip
- Separate tables allow efficient querying of recent messages
- Indexes on user_id and conversation_id ensure fast history retrieval
- Aligns with existing Task model patterns (user isolation)

**Schema**:
```sql
CREATE TABLE conversations (
    id SERIAL PRIMARY KEY,
    conversation_id UUID UNIQUE NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    conversation_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(conversation_id)
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
```

**Data Retention**: Keep all conversation history (no automatic deletion for MVP)

---

## Decision 3: Intent Detection Pattern

**What was chosen**: Cohere-powered agent with structured tool definitions

**Rationale**:
- Agent SDK handles intent classification automatically
- Tool definitions serve as implicit intent schema
- No separate classification step needed (reduces latency)
- Entity extraction happens during tool argument parsing

**Intent Types**:
- `add_task`: Create new task from natural language
- `list_tasks`: Retrieve tasks with optional filter
- `complete_task`: Mark task as done
- `delete_task`: Remove task permanently
- `update_task`: Modify task title/description

**Disambiguation Strategy**:
- If task title ambiguous → ask clarifying question
- If task ID invalid → return error with available options
- If intent unclear → prompt user to rephrase

---

## Decision 4: Security Best Practices for AI Chatbot

**What was chosen**: Multi-layer security with session validation, input sanitization, rate limiting

**Session Validation**:
- JWT verification before ANY chat processing
- Extract user_id from token for all operations
- Reject requests without valid authentication

**Input Sanitization**:
- Max message length: 1000 characters
- Strip HTML/script tags from user input
- Validate conversation_id format (UUID)

**Rate Limiting**:
- 60 requests per minute per user (prevent abuse)
- 1000 requests per day per user (cost control)
- Return 429 Too Many Requests with retry-after header

**Prompt Security**:
- System prompt injected before user message
- Instructions to never reveal API keys or internal logic
- Output validation before returning to user

---

## Decision 5: Error Handling Strategy

**What was chosen**: Structured JSON error responses with graceful degradation

**Error Types**:
```python
{
    "success": False,
    "message": "Human-readable error message",
    "error": {
        "code": "ERROR_CODE",
        "details": {}  # Optional additional context
    }
}
```

**Error Codes**:
- `INVALID_TASK_ID`: Task doesn't exist or user lacks permission
- `UNAUTHORIZED`: Missing or invalid JWT
- `VALIDATION_ERROR`: Input validation failed
- `COHERE_API_ERROR`: External AI service failure
- `DATABASE_ERROR`: Persistence layer failure
- `RATE_LIMITED`: Too many requests

**Graceful Degradation**:
- Cohere API failure → "AI service temporarily unavailable, please try again"
- Database timeout → "Unable to save conversation, but your task was processed"
- Invalid input → Clear guidance on what went wrong and how to fix

---

## Decision 6: Temperature and Response Control

**What was chosen**: Temperature 0.3-0.5 for task operations, 0.7 for casual conversation

**Rationale**:
- Low temperature (0.3) for task CRUD operations (deterministic)
- Medium temperature (0.5) for general chat (balanced)
- Higher temperature (0.7) only for creative responses (not used in MVP)

**Implementation**:
```python
# Task operations
response = await client.chat.completions.create(
    model="command-r-plus",
    messages=messages,
    temperature=0.3,
    tools=tool_definitions
)

# Casual conversation (if needed)
response = await client.chat.completions.create(
    model="command-r-plus",
    messages=messages,
    temperature=0.5
)
```

---

## Decision 7: MCP Tool Implementation Pattern

**What was chosen**: Direct backend service calls wrapped in tool definitions

**Pattern**:
```python
@agent.tool
async def add_task(title: str, description: str = None) -> dict:
    """Add a new task for the authenticated user."""
    # Get user_id from authenticated context
    user_id = get_current_user_id()
    
    # Call existing task service
    task = await task_service.create_task(
        user_id=user_id,
        title=title,
        description=description
    )
    
    return {
        "success": True,
        "message": "Task added successfully",
        "data": task.dict()
    }
```

**Key Rules**:
- Never fabricate task IDs (always from DB)
- Never access cross-user data (always filter by user_id)
- Always return structured JSON responses
- Handle all exceptions gracefully

---

## All NEEDS CLARIFICATION Resolved

✅ Cohere API integration approach
✅ Conversation history schema
✅ Intent detection pattern
✅ Security best practices
✅ Error handling strategy
✅ Temperature settings
✅ MCP tool implementation pattern

**Research Complete**: Yes  
**Ready for Phase 1**: Yes
