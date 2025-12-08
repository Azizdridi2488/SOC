// apiConfig.js

// ----------------------------
// ENV HELPERS
// ----------------------------

// Vite environment variables
const vite = typeof import.meta !== "undefined" ? import.meta.env : {}

// Node/CRA env variables (React)
const node = typeof process !== "undefined" ? process.env : {}


// ----------------------------
// BASE URL RESOLUTION HELPERS
// ----------------------------

function resolveEnv(...keys) {
  for (const key of keys) {
    if (vite[key]) return vite[key]
    if (node[key]) return node[key]
  }
  return undefined
}


// ----------------------------
// BACKEND SERVICE URLS
// ----------------------------

const REST_BASE =
  resolveEnv("VITE_REST_BASE_URL", "REACT_APP_REST_BASE_URL") ||
  "http://localhost:8001/api"

const GRAPHQL_URL =
  resolveEnv("VITE_GRAPHQL_URL", "REACT_APP_GRAPHQL_URL") ||
  "http://localhost:8003/graphql"

const SOAP_URL =
  resolveEnv("VITE_SOAP_URL", "REACT_APP_SOAP_URL") ||
  "http://localhost:8002/soap"

const GRPC_HOST =
  resolveEnv("VITE_GRPC_HOST", "REACT_APP_GRPC_HOST") ||
  "localhost:50051"

const WS_BASE_URL =
  resolveEnv("VITE_WS_BASE_URL", "REACT_APP_WS_BASE_URL") ||
  "ws://localhost:8001/api/ws"


// ----------------------------
// EXPORT
// ----------------------------

export const API_CONFIG = {
  REST_BASE_URL: REST_BASE,
  GRAPHQL_URL,
  SOAP_URL,
  GRPC_HOST,
  WS_BASE_URL,
}

export default API_CONFIG
