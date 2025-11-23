from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.models import SuggestionRequest, AssistantResponse
from app.rag import retrieve_documents, generate_response
import uvicorn

app = FastAPI(title="AI Support Assistant API")

# Allow CORS for the browser extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the extension ID
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/assist", response_model=AssistantResponse)
async def assist_agent(request: SuggestionRequest):
    """
    Main endpoint to get suggestions for a page.
    """
    try:
        # 1. Retrieve relevant documents (General knowledge)
        query = f"{request.context.page_title} {request.context.page_content[:200]}"
        docs = retrieve_documents(query)
        
        # 2. Generate response using LLM
        context_summary = f"Page Title: {request.context.page_title}, URL: {request.context.url}"
        llm_output = generate_response(request.context.page_content, context_summary, docs)
        # Handle potential structured output for solution
        solution_content = llm_output.get("solution", "")
        # Pass raw structure to frontend for rich rendering

        # 3. Construct response
        return AssistantResponse(
            task_detected=llm_output.get("task_detected", False),
            task_type=llm_output.get("task_type", "unknown"),
            summary=llm_output.get("summary", ""),
            solution=solution_content,
            suggested_actions=llm_output.get("suggested_actions", []),
            relevant_docs=docs
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
