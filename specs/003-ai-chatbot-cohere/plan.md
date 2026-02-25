# Implementation Plan: AI Chatbot Integration with Cohere

**Branch**: `003-ai-chatbot-cohere` | **Date**: 2026-02-19 | **Spec**: [specs/003-ai-chatbot-cohere/spec.md](../spec.md)
**Input**: AI Chatbot integration with Cohere API using OpenAI Agents SDK for natural language task management

## Summary

Integrate an AI-powered chatbot into the existing Todo application using Cohere API and OpenAI Agents SDK. The chatbot will enable users to create, list, complete, delete, and update tasks through natural language conversations while maintaining all Phase-II security guarantees (JWT authentication, user isolation, backend-mediated AI).

## Technical Context

**Language/Version**: Python 3.11 (Backend), TypeScript/JavaScript (Frontend)
**Primary Dependencies**: OpenAI Agents SDK, Cohere SDK, FastAPI, Next.js, Better Auth
**Storage**: Neon Serverless PostgreSQL (tasks + conversation history)
**Testing**: pytest (backend), Jest/React Testing Library (frontend)
**Target Platform**: Web application (desktop + mobile responsive)
**Project Type**: Web application with separate frontend/backend
**Performance Goals**: p95 latency <3 seconds for chat responses, support 100 concurrent users
**Constraints**: API keys never exposed to frontend, all AI operations authenticated, user-scoped data access only
**Scale/Scope**: Single chatbot agent with 5 MCP tool skills, conversation history persistence

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

