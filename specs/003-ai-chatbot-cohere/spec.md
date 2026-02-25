# Feature Specification: AI Chatbot Integration with Cohere

**Feature Branch**: `001-ai-chatbot-cohere`
**Created**: 2026-02-19
**Status**: Draft
**Input**: Replace Gemini with Cohere API and integrate AI chatbot with backend + frontend
**Constitution Compliance**: v2.0.0 (Phase-III AI Chatbot)

## User Scenarios & Testing

### User Story 1 - Natural Language Task Creation (Priority: P1)

As a user, I want to tell the chatbot what I need to do in natural language, so that tasks are automatically created without manual form filling.

**Why this priority**: This is the core value proposition of the AI chatbot - eliminating friction in task creation through conversational interface.

**Independent Test**: User can say "Add a task to review pull requests by Friday" and see the task appear in their task list with correct title and due date mention.

**Acceptance Scenarios**:

1. **Given** user is authenticated, **When** user says "Add a task to call dentist tomorrow at 3pm", **Then** task is created with title "Call dentist" and description "Tomorrow at 3pm"
2. **Given** user provides vague request, **When** user says "Add something", **Then** chatbot asks for clarification about what task to add
3. **Given** user is authenticated, **When** user says "Remember to buy groceries", **Then** task is created with title "Buy groceries" and confirmation message is shown

---

### User Story 2 - Natural Language Task Listing (Priority: P1)

As a user, I want to ask the chatbot to show my tasks using natural language, so that I can quickly see what I need to do.

**Why this priority**: Users need to retrieve and review their tasks conversationally, with intelligent filtering based on intent.

**Independent Test**: User can say "Show my pending tasks" or "What do I need to do?" and see a numbered list of their incomplete tasks with completed ones clearly marked.

**Acceptance Scenarios**:

1. **Given** user has tasks, **When** user says "Show my tasks", **Then** chatbot displays numbered list of all tasks with completion status
2. **Given** user has pending tasks, **When** user says "What's left to do?", **Then** chatbot shows only incomplete tasks
3. **Given** user has no tasks, **When** user asks to see tasks, **Then** chatbot informs user clearly that no tasks exist yet

---

### User Story 3 - Natural Language Task Completion (Priority: P2)

As a user, I want to tell the chatbot when I've finished a task, so that I can mark tasks complete without clicking checkboxes.

**Why this priority**: Provides hands-free task completion and maintains task list accuracy through conversational updates.

**Independent Test**: User can say "I finished reviewing the docs" or "Mark task 3 as done" and see the task marked complete with confirmation.

**Acceptance Scenarios**:

1. **Given** user has a task titled "Review documentation", **When** user says "I finished reviewing the docs", **Then** that task is marked complete with confirmation
2. **Given** user has tasks, **When** user says "Mark task 2 as complete", **Then** task #2 is marked complete with confirmation
3. **Given** user references non-existent task, **When** user tries to complete invalid task ID, **Then** chatbot returns clear error message

---

### User Story 4 - Natural Language Task Deletion (Priority: P2)

As a user, I want to remove tasks by telling the chatbot, so that I can clean up my task list conversationally.

**Why this priority**: Enables quick task removal without navigating UI, especially useful for obsolete or duplicate tasks.

**Independent Test**: User can say "Delete the dentist appointment task" or "Remove task 5" and see the task removed with confirmation.

**Acceptance Scenarios**:

1. **Given** user has a task, **When** user says "Delete task 3", **Then** task is permanently removed with confirmation
2. **Given** user has task titled "Buy milk", **When** user says "Remove the buy milk task", **Then** that task is deleted with confirmation
3. **Given** user references non-existent task, **When** user tries to delete invalid task ID, **Then** chatbot returns clear error message

---

### User Story 5 - Natural Language Task Update (Priority: P3)

As a user, I want to modify my tasks through conversation, so that I can update titles or descriptions without editing forms.

**Why this priority**: Provides flexible task management for changing requirements or additional details.

**Independent Test**: User can say "Rename task 2 to Review PRs by EOD" or "Update the meeting task to say 3pm instead" and see changes reflected.

**Acceptance Scenarios**:

1. **Given** user has a task, **When** user says "Change task 1 title to Urgent: Review PRs", **Then** task title is updated with confirmation
2. **Given** user has task titled "Meeting", **When** user says "Update the meeting to say 3pm", **Then** task description is updated with confirmation
3. **Given** user references non-existent task, **When** user tries to update invalid task, **Then** chatbot returns clear error message

---

### User Story 6 - Conversational Chat Interface (Priority: P1)

As a user, I want a floating chatbot icon that opens a chat modal, so that I can interact with the AI assistant from anywhere in the app.

**Why this priority**: This is the primary user interface for all AI interactions - must be accessible, intuitive, and responsive.

