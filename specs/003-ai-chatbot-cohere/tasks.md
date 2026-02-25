# Tasks: AI Chatbot Integration with Cohere

**Input**: Design documents from `/specs/003-ai-chatbot-cohere/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/
**Constitution Compliance**: All tasks MUST comply with project constitution v2.0.0 (Phase-III AI Chatbot)

**Tests**: Tests are OPTIONAL - not explicitly requested in spec. Focus on implementation tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**AI Chatbot Rules**:
- AI operations MUST use MCP tool skills (add_task, list_tasks, complete_task, delete_task, update_task)
- Conversation history MUST be persisted with conversation_id
- AI MUST validate user session before any task operation
- Frontend MUST NOT call Cohere API directly

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/` at repository root
- **Frontend**: `frontend/` at repository root
- Paths are absolute from repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Install Python dependencies: openai, agents-sdk, cohere, python-dotenv, httpx in backend/requirements.txt
- [X] T002 [P] Add environment variables to backend/.env: COHERE_API_KEY, COHERE_MODEL, COHERE_TEMPERATURE
- [X] T003 [P] Create backend folder structure: backend/ai/, backend/services/, backend/controllers/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Create Conversation and Message models in backend/models/conversation.py with SQLModel
- [X] T005 [P] Create database migration script for conversations and messages tables in backend/migrations/
- [X] T006 [P] Create AI configuration class in backend/ai/config.py with Cohere settings
- [X] T007 [P] Create conversation service in backend/services/conversation_service.py for history management
- [ ] T008 Setup error handling utilities in backend/utils/errors.py with structured error responses
- [ ] T009 [P] Verify database tables created successfully with test query

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Natural Language Task Creation (Priority: P1) 🎯 MVP

**Goal**: Enable users to create tasks by telling the chatbot in natural language

**Independent Test**: User can say "Add a task to call dentist tomorrow at 3pm" and see task created with correct title and description

### Implementation for User Story 1

- [ ] T010 [P] [US1] Create Cohere agent configuration in backend/ai/agent.py with tool calling enabled
- [ ] T011 [P] [US1] Implement add_task MCP tool in backend/ai/tools.py with title and description parameters
- [ ] T012 [US1] Create chat controller in backend/controllers/chat_controller.py with process_message method
- [ ] T013 [US1] Create chat router in backend/routes/chat.py with POST /api/chat endpoint
- [ ] T014 [US1] Implement intent detection for add_task in agent system prompt
- [ ] T015 [US1] Add request/response schemas in backend/schemas.py: ChatRequest, ChatResponse
- [ ] T016 [US1] Register chat router in backend/main.py under /api/chat prefix
- [ ] T017 [US1] Test task creation via chatbot with curl command

**Checkpoint**: At this point, User Story 1 should be fully functional - users can create tasks via natural language

---

## Phase 4: User Story 2 - Natural Language Task Listing (Priority: P1) 🎯 MVP

**Goal**: Enable users to retrieve and view their tasks conversationally

**Independent Test**: User can say "Show my tasks" and see a numbered list of their tasks with completion status

### Implementation for User Story 2

- [ ] T018 [P] [US2] Implement list_tasks MCP tool in backend/ai/tools.py with filter parameter (all/pending/completed)
- [ ] T019 [US2] Implement intent detection for list_tasks in agent system prompt
- [ ] T020 [US2] Add response formatting for task lists in chat controller (numbered list, status markers)
- [ ] T021 [US2] Handle empty task list case with friendly message
- [ ] T022 [US2] Test task listing with various filters via chatbot

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - core MVP complete!

---

## Phase 5: User Story 3 - Natural Language Task Completion (Priority: P2)

**Goal**: Enable users to mark tasks complete through conversation

**Independent Test**: User can say "Mark task 3 as done" or "I finished reviewing the docs" and see task marked complete

### Implementation for User Story 3

- [ ] T023 [P] [US3] Implement complete_task MCP tool in backend/ai/tools.py with task_id parameter
- [ ] T024 [US3] Implement intent detection for complete_task in agent system prompt
- [ ] T025 [US3] Add task ID extraction from natural language in chat service
- [ ] T026 [US3] Handle invalid task ID with clear error message
- [ ] T027 [US3] Test task completion via chatbot with valid and invalid IDs

**Checkpoint**: At this point, User Stories 1, 2, AND 3 should all work independently

---

## Phase 6: User Story 4 - Natural Language Task Deletion (Priority: P2)

**Goal**: Enable users to remove tasks conversationally

**Independent Test**: User can say "Delete task 5" or "Remove the buy milk task" and see task deleted with confirmation

### Implementation for User Story 4

- [ ] T028 [P] [US4] Implement delete_task MCP tool in backend/ai/tools.py with task_id parameter
- [ ] T029 [US4] Implement intent detection for delete_task in agent system prompt
- [ ] T030 [US4] Add confirmation step before deletion (optional, based on user preference)
- [ ] T031 [US4] Handle invalid task ID with clear error message
- [ ] T032 [US4] Test task deletion via chatbot with valid and invalid IDs

**Checkpoint**: At this point, User Stories 1-4 should all work independently

---

