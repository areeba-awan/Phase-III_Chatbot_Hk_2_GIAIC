# Quickstart: AI Chatbot Integration

**Feature**: 003-ai-chatbot-cohere  
**Last Updated**: 2026-02-19  
**Audience**: Developers implementing the AI chatbot

---

## Prerequisites

- ✅ Phase-II backend running (FastAPI + Neon PostgreSQL + Better Auth)
- ✅ Phase-II frontend running (Next.js)
- ✅ Python 3.11+ installed
- ✅ Node.js 18+ installed
- ✅ Cohere API key (get from https://dashboard.cohere.com)

---

## Step 1: Install Dependencies

### Backend (Python)

```bash
cd backend

# Install AI dependencies
pip install openai agents-sdk cohere python-dotenv httpx

# Or update requirements.txt
echo "openai>=1.0.0" >> requirements.txt
echo "agents-sdk>=0.0.1" >> requirements.txt
echo "cohere>=5.0.0" >> requirements.txt
pip install -r requirements.txt
```

### Frontend (TypeScript)

```bash
cd frontend

# Install chat UI dependencies (if needed)
npm install lucide-react  # For chatbot icon
```

---

## Step 2: Configure Environment Variables

Add to `backend/.env`:

```bash
# Existing variables
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=your_auth_secret

# NEW: Cohere API configuration
COHERE_API_KEY=your_cohere_api_key_here
COHERE_MODEL=command-r-plus
COHERE_TEMPERATURE=0.3

# Optional: Rate limiting
CHAT_RATE_LIMIT_PER_MINUTE=60
CHAT_RATE_LIMIT_PER_DAY=1000
```

⚠️ **SECURITY WARNING**: Never commit `.env` file. Never expose API keys in frontend code.

---

## Step 3: Run Database Migrations

Create conversation and message tables:

```bash
cd backend

# Using SQLModel migration (or your preferred migration tool)
python -c "
from sqlmodel import SQLModel, create_engine
from models import Conversation, Message  # New models
from db import engine

# Create tables
SQLModel.metadata.create_all(engine)
print('Tables created successfully!')
"
```

Or manually run SQL from `data-model.md` in your database client.

---

## Step 4: Create AI Agent Configuration

Create `backend/ai/config.py`:

```python
import os
from dotenv import load_dotenv

load_dotenv()

class AIConfig:
    """AI chatbot configuration."""
    
    # Cohere API settings
    COHERE_API_KEY = os.getenv("COHERE_API_KEY")
    COHERE_MODEL = os.getenv("COHERE_MODEL", "command-r-plus")
    COHERE_BASE_URL = "https://api.cohere.com/compatibility/v1"
    
    # Temperature settings
    TEMPERATURE_TASK_OPERATIONS = 0.3  # Deterministic
    TEMPERATURE_CHAT = 0.5  # Conversational
    
    # Rate limiting
    RATE_LIMIT_PER_MINUTE = int(os.getenv("CHAT_RATE_LIMIT_PER_MINUTE", 60))
    RATE_LIMIT_PER_DAY = int(os.getenv("CHAT_RATE_LIMIT_PER_DAY", 1000))
    
    # Validation
    MAX_MESSAGE_LENGTH = 1000
    MAX_CONTENT_LENGTH = 10000
    
    @classmethod
    def validate(cls):
        """Validate configuration."""
        if not cls.COHERE_API_KEY:
            raise ValueError("COHERE_API_KEY is required")
        return True
```

---

## Step 5: Create Conversation Models

Create `backend/models/conversation.py`:

```python
from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
import uuid

class Conversation(SQLModel, table=True):
    """Conversation session for chat history."""
    
    __tablename__ = "conversations"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        unique=True,
        index=True,
        max_length=255
    )
    user_id: str = Field(..., max_length=255, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Message(SQLModel, table=True):
    """Individual chat message."""
    
    __tablename__ = "messages"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: str = Field(..., max_length=255, index=True)
    role: str = Field(..., max_length=50)  # 'user' or 'assistant'
    content: str = Field(..., max_length=10000)
    timestamp: datetime = Field(default_factory=datetime.utcnow)
```

---

## Step 6: Implement MCP Tools

Create `backend/ai/tools.py`:

```python
from ai.agent import agent
from routes.tasks import create_task, list_tasks, complete_task, delete_task, update_task
from auth import get_current_user
from sqlmodel import Session

@agent.tool
async def add_task(title: str, description: str = None) -> dict:
    """Add a new task for the authenticated user."""
    user_id = get_current_user_id()  # From JWT context
    session = Session()
    
    try:
        # Call existing task creation logic
        task = await create_task(
            task_data={"title": title, "description": description},
            user_id=user_id,
            session=session
        )
        return {
            "success": True,
            "message": "Task added successfully",
            "data": task.dict()
        }
    finally:
        session.close()

@agent.tool
async def list_tasks(filter: str = "all") -> dict:
    """List tasks for the authenticated user."""
    user_id = get_current_user_id()
    session = Session()
    
    try:
        tasks = await list_tasks(
            user_id=user_id,
            session=session,
            completed=None if filter == "all" else (filter == "completed")
        )
        return {
            "success": True,
            "message": f"Retrieved {len(tasks.tasks)} tasks",
            "data": [t.dict() for t in tasks.tasks]
        }
    finally:
        session.close()

# Implement complete_task, delete_task, update_task similarly...
```

---

## Step 7: Create Chat Endpoint

Create `backend/routes/chat.py`:

```python
from fastapi import APIRouter, Depends, HTTPException
from ai.agent import agent
from services.chat_service import process_chat_message
from auth import get_current_user

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("")
async def chat(
    request: ChatRequest,
    user_id: str = Depends(get_current_user)
):
    """Process chat message and return AI response."""
    try:
        response = await process_chat_message(
            message=request.message,
            conversation_id=request.conversation_id,
            user_id=user_id
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

---

## Step 8: Create Frontend Chatbot Component

Create `frontend/components/ChatbotIcon.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import ChatModal from './ChatModal';

export default function ChatbotIcon() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700"
      >
        <MessageCircle size={24} />
      </button>

      {/* Modal */}
      {isOpen && <ChatModal onClose={() => setIsOpen(false)} />}
    </>
  );
}
```

---

## Step 9: Test the Integration

### Test with curl

```bash
# Get JWT token first (login)
TOKEN=$(curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}' \
  | jq -r '.access_token')