✅ **Sequential Process Adherence**: All work follows Constitution → Specs → Plan → Tasks → Implement order
✅ **Process Integrity**: No step skips or overrides a previous step
✅ **No Manual Coding**: All implementation must be generated via Claude Code
✅ **Spec-First Changes**: Changes done at spec level first, not in plan, tasks, or code
✅ **Phase Boundaries**: Respects Phase-II scope (multi-user Todo, FastAPI, PostgreSQL, Better Auth) + Phase-III (AI Chatbot with Cohere)
✅ **Authentication Requirements**: All API endpoints require JWT authentication via Better Auth
✅ **Data Persistence**: All task data AND conversation history stored in Neon PostgreSQL, no in-memory/file-based persistence
✅ **Spec Documentation**: All features documented in specs/overview.md, specs/features/*, specs/api/*, specs/database/schema.md
✅ **Agent Constraints**: No feature invention, no auth bypass, no security rule relaxation
✅ **AI Security**: Frontend NEVER calls Cohere directly, API keys NEVER exposed, AI NEVER hallucinates task IDs
✅ **MCP Tool Skills**: AI operations use MCP tools (add_task, list_tasks, complete_task, delete_task, update_task, save_message, load_history, conversation_id, identify_user, user_info)
✅ **AI Response Rules**: AI validates user session, responds in friendly tone, provides confirmations, asks for clarification when intent unclear

**GATE STATUS**: ✅ PASS - All constitution principles satisfied

## Project Structure

### Documentation (this feature)

```text
specs/003-ai-chatbot-cohere/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── chat-api.yaml    # POST /api/chat OpenAPI spec
│   └── mcp-tools.yaml   # MCP tool definitions
└── tasks.md             # Phase 2 output (/sp.tasks command)
```

### Source Code (repository root)

```text
backend/
├── ai/
│   ├── agent.py         # Cohere agent configuration
│   ├── tools.py         # MCP tool implementations
│   └── config.py        # AI configuration (temperature, etc.)
├── services/
│   ├── chat_service.py  # Chat business logic
│   └── conversation_service.py  # Conversation history management
├── controllers/
│   └── chat_controller.py  # POST /api/chat endpoint handler
├── routes/
│   └── chat.py          # Chat router
├── models/
│   └── conversation.py  # Conversation & Message models
└── routes/
    └── tasks.py         # Existing task endpoints (used by tools)

frontend/
├── components/
│   ├── ChatbotIcon.tsx      # Floating button
│   ├── ChatModal.tsx        # Chat interface
│   ├── MessageList.tsx      # Message display
│   └── MessageInput.tsx     # Input field
└── services/
    └── chatApi.ts       # POST /api/chat client
```

**Structure Decision**: Web application structure (Option 2) with clear separation between AI logic, services, controllers, and routes. Frontend components modular for chatbot UI.

## Complexity Tracking

No constitution violations. All complexity justified by Phase-III requirements.

---

## Phase 0: Research & Technical Decisions

### Research Tasks

1. **Research Cohere API integration with OpenAI Agents SDK**
   - Cohere endpoint compatibility with OpenAI SDK
   - Tool calling capabilities and limitations
   - Best practices for structured outputs

2. **Research conversation history persistence patterns**
   - Database schema for conversations and messages
   - Indexing strategies for fast history retrieval
   - Data retention policies

3. **Research intent detection patterns for task management**
   - Natural language understanding approaches
   - Entity extraction for task IDs and titles
   - Disambiguation strategies

4. **Research security best practices for AI chatbots**
   - Session validation patterns
   - Input sanitization for AI prompts
   - Rate limiting for chat endpoints

---

## Phase 1: Design & Architecture

### Data Model (data-model.md)

**New Entities:**

1. **Conversation**
   - id: int (primary key)
   - conversation_id: str (UUID, unique index)
   - user_id: str (foreign key → users, indexed)
   - created_at: datetime
   - updated_at: datetime

2. **Message**
   - id: int (primary key)
   - conversation_id: str (foreign key → conversations, indexed)
   - role: str (enum: 'user', 'assistant')
   - content: text
   - timestamp: datetime

**Relationships:**
- User (1) → (many) Conversations
- Conversation (1) → (many) Messages
- User (1) → (many) Tasks (existing)

**Validation Rules:**
- conversation_id MUST be unique UUID
- user_id MUST reference valid authenticated user
- role MUST be 'user' or 'assistant'
- content MUST NOT be empty
- All queries MUST filter by user_id for isolation

### API Contracts (contracts/)

**POST /api/chat**

```yaml
openapi: 3.0.0
info:
  title: Chat API
  description: AI chatbot endpoint for natural language task management
  version: 1.0.0

paths:
  /api/chat:
    post:
      summary: Send message to AI chatbot
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                message:
                  type: string
                  minLength: 1
                  maxLength: 1000
                conversation_id:
                  type: string
                  format: uuid
                  description: Optional - creates new if not provided
      responses:
        '200':
          description: Successful chat response
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  message:
                    type: string
                  data:
                    type: object
                    properties:
                      response:
                        type: string
                      conversation_id:
                        type: string
                      task_action:
                        type: string
                        enum: [created, listed, completed, deleted, updated, none]
        '401':
          description: Unauthorized - Invalid or missing JWT
        '422':
          description: Validation error
        '500':
          description: Server error (Cohere API failure, DB error)
```

### MCP Tool Definitions

**add_task**
- Input: title (str), description (str | None)
- Output: TaskResponse (id, title, description, completed, created_at)
- Auth: JWT required, user_id extracted from token

**list_tasks**
- Input: filter (str: 'all' | 'pending' | 'completed')
- Output: List[TaskResponse]
- Auth: JWT required, user_id extracted from token

**complete_task**
- Input: task_id (int)
- Output: TaskResponse
- Auth: JWT required, validates task ownership

**delete_task**
- Input: task_id (int)
- Output: None (204 No Content)
- Auth: JWT required, validates task ownership

**update_task**
- Input: task_id (int), title (str | None), description (str | None)
- Output: TaskResponse
- Auth: JWT required, validates task ownership

### Quickstart Guide (quickstart.md)

**Setup Steps:**

1. Install dependencies:
   ```bash
   pip install openai agents-sdk cohere python-dotenv
   ```

2. Add environment variables to `.env`:
   ```
   COHERE_API_KEY=your_cohere_key_here
   BETTER_AUTH_SECRET=your_auth_secret
   NEON_DATABASE_URL=postgresql://...
   ```

3. Run database migrations for conversation tables

4. Start backend server

5. Test chatbot endpoint with authenticated session

---

## Phase 2: Implementation Tasks Overview

Tasks will be generated by `/sp.tasks` command and will include:

1. **Setup Phase**: Install dependencies, add env vars
2. **Infrastructure Phase**: Create models, services, agent configuration
3. **Tool Implementation**: Implement 5 MCP tools (add_task, list_tasks, complete_task, delete_task, update_task)
4. **Chat Endpoint**: Create POST /api/chat with auth validation
5. **Conversation Persistence**: Implement save_message, load_history
6. **Frontend UI**: ChatbotIcon, ChatModal, MessageList, MessageInput components
7. **Frontend Service**: chatApi.ts for backend communication
8. **Testing Phase**: Unit tests, integration tests, E2E tests
9. **Security Hardening**: Input sanitization, rate limiting, error handling

---

## Constitution Check (Post-Design)

*Re-evaluation after Phase 1 design completion*

✅ All research questions resolved in research.md
✅ Data model includes user_id isolation for all entities
✅ API contracts enforce JWT authentication
✅ MCP tools validate user session before execution
✅ Conversation history persisted with user scoping
✅ No API key exposure in frontend contracts
✅ Error handling covers all failure modes from spec

**GATE STATUS**: ✅ PASS - Design aligns with constitution

---

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Execute tasks in priority order (P1 → P2 → P3)
3. Validate each user story independently before proceeding
4. Create PHR after task completion

**Plan Ready**: Yes
**Artifacts Generated**: research.md, data-model.md, contracts/, quickstart.md
**Next Command**: `/sp.tasks`