## Phase 7: User Story 5 - Natural Language Task Update (Priority: P3)

**Goal**: Enable users to modify task titles and descriptions through conversation

**Independent Test**: User can say "Rename task 2 to Review PRs by EOD" and see task updated

### Implementation for User Story 5

- [ ] T033 [P] [US5] Implement update_task MCP tool in backend/ai/tools.py with task_id, title, description parameters
- [ ] T034 [US5] Implement intent detection for update_task in agent system prompt
- [ ] T035 [US5] Add entity extraction for new title/description from natural language
- [ ] T036 [US5] Handle partial updates (only title or only description)
- [ ] T037 [US5] Test task update via chatbot with various update scenarios

**Checkpoint**: All 5 task operation user stories should now be independently functional

---

## Phase 8: User Story 6 - Conversational Chat Interface (Priority: P1) 🎯 MVP

**Goal**: Provide floating chatbot UI for user interaction

**Independent Test**: User can click floating icon, open chat modal, send messages, see conversation history and AI responses

### Implementation for User Story 6

- [ ] T038 [P] [US6] Create ChatbotIcon component in frontend/components/ChatbotIcon.tsx with floating button
- [ ] T039 [P] [US6] Create ChatModal component in frontend/components/ChatModal.tsx with message display
- [ ] T040 [P] [US6] Create MessageList component in frontend/components/MessageList.tsx for rendering messages
- [ ] T041 [P] [US6] Create MessageInput component in frontend/components/MessageInput.tsx with send button
- [ ] T042 [US6] Create chatApi service in frontend/services/chatApi.ts for POST /api/chat calls
- [ ] T043 [US6] Implement conversation history loading in ChatModal on open
- [ ] T044 [US6] Add loading state indicator (spinner) while waiting for AI response
- [ ] T045 [US6] Style chat modal with Tailwind CSS (responsive, accessible)
- [ ] T046 [US6] Integrate chatbot icon into main layout (bottom-right corner)
- [ ] T047 [US6] Test full chat flow: open → send → receive → history persistence

**Checkpoint**: Full chat interface complete - users can interact with AI chatbot from frontend

---

## Phase 9: Conversation History & Context (Priority: P2)

**Goal**: Persist and load conversation history for context-aware responses

**Independent Test**: User can close and reopen chat to see previous conversation history

### Implementation for Conversation History

- [ ] T048 [P] Implement save_message MCP tool in backend/ai/tools.py for persisting messages
- [ ] T049 [P] Implement load_history MCP tool in backend/ai/tools.py for retrieving conversation
- [ ] T050 [P] Implement conversation_id management tool for session tracking
- [ ] T051 Integrate save_message into chat controller after each user message
- [ ] T052 Integrate save_message into chat controller after each AI response
- [ ] T053 Load conversation history at start of chat session in chat controller
- [ ] T054 Pass conversation context to Cohere agent for multi-turn conversations
- [ ] T055 Test conversation persistence across page refreshes

---

## Phase 10: Security Hardening (Priority: P1)

**Goal**: Ensure all security rules from constitution are enforced

**Independent Test**: Unauthorized requests fail, API keys not exposed, user isolation enforced

### Implementation for Security

- [ ] T056 [P] Add JWT validation middleware in backend/routes/chat.py before processing
- [ ] T057 [P] Add input sanitization for message content (max length, strip HTML/scripts)
- [ ] T058 [P] Implement rate limiting for chat endpoint (60 req/min, 1000 req/day)
- [ ] T059 Verify user_id extracted from JWT for all task operations
- [ ] T060 Verify no API keys logged or exposed in error messages
- [ ] T061 Test unauthorized access attempts (no token, invalid token)
- [ ] T062 Test cross-user data access attempts (should all fail)

---

## Phase 11: Error Handling (Priority: P2)

**Goal**: Graceful error handling for all failure modes

**Independent Test**: All errors return structured JSON with helpful messages

### Implementation for Error Handling

- [ ] T063 [P] Add error handler for invalid task ID in all MCP tools
- [ ] T064 [P] Add error handler for empty task list (friendly message)
- [ ] T065 [P] Add error handler for Cohere API failures (retry logic, fallback message)
- [ ] T066 [P] Add error handler for database timeouts (graceful degradation)
- [ ] T067 [P] Add error handler for tool execution failures
- [ ] T068 Implement structured error response format: { success: false, message, error: { code, details } }
- [ ] T069 Test all error scenarios with expected responses

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements and validation

- [ ] T070 [P] Add logging for chat operations in backend/utils/logger.py
- [ ] T071 [P] Update API documentation in /docs or README.md
- [ ] T072 [P] Add TypeScript types for chat requests/responses in frontend/types/chat.ts
- [ ] T073 Code cleanup and refactoring (remove duplicates, improve naming)
- [ ] T074 Performance optimization (database query optimization, caching if needed)
- [ ] T075 Verify constitution compliance (all 12 principles from plan.md)
- [ ] T076 Test end-to-end flow: login → chat → create task → list → complete → delete → update
- [ ] T077 Test with multiple concurrent users (verify isolation)
- [ ] T078 Verify conversation history persists correctly
- [ ] T079 Security audit (check for API key exposure, auth bypass attempts)
- [ ] T080 Final validation against success criteria from spec.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Stories (Phases 3-8)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Conversation History (Phase 9)**: Depends on Phase 3-8 (needs tools working)
- **Security (Phase 10)**: Can run parallel with Phase 9
- **Error Handling (Phase 11)**: Depends on all user stories complete
- **Polish (Phase 12)**: Depends on all previous phases

