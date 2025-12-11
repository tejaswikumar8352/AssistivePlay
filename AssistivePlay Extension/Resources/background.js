// background.js - AssistivePlay Safari Extension Service Worker

// Handle messages from content script
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('AssistivePlay Background: Received message', request);

    // Handle opening new tabs (for Save to Library feature)
    if (request.action === 'openTab') {
        browser.tabs.create({ url: request.url })
            .then(() => {
                return Promise.resolve({ success: true });
            })
            .catch((error) => {
                console.error('Failed to open tab:', error);
                return Promise.resolve({ success: false, error: error.message });
            });
        return true; // Keep message channel open for async response
    }

    // Handle storage operations
    if (request.action === 'getStorage') {
        browser.storage.local.get(request.key)
            .then((result) => {
                return Promise.resolve({ data: result[request.key] });
            })
            .catch((error) => {
                return Promise.resolve({ error: error.message });
            });
        return true;
    }

    if (request.action === 'setStorage') {
        browser.storage.local.set({ [request.key]: request.value })
            .then(() => {
                return Promise.resolve({ success: true });
            })
            .catch((error) => {
                return Promise.resolve({ success: false, error: error.message });
            });
        return true;
    }

    // Default response
    return Promise.resolve({ status: 'ok' });
});

// Extension installation/update handler
browser.runtime.onInstalled.addListener((details) => {
    console.log('AssistivePlay: Extension installed/updated', details.reason);
    
    if (details.reason === 'install') {
        // First time install - could show welcome page or set defaults
        console.log('AssistivePlay: First time installation');
    } else if (details.reason === 'update') {
        console.log('AssistivePlay: Updated from version', details.previousVersion);
    }
});

// Handle extension icon click (optional - opens info or toggles)
browser.action.onClicked.addListener((tab) => {
    // Send message to content script to toggle visibility
    browser.tabs.sendMessage(tab.id, { action: 'toggleAssistivePlay' })
        .catch((error) => {
            console.log('Could not send message to tab:', error);
        });
});

console.log('AssistivePlay: Background script loaded');

