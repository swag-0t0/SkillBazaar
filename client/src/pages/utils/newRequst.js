import axios from "axios";

const newRequst = axios.create({
    baseURL:"http://localhost:8800/api/",
    withCredentials: true, // This is critical for cookies to be sent
});
  
export default newRequst;