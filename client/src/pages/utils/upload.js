import axios from "axios";

const upload = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "Skillbazaar");

    try {
        console.log(import.meta.env.VITE_UPLOAD_LINK);
        const res = await axios.post("https://api.cloudinary.com/v1_1/dixbr3qbn/image/upload", data);

        const { url } = res.data;
        return url;
    } catch (err) {
        console.log(err);
    }
};

export default upload;