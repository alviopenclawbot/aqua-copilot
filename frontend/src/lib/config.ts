// Backend API URL for the Deep Agents FastAPI server
// In production, set NEXT_PUBLIC_BACKEND_URL to your deployed backend
const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://bore.pub:9308";

export { BACKEND_URL };
