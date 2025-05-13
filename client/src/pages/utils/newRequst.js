import axios from "axios";

const newRequst = axios.create({
    // baseURL:"http://localhost:8800/api/",
    baseURL: import.meta.env.VITE_SERVER_URL + "/api",
    withCredentials: true, 
});

export default newRequst;