import {dash_userlist_label, get_produceuserlist, get_audituserlist, get_fielddetail } from "../lib.js";

console.log('hello from content_scripts');

// Create a long-lived connection with the background script
let port = null;

// Function to establish connection with background script
function connectToBackground() {
  // Create a new connection
  port = chrome.runtime.connect({ name: "content-script" });
  
  // Listen for messages from the background script
  port.onMessage.addListener(async (message) => {
    console.log('Content script received message:', message);
    
    if (message.action === 'fetchFilterData') {
      try {
        // Call the dash_userlist_label function to get the data
        const response = await dash_userlist_label();
        
        // Send the data back to the background script
        port.postMessage({
          action: 'filterDataResponse',
          data: response
        });
      } catch (error) {
        console.error('Error fetching filter data:', error);
        port.postMessage({
          action: 'filterDataResponse',
          error: error.message
        });
      }
    } else if (message.action === 'fetchProduceUserList') {
      try {
        // Call the get_produceuserlist function with the provided parameters
        const params = message.params || {};
        console.log('Content script is calling get_produceuserlist with params:', params);
        
        const response = await get_produceuserlist(params);
        
        // Send the data back to the background script
        port.postMessage({
          action: 'produceUserListResponse',
          data: response
        });
      } catch (error) {
        console.error('Error fetching produce user list:', error);
        port.postMessage({
          action: 'produceUserListResponse',
          error: error.message
        });
      }
    } else if (message.action === 'fetchAuditUserList') {
      try {
        // Call the get_audituserlist function with the provided parameters
        const params = message.params || {};
        console.log('Content script is calling get_audituserlist with params:', params);
        
        const response = await get_audituserlist(params);
        
        // Send the data back to the background script
        port.postMessage({
          action: 'auditUserListResponse',
          data: response
        });
      } catch (error) {
        console.error('Error fetching audit user list:', error);
        port.postMessage({
          action: 'auditUserListResponse',
          error: error.message
        });
      }
    } else if (message.action === 'fetchFieldDetail') {
      try {
        // Call the get_fielddetail function with the provided parameters
        const params = message.params || {};
        console.log('Content script is calling get_fielddetail with params:', params);
        
        const response = await get_fielddetail(params);
        
        // Remove large fields to avoid exceeding message passing limits
        if (response.data && response.data.list && Array.isArray(response.data.list)) {
          response.data.list = response.data.list.map(item => {
            const { tigan, tiganUploadPic, landingURL, ...rest } = item;
            return rest;
          });
        }
        
        // Send the data back to the background script
        port.postMessage({
          action: 'fieldDetailResponse',
          data: response
        });
      } catch (error) {
        console.error('Error fetching field detail:', error);
        port.postMessage({
          action: 'fieldDetailResponse',
          error: error.message
        });
      }
    }
  });
  
  // Handle disconnection
  port.onDisconnect.addListener(() => {
    console.log('Disconnected from background script. Attempting to reconnect...');
    port = null;
    
    // Try to reconnect after a short delay
    setTimeout(connectToBackground, 1000);
  });
  
  // Notify background script that content script is ready
  port.postMessage({ action: 'contentScriptReady' });
}

// Initialize connection
connectToBackground();

// Re-establish connection when the page becomes visible
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !port) {
    console.log('Page became visible. Reconnecting to background script...');
    connectToBackground();
  }
});
