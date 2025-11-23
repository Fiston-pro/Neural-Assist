# Deployment Guide

## 1. Backend Deployment (Docker)

Since the backend uses **Docker** and a vector database (**Qdrant**), it cannot be easily deployed to Vercel (which is for serverless/frontend).

We recommend using **Render** or **Railway**, as they natively support `docker-compose` or Dockerfiles.

### Option A: Render.com (Recommended)
1.  Push your code to GitHub.
2.  Create a new **Web Service** on Render.
3.  Connect your repository.
4.  Select **Docker** as the runtime.
5.  Set the Environment Variables:
    *   `OPENAI_API_KEY`: Your OpenAI Key. (DM me I can lend u a key ;)
    *   `QDRANT_URL`: If running Qdrant separately, put the URL here.
    *   *Note*: To run Qdrant *inside* Render, you might need a "Docker Compose" service (paid) or deploy Qdrant as a separate service.
    *   **Simpler Alternative**: Use **Qdrant Cloud** (free tier) for the database, and set `QDRANT_URL` in Render to your cloud instance.

### Option B: Railway.app
1.  Login to Railway.
2.  Create a new project from your GitHub repo.
3.  Railway will automatically detect the `Dockerfile` and build it.
4.  Add a **Qdrant** plugin from the Railway marketplace.
5.  Link the Qdrant service to your backend service using variables.

## 2. Extension Deployment

Browser extensions are not "hosted" like websites. They run in the user's browser.

### Local Installation (Developer Mode)
1.  Run `npm run build` in the `extension` folder.
2.  Open Chrome and go to `chrome://extensions`.
3.  Enable **Developer mode**.
4.  Click **Load unpacked**.
5.  Select the `extension/dist` folder.

### Publishing to Chrome Web Store
1.  Zip the `extension/dist` folder.
2.  Create a Developer Account on the [Chrome Web Store Dashboard](https://chrome.google.com/webstore/dev/console).
3.  Upload your zip file and fill in the listing details.
