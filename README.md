# Neural Assist 🧠

**Neural Assist** is a futuristic, AI-powered browser companion designed to analyze web pages and provide instant, structured assistance. Whether you're taking a quiz, reading a complex article, or filling out a form, Neural Assist detects the task and offers a solution in a sleek, hyper-futuristic interface.

## Features

*   **Task Detection**: Automatically identifies Quizzes, Articles, and Forms.
*   **Smart Rendering**:
    *   **Quizzes**: Renders interactive cards with questions and answers.
    *   **Articles**: Provides concise, markdown-formatted summaries.
*   **Hyper-Futuristic UI**: Deep space gradients, neon accents, and glassmorphism design.
*   **RAG Pipeline**: Uses Qdrant and Sentence Transformers to retrieve relevant knowledge.

## Architecture

1.  **Browser Extension (React + Vite)**:
    *   **Content Script**: Reads page content.
    *   **Sidebar UI**: React app with Tailwind CSS for the futuristic interface.
2.  **Backend API (FastAPI)**:
    *   `/assist` endpoint: Processes page context and returns structured JSON.
    *   **LLM**: Powered by OpenAI (GPT-3.5/4).
    *   **Vector DB**: Qdrant for knowledge retrieval.

## Prerequisites

*   Docker & Docker Compose
*   Node.js & npm (for building the extension)
*   OpenAI API Key

## Getting Started

### 1. Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Create a `.env` file (copy from `.env.example`):
    ```bash
    cp .env.example .env
    ```
3.  Add your OpenAI API Key to `.env`:
    ```
    OPENAI_API_KEY=sk-your-key-here
    ```
4.  Start the backend:
    ```bash
    cd ..
    docker-compose up --build
    ```

### 2. Extension Setup

1.  Navigate to the `extension` directory:
    ```bash
    cd extension
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Build the extension:
    ```bash
    npm run build
    ```
4.  Load into Chrome:
    *   Go to `chrome://extensions/`
    *   Enable **Developer mode** (top right).
    *   Click **Load unpacked**.
    *   Select the `extension/dist` folder.

## Usage

1.  Open the **Neural Assist** sidebar.
2.  Navigate to any page (e.g., a Quiz or Article).
3.  Click the **Refresh** button.
4.  Watch as the AI analyzes the page and renders the solution!

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for instructions on deploying the backend to Render or Railway.
