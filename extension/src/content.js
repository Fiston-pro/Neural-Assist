// content.js
console.log("AI Support Assistant Content Script Loaded");

// Listen for messages from the React app (Sidebar)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "GET_SCREEN_CONTEXT") {
        const context = extractContext();
        sendResponse(context);
    }
});

function extractContext() {
    // General Page Extraction
    // Get the main visible text

    let pageContent = "";

    // 1. Try to find the 'main' article or content area
    const mainElement = document.querySelector('main, article, [role="main"], #content, .content');

    if (mainElement) {
        pageContent = mainElement.innerText;
    } else {
        // Fallback: Body text, but try to exclude nav/footer if possible (simple heuristic)
        pageContent = document.body.innerText;
    }

    // Truncate to avoid hitting token limits too hard (e.g., 10k chars)
    pageContent = pageContent.substring(0, 15000);

    return {
        url: window.location.href,
        page_title: document.title,
        page_content: pageContent,
        selected_text: window.getSelection().toString()
    };
}
