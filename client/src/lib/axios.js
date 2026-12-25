import axios from "axios";

const apiBaseURL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const api = axios.create({
    baseURL: apiBaseURL,
    withCredentials: true,
    timeout: 15_000,
    headers: {
        Accept: "application/json",
    },
});

export default api;