# Test chat endpoint
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"message": "Add a task to test the chatbot"}'
```

### Expected Response

```json
{
  "success": true,
  "message": "Task added successfully",
  "data": {
    "response": "I've added 'Test the chatbot' to your tasks.",
    "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
    "task_action": "created",
    "task": {
      "id": 1,
      "title": "Test the chatbot",
      "description": null,
      "completed": false
    }
  }
}
```

---

## Step 10: Verify Security

### Checklist

- [ ] `.env` file in `.gitignore`
- [ ] Cohere API key not exposed in frontend
- [ ] JWT validation working on `/api/chat`
- [ ] User isolation enforced (can't access other users' tasks)
- [ ] Rate limiting configured
- [ ] Input validation on message length
- [ ] Error responses don't leak sensitive info

---

## Troubleshooting

### "COHERE_API_KEY is required"

**Solution**: Add `COHERE_API_KEY` to `backend/.env` and restart server.

### "Conversation table does not exist"

**Solution**: Run database migrations from Step 3.

### "Invalid token" on chat endpoint

**Solution**: Ensure JWT is obtained from Better Auth and included in Authorization header.

### "Task not found"

**Solution**: Verify task ID exists and belongs to authenticated user.

---

## Next Steps

1. ✅ Backend setup complete
2. ✅ Frontend chatbot UI ready
3. 📋 Run `/sp.tasks` for detailed implementation tasks
4. 📋 Implement remaining MCP tools
5. 📋 Add comprehensive error handling
6. 📋 Write unit and integration tests

---

**Quickstart Complete**: Ready for implementation phase!
