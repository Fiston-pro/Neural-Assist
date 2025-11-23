from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class ScreenContext(BaseModel):
    """Context extracted from the user's screen."""
    url: str
    page_title: str
    page_content: str = Field(..., description="The main visible content of the page")
    selected_text: Optional[str] = None

class SuggestionRequest(BaseModel):
    """Request payload for the /assist endpoint."""
    context: ScreenContext
    user_intent: Optional[str] = None # Optional user query

class AssistantResponse(BaseModel):
    """Structured response from the assistant."""
    task_detected: bool
    task_type: str # e.g., "quiz", "article", "form", "unknown"
    summary: str
    solution: Optional[Any] = None # The answer key, form values, or summary
    suggested_actions: List[str]
    relevant_docs: List[Dict[str, Any]]
