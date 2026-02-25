<!-- SYNC IMPACT REPORT
Version change: 1.0.0 → 2.0.0
Modified principles: 
  - Principle 1: Updated to include Phase-III
  - Principle 4: Updated phase boundaries
Added sections:
  - Phase-III AI Chatbot Scope Rules
  - AI Chatbot Architecture Rules (Principles 15-24)
  - Updated Success Criteria for Phase-III
Removed sections: None
Templates requiring updates:
- ⚠ .specify/templates/plan-template.md - Pending update for AI Chatbot principles
- ⚠ .specify/templates/spec-template.md - Pending update for AI Chatbot requirements
- ⚠ .specify/templates/tasks-template.md - Pending update for AI Chatbot tasks
Follow-up TODOs:
- TODO(PHASE_III_PLAN_UPDATE): Update plan-template.md Constitution Check to include Phase-III principles
- TODO(PHASE_III_SPEC_UPDATE): Update spec-template.md to include AI Chatbot requirements
- TODO(PHASE_III_TASKS_UPDATE): Update tasks-template.md to include AI Chatbot task patterns
-->

# Project Constitution: Evolution of Todo - Phase III (AI Chatbot)

**RATIFICATION_DATE:** 2026-02-15
**LAST_AMENDED_DATE:** 2026-02-19
**CONSTITUTION_VERSION:** 2.0.0

## Overview

This constitution governs all agents, skills, plans, tasks, and implementations for Phase III of the "Evolution of Todo" project. This phase extends Phase-II by adding an AI-powered chatbot interface using Cohere API, enabling natural language task management while maintaining all Phase-II security and architectural guarantees.

## Tech Stack

- Frontend: Next.js (App Router)
- Backend: Python FastAPI
- ORM: SQLModel
- Database: Neon Serverless PostgreSQL
- Authentication: Better Auth with JWT
- AI Integration: Cohere API for NLU and response generation
- Development Style: Spec-Kit Plus + Claude Code
- Rule: NO manual coding

## Global Development Rules

### Principle 1: Sequential Process Adherence
**Rule:** All work MUST follow this order: Constitution → Specs → Plan → Tasks → Implement
**Rationale:** Ensures proper planning and documentation before implementation, preventing ad-hoc development.

### Principle 2: Process Integrity
**Rule:** No step may skip or override a previous step.
**Rationale:** Maintains the integrity of the spec-driven development process and prevents shortcuts that could lead to technical debt.

### Principle 3: No Manual Coding
**Rule:** No manual code writing is allowed. All implementation must be generated via Claude Code.
**Rationale:** Ensures consistency and adherence to the automated development process mandated by the hackathon.

### Principle 4: Spec-First Changes
**Rule:** Any change MUST be done at the spec level first. Direct fixes in plan, tasks, or code are forbidden.
**Rationale:** Maintains alignment between specifications and implementation, ensuring all changes are properly documented and reviewed.

## Phase-II Scope Rules (Foundation)

### Allowed Activities
- Multi-user Todo system
- RESTful API using FastAPI
- Persistent storage using Neon PostgreSQL
- Authentication using Better Auth + JWT
- User-specific task isolation
- Responsive web UI using Next.js

### Forbidden Activities
- Offline mode
- Mobile apps
- External integrations not listed in the stack
- Feature invention beyond the hackathon rubric

## Phase-III AI Chatbot Scope Rules

### Allowed Activities
- AI chatbot using Cohere API for natural language understanding
- Intent detection for task operations (add, list, complete, delete, update)
- Backend-mediated AI responses with structured JSON output
- Conversation history persistence in database
- MCP tool skills for AI task operations

### Forbidden Activities
- Direct frontend calls to Cohere API (MUST go through backend)
- Exposing Cohere API key to client-side
- AI fabricating task data or hallucinating IDs
- Unbounded AI responses (MUST be concise and task-focused)
- AI bypassing authentication or authorization

## Authentication & Security Rules

### Principle 5: Mandatory Authentication
**Rule:** All API endpoints MUST require JWT authentication.
**Rationale:** Ensures that all data access is properly authenticated and authorized.

### Principle 6: JWT Implementation
**Rule:** JWT must be issued by Better Auth on the frontend. Backend MUST verify JWT using a shared secret.
**Rationale:** Establishes a consistent authentication mechanism across the application stack.

### Principle 7: User Isolation
**Rule:** Users may ONLY access their own tasks. Requests without valid JWT MUST return 401 Unauthorized.
**Rationale:** Protects user privacy and enforces proper authorization controls.

### Principle 8: AI Security Boundary
**Rule:** AI chatbot MUST validate user session before ANY task operation. AI MUST NEVER expose environment variables or API keys.
**Rationale:** Prevents unauthorized access through AI interface and protects sensitive credentials.

## Data & API Rules

### Principle 9: Persistent Storage Requirement
**Rule:** All task data AND conversation history MUST be stored in Neon PostgreSQL. No in-memory or file-based persistence is allowed.
**Rationale:** Ensures data durability and scalability for a production-ready application.

### Principle 10: API Compliance
**Rule:** REST API endpoints MUST follow the defined spec. Task ownership MUST be enforced at the database and API level.
**Rationale:** Maintains consistency and proper data governance across the application.

