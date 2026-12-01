import axios from "axios";

const productionOrigin = "https://filmfolio-mu.vercel.app";
const defaultApiUrl = globalThis.location?.origin === productionOrigin
  ? "https://filmfolio-backend-844640170690.asia-east1.run.app/api"
  : "/api";

const apiClient = axios.create({
  baseURL: import.meta.env?.VITE_API_URL?.trim() || defaultApiUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // attach token if available
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;