### User Story Dependencies

- **User Story 1 (P1) - Task Creation**: Can start after Foundational (Phase 2) - No dependencies
- **User Story 2 (P1) - Task Listing**: Can start after Foundational - No dependencies
- **User Story 3 (P2) - Task Completion**: Can start after Foundational - No dependencies
- **User Story 4 (P2) - Task Deletion**: Can start after Foundational - No dependencies
- **User Story 5 (P3) - Task Update**: Can start after Foundational - No dependencies
- **User Story 6 (P1) - Chat Interface**: Can start after Foundational - Independent of US1-5

### Within Each User Story

- Models before services (if applicable)
- Services before endpoints/controllers
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T001-T003)
- All Foundational tasks marked [P] can run in parallel (T004-T009)
- Once Foundational completes:
  - Developer A: User Story 1 (T010-T017)
  - Developer B: User Story 2 (T018-T022)
  - Developer C: User Story 6 - Frontend (T038-T047)
- All conversation history tools marked [P] can run in parallel (T048-T050)
- All security tasks marked [P] can run in parallel (T056-T058)
- All error handling tasks marked [P] can run in parallel (T063-T067)

---

## Parallel Execution Examples

### Example 1: Setup Phase

```bash
# Launch all setup tasks together:
Task: "Install Python dependencies"
Task: "Add environment variables to .env"
Task: "Create backend folder structure"
```

### Example 2: Foundational Phase

```bash
# Launch all foundational tasks together:
Task: "Create Conversation and Message models"
Task: "Create database migration script"
Task: "Create AI configuration class"
Task: "Create conversation service"
Task: "Verify database tables created"
```

### Example 3: User Story 1 (Task Creation)

```bash
# Launch model and agent setup together:
Task: "Create Cohere agent configuration"
Task: "Implement add_task MCP tool"

# Then sequentially:
Task: "Create chat controller" (depends on T010, T011)
Task: "Create chat router" (depends on T012)
Task: "Implement intent detection" (depends on T010)
```

### Example 4: User Story 6 (Chat Interface) - Full Parallel

```bash
# Launch all frontend components together:
Task: "Create ChatbotIcon component"
Task: "Create ChatModal component"
Task: "Create MessageList component"
Task: "Create MessageInput component"

# Then:
Task: "Create chatApi service" (can run in parallel with components)
Task: "Implement conversation history loading" (depends on T038-T042)
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 + 6 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1 (add_task)
4. Complete Phase 4: User Story 2 (list_tasks)
5. Complete Phase 8: User Story 6 (Chat Interface)
6. **STOP and VALIDATE**: Test MVP flow - create and list tasks via chatbot
7. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP Part 1!)
3. Add User Story 2 → Test independently → Deploy/Demo (MVP Part 2!)
4. Add User Story 6 → Test independently → Deploy/Demo (Full MVP!)
5. Add User Story 3 → Test independently → Deploy/Demo
6. Add User Story 4 → Test independently → Deploy/Demo
7. Add User Story 5 → Test independently → Deploy/Demo
8. Add Phases 9-12 → Polish and hardening

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Task Creation)
   - Developer B: User Story 2 (Task Listing)
   - Developer C: User Story 6 (Frontend Chat UI)
3. After MVP:
   - Developer A: User Story 3 (Completion)
   - Developer B: User Story 4 (Deletion)
   - Developer C: User Story 5 (Update)
4. Team together: Phases 9-12 (History, Security, Error Handling, Polish)

---

## Task Summary

**Total Tasks**: 80

**By Phase**:
- Phase 1 (Setup): 3 tasks
- Phase 2 (Foundational): 6 tasks
- Phase 3 (US1 - Task Creation): 8 tasks
- Phase 4 (US2 - Task Listing): 5 tasks
- Phase 5 (US3 - Task Completion): 5 tasks
- Phase 6 (US4 - Task Deletion): 5 tasks
- Phase 7 (US5 - Task Update): 5 tasks
- Phase 8 (US6 - Chat Interface): 10 tasks
- Phase 9 (Conversation History): 8 tasks
- Phase 10 (Security): 7 tasks
- Phase 11 (Error Handling): 7 tasks
- Phase 12 (Polish): 11 tasks

**By Priority**:
- P1 (Critical MVP): 30 tasks (Phases 1-4, 8, 10)
- P2 (Important): 25 tasks (Phases 5-6, 9, 11)
- P3 (Nice to Have): 5 tasks (Phase 7)
- Shared/Infrastructure: 20 tasks (Phases 1-2, 12)

**Parallel Opportunities**: 28 tasks marked [P] can run in parallel

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- MVP scope: User Stories 1 + 2 + 6 (Task Creation, Listing, Chat Interface)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
