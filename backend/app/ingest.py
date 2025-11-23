import os
import glob
from qdrant_client import QdrantClient
from qdrant_client.http import models
from sentence_transformers import SentenceTransformer
import uuid

# Configuration
DOCS_DIR = "documents"  # Place PDFs/Text files here
QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
COLLECTION_NAME = "support_docs"

# Initialize
qdrant = QdrantClient(url=QDRANT_URL)
embed_model = SentenceTransformer('all-MiniLM-L6-v2')

def ingest_documents():
    print(f"Connecting to Qdrant at {QDRANT_URL}...")
    
    # Recreate collection
    qdrant.recreate_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
    )
    
    # Load documents (Simple text loader for MVP)
    # In production, use LangChain or Unstructured for PDFs
    files = glob.glob(f"{DOCS_DIR}/*.txt")
    
    if not files:
        print(f"No .txt files found in {DOCS_DIR}. Please add some files.")
        # Add a dummy document for testing
        dummy_text = "Refund Policy: Customers can request a refund within 30 days of purchase. Contact support@example.com."
        files = [("dummy_policy.txt", dummy_text)]
    else:
        # Read files
        loaded_files = []
        for f_path in files:
            with open(f_path, "r", encoding="utf-8") as f:
                loaded_files.append((os.path.basename(f_path), f.read()))
        files = loaded_files

    points = []
    for filename, content in files:
        print(f"Processing {filename}...")
        # Simple chunking (split by paragraphs)
        chunks = [c.strip() for c in content.split('\n\n') if c.strip()]
        
        for i, chunk in enumerate(chunks):
            vector = embed_model.encode(chunk).tolist()
            points.append(models.PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={
                    "source": filename,
                    "content": chunk,
                    "chunk_index": i
                }
            ))
            
    if points:
        qdrant.upsert(
            collection_name=COLLECTION_NAME,
            points=points
        )
        print(f"Successfully ingested {len(points)} chunks from {len(files)} files.")
    else:
        print("No content to ingest.")

if __name__ == "__main__":
    ingest_documents()
