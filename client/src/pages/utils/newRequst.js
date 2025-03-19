import axios from "axios";

const newRequst = axios.create({
    baseURL:"http://localhost:8800/api/",
    withCredentials: true,
})

// Add request interceptor to include token
newRequst.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  
export default newRequst;