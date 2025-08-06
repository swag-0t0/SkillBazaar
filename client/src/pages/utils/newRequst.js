import axios from "axios";

const newRequst = axios.create({
    baseURL: import.meta.env.VITE_SERVER_URL + "/api",
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    }
});

// Request interceptor (corrected variable name)
newRequst.interceptors.request.use((config) => {
    const token = localStorage.getItem('token'); // Fallback if cookies fail
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor
newRequst.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('token'); // Also clear the token
            window.location.href = '/login?session=expired';
        }
        return Promise.reject(error);
    }
);

export default newRequst;