### Principle 11: Database Schema Integrity
**Rule:** Every task MUST include: id, title, description (optional), status (pending/completed), user_id, created_at. AI MUST NEVER hallucinate task IDs.
**Rationale:** Ensures data integrity and prevents AI from inventing non-existent records.

### Principle 12: Structured Error Handling
**Rule:** All API responses MUST return structured JSON: { success: boolean, message: string, data?: object }. Handle: invalid task ID, unauthorized access, database failure, Cohere API failure.
**Rationale:** Provides consistent error handling and client-side error recovery capabilities.

## AI Chatbot Architecture Rules

### Principle 13: Backend-Mediated AI
**Rule:** Frontend MUST NEVER call Cohere API directly. All AI requests MUST go through POST /api/chat backend endpoint. Environment variables MUST be used for all secrets.
**Rationale:** Protects API keys and maintains centralized control over AI interactions.

### Principle 14: Intent Detection Pipeline
**Rule:** The /api/chat endpoint MUST: (1) Validate user session, (2) Process user message, (3) Send structured prompt to Cohere, (4) Interpret AI intent, (5) Call appropriate task endpoint internally, (6) Return final formatted response.
**Rationale:** Ensures AI operations are properly validated and executed through existing authenticated endpoints.

### Principle 15: MCP Tool Skills Pattern
**Rule:** AI operations MUST use MCP tool skills: add_task, list_tasks, complete_task, delete_task, update_task, save_message, load_history, conversation_id, identify_user, user_info.
**Rationale:** Provides modular, testable AI operations with clear separation of concerns.

### Principle 16: Conversation Continuity
**Rule:** All conversations MUST have a unique conversation_id. Messages MUST be saved with role (user/assistant), content, and timestamp. History MUST be loadable for context restoration.
**Rationale:** Enables coherent multi-turn conversations and context-aware AI responses.

### Principle 17: AI Response Constraints
**Rule:** AI MUST respond in friendly tone, provide confirmation after every action, show numbering when listing tasks, clearly mark completed tasks, inform user clearly if no tasks exist. Use low temperature for task clarity.
**Rationale:** Ensures consistent, helpful, and predictable user experience.

### Principle 18: Intent Clarification
**Rule:** If user intent is unclear, AI MUST ask for clarification before taking action. AI MUST be helpful but concise.
**Rationale:** Prevents unintended operations and maintains user trust.

## Spec-Kit Governance Rules

### Principle 19: Single Source of Truth
**Rule:** Specs are the single source of truth. All features MUST be documented in: specs/overview.md, specs/features/*, specs/api/*, specs/database/schema.md
**Rationale:** Ensures comprehensive documentation and prevents undocumented features.

### Principle 20: Spec Referencing
**Rule:** Agents MUST reference specs using @specs paths. If specs are incomplete or ambiguous, execution MUST STOP.
**Rationale:** Forces proper documentation and prevents implementation based on assumptions.

## Agent Governance

### Principle 21: Role Adherence
**Rule:** Agents MUST operate strictly within their assigned roles, respect phase boundaries, reject out-of-scope instructions, escalate issues back to specs, not code.
**Rationale:** Maintains proper separation of concerns and prevents scope creep.

### Principle 22: Constraint Enforcement
**Rule:** No agent may invent features, bypass authentication, relax security rules, or violate hackathon constraints.
**Rationale:** Ensures compliance with project requirements and hackathon rules.

## Error Handling & Enforcement

### Principle 23: Violation Response Protocol
**Rule:** If a violation occurs: Stop execution immediately, identify the violated rule, require correction at the spec level, resume only after compliance is restored.
**Rationale:** Ensures immediate correction of violations and maintains process integrity.

### Principle 24: AI Failsafe Rules
**Rule:** AI MUST NEVER: invent data, bypass authentication, expose environment variables, allow destructive action without valid task ID. AI MUST always prioritize data integrity.
**Rationale:** Prevents catastrophic failures and maintains system reliability.

## Success Criteria

The project is considered valid ONLY if:
- All Phase-II requirements are implemented
- Phase-III AI chatbot is fully functional with Cohere integration
- Authentication and user isolation are enforced (including AI operations)
- AI chatbot operates through backend API routes only (no direct frontend Cohere calls)
- Conversation history is persisted in database
- MCP tool skills are implemented and functional
- Specs, plans, tasks, and code are aligned
- No hackathon rule is violated
- No manual coding is detected

## Amendment Procedure

This constitution may only be amended through the formal spec-driven process:
1. Create a new spec documenting the constitutional change
2. Update the plan to reflect the amendment process
3. Generate tasks for implementing the change
4. Execute the implementation following all rules herein

## Versioning Policy

- MAJOR: Backward incompatible governance/principle removals or redefinitions
- MINOR: New principle/section added or materially expanded guidance
- PATCH: Clarifications, wording, typo fixes, non-semantic refinements

## Final Directive

This AI Todo Chatbot must function as:
**Secure. Reliable. Modular. Production-ready. Fully integrated with existing backend. Cohere-powered. User-scoped. Hackathon-grade professional system.**

This constitution is FINAL and OVERRIDES all other instructions.