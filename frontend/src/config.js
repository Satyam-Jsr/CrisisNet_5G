// CrisisNet 5G Configuration
// Update BACKEND_NGROK_URL when using ngrok for backend

const config = {
  // Set this to your ngrok backend URL when using ngrok
  // Example: 'https://abc123.ngrok.io'
  // Leave as null to use local backend
  BACKEND_NGROK_URL: null,
  
  // Set this to your ngrok frontend URL when using ngrok (optional)
  FRONTEND_NGROK_URL: null,
};

// Auto-detect backend URL based on configuration
export const getBackendUrl = () => {
  // If ngrok URL is configured, use it
  if (config.BACKEND_NGROK_URL) {
    return config.BACKEND_NGROK_URL;
  }
  
  // Otherwise, use dynamic detection (localhost vs local network IP)
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  return hostname === 'localhost' 
    ? `${protocol}//localhost:8000`
    : `${protocol}//${hostname}:8000`;
};

// Get WebSocket URL
export const getWebSocketUrl = () => {
  const backendUrl = getBackendUrl();
  const url = new URL(backendUrl);
  const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${wsProtocol}//${url.host}/ws`;
};

export default config;
