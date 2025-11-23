import os
from typing import List, Dict, Any
from qdrant_client import QdrantClient
from qdrant_client.http import models
from sentence_transformers import SentenceTransformer
import openai

# Initialize clients
# In a real app, load these from env vars
QDRANT_URL = os.getenv("QDRANT_URL", "http://qdrant:6333")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
print("OPENAI_API_KEY", OPENAI_API_KEY)
# Initialize Qdrant client
qdrant = QdrantClient(url=QDRANT_URL)
COLLECTION_NAME = "support_docs"

# Initialize Embedding Model (Local for MVP to save costs/complexity)
# You could swap this for OpenAI embeddings
embed_model = SentenceTransformer('all-MiniLM-L6-v2')

def get_embedding(text: str) -> List[float]:
    """Generate embedding for a text string."""
    return embed_model.encode(text).tolist()

def ensure_collection():
    """Create the collection if it doesn't exist."""
    collections = qdrant.get_collections()
    exists = any(c.name == COLLECTION_NAME for c in collections.collections)
    if not exists:
        qdrant.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
        )

def retrieve_documents(query: str, limit: int = 3) -> List[Dict[str, Any]]:
    """Retrieve relevant documents from Qdrant."""
    try:
        ensure_collection()
        query_vector = get_embedding(query)
        
        hits = qdrant.search(
            collection_name=COLLECTION_NAME,
            query_vector=query_vector,
            limit=limit
        )
        
        results = []
        for hit in hits:
            results.append({
                "content": hit.payload.get("content", ""),
                "source": hit.payload.get("source", "unknown"),
                "score": hit.score
            })
        return results
    except Exception as e:
        print(f"Error during retrieval: {e}")
        return []

def generate_response(page_content: str, context_str: str, docs: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Generate a response using an LLM."""
    
    # Format docs for the prompt
    docs_text = "\n\n".join([f"Source: {d['source']}\nContent: {d['content']}" for d in docs])
    
    system_prompt = """You are a highly efficient, futuristic browser assistant.
    Your goal is to solve the user's immediate task with maximum precision and minimum verbosity.
    
    Analyze the PAGE CONTENT and determine the task.
    
    GUIDELINES:
    - **Be Deterministic**: Provide the exact answer, solution, or value. Avoid "I think" or "Maybe".
    - **Be Concise**: If the question is simple, the answer must be short (1-2 sentences).
    - **Be Detailed Only When Needed**: If the user asks for a summary of a long article, provide a structured summary.
    - **Quizzes**: Output ONLY the correct option and a 1-sentence explanation.
    
    Common Scenarios:
    1. **Quiz/Test**: Provide the correct answer directly.
    2. **Article/Reading**: Provide a bulleted summary.
    3. **Form/Input**: Suggest the exact values to fill.
    
    If NO clear task is found, set 'task_detected' to false.
    
    Output valid JSON:
    - task_detected: boolean
    - task_type: string
    - summary: 1-line summary of what you did.
    - solution: The core answer/content.
    - suggested_actions: List of 1-3 quick actions.
    """
    
    user_prompt = f"""
    PAGE CONTEXT:
    {context_str}
    
    PAGE CONTENT:
    {page_content}
    
    KNOWLEDGE BASE (Use if relevant):
    {docs_text}
    """

    if not OPENAI_API_KEY:
        # Mock response
        return {
            "task_detected": True,
            "task_type": "quiz (mock)",
            "summary": "Detected a quiz on the page (Mock Mode).",
            "solution": "**Question 1**: The answer is A.\n**Question 2**: The answer is B.",
            "suggested_actions": ["Submit Quiz", "Review Answers"]
        }

    client = openai.OpenAI(api_key=OPENAI_API_KEY)
    
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            response_format={ "type": "json_object" }
        )
        
        import json
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        print(f"LLM Error: {e}")
        return {
            "task_detected": False,
            "task_type": "error",
            "summary": "Error generating response.",
            "solution": str(e),
            "suggested_actions": []
        }