**Independent Test**: User can click floating icon in bottom-right corner, open chat modal, send messages, see conversation history, and receive AI responses with loading states.

**Acceptance Scenarios**:

1. **Given** user is on any page, **When** user clicks floating chatbot icon, **Then** chat modal opens showing conversation history
2. **Given** chat modal is open, **When** user types a message and sends, **Then** message appears in chat, loading state shows, then AI response appears
3. **Given** user has conversation history, **When** user reopens chat, **Then** previous messages are displayed for context

---

### Edge Cases

- What happens when user references ambiguous task title? → Chatbot asks for clarification
- How does system handle Cohere API failure? → Returns friendly error message, suggests retry
- What happens when user is not authenticated? → Redirects to login or returns 401 error
- How does chatbot handle offensive/inappropriate requests? → Politely declines and redirects to task management
- What happens with very long user messages? → Processes normally, maintains context
- How does system handle concurrent task modifications? → Processes sequentially, maintains data integrity

## Requirements

### Functional Requirements

- **FR-001**: System MUST provide a floating chatbot icon in the bottom-right corner of the UI
- **FR-002**: System MUST open a chat modal when user clicks the chatbot icon
- **FR-003**: System MUST display conversation history when chat modal opens
- **FR-004**: System MUST allow users to send text messages to the chatbot
- **FR-005**: System MUST display loading state indicator while processing user message
- **FR-006**: System MUST detect user intent from natural language (add_task, list_tasks, complete_task, delete_task, update_task)
- **FR-007**: System MUST create tasks when user intent is add_task
- **FR-008**: System MUST list tasks when user intent is list_tasks, with optional filtering by status
- **FR-009**: System MUST mark tasks as complete when user intent is complete_task
- **FR-010**: System MUST delete tasks when user intent is delete_task
- **FR-011**: System MUST update task title or description when user intent is update_task
- **FR-012**: System MUST ask for clarification when user intent is unclear or ambiguous
- **FR-013**: System MUST return structured JSON responses: { success: boolean, message: string, data?: object }
- **FR-014**: System MUST display numbered lists when showing multiple tasks
- **FR-015**: System MUST clearly mark completed tasks differently from pending tasks
- **FR-016**: System MUST inform user clearly when no tasks exist
- **FR-017**: System MUST validate user authentication before any task operation
- **FR-018**: System MUST persist conversation history in database with conversation_id
- **FR-019**: System MUST handle errors gracefully (invalid task ID, unauthorized access, API failures)
- **FR-020**: System MUST use Cohere API for natural language understanding and response generation
- **FR-021**: System MUST NEVER expose Cohere API key to frontend
- **FR-022**: System MUST NEVER allow frontend to call Cohere API directly
- **FR-023**: System MUST use MCP tool skills pattern for all AI task operations
- **FR-024**: System MUST respond in friendly, concise tone
- **FR-025**: System MUST provide confirmation after every task action

### Constitution Compliance Requirements

- **CC-001**: All implementation MUST follow the spec-driven workflow: Constitution → Specs → Plan → Tasks → Implement
- **CC-002**: No manual coding is allowed; all code MUST be generated via Claude Code
- **CC-003**: All API endpoints MUST require JWT authentication via Better Auth
- **CC-004**: All task data AND conversation history MUST be stored in Neon PostgreSQL (no in-memory or file-based persistence)
- **CC-005**: Users MAY ONLY access their own tasks; unauthorized access MUST return 401 Unauthorized
- **CC-006**: All features MUST be documented in specs/overview.md, specs/features/*, specs/api/*, specs/database/schema.md
- **CC-007**: AI chatbot MUST operate through backend API routes only (POST /api/chat); frontend MUST NEVER call Cohere directly
- **CC-008**: AI operations MUST use MCP tool skills pattern for task operations
- **CC-009**: AI MUST NEVER expose environment variables, API keys, or hallucinate task data

### Key Entities

- **User**: Authenticated user with email, name, and unique user_id. Owns tasks and conversation history.
- **Task**: User's todo item with id, title, description (optional), status (pending/completed), user_id, created_at, updated_at.
- **Conversation**: Unique conversation session identified by conversation_id, associated with user_id.
- **Message**: Individual chat message with id, conversation_id, role (user/assistant), content, timestamp.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users can create a task using natural language in under 10 seconds (from thought to confirmation)
- **SC-002**: 90% of natural language task creation requests are correctly interpreted on first attempt
- **SC-003**: Chatbot responses appear within 3 seconds for 95% of requests (p95 latency)
- **SC-004**: Users can complete all five task operations (add, list, complete, delete, update) through chat interface without errors
- **SC-005**: Conversation history loads correctly for 100% of returning users
- **SC-006**: Zero API key exposures or security vulnerabilities related to AI integration
- **SC-007**: System handles 100 concurrent chat users without degradation in response time
