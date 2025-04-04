import axios from "axios";


const upload = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "Skillbazaar");

    try {
       // console.log(import.meta.env.VITE_UPLOAD_LINK);
        const res = await axios.post("https://api.cloudinary.com/v1_1/dixbr3qbn/image/upload", data);
        const { url } = res.data;
        return url;
    } catch (err) {
        console.log(err);
    }
};
const profileupload = async (file) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "Skillbazaar_profile");
    data.append("folder", "skillbazaar/profile");
  
    try {
      const res = await axios.post("https://api.cloudinary.com/v1_1/dixbr3qbn/image/upload", data);
      const { secure_url } = res.data;
      return secure_url;
    } catch (err) {
      console.log("Upload error:", err);
      return null;
    }
  };
  

export const uploadPDF = async (pdfFile) => {
    const data = new FormData();
    data.append("file", pdfFile);
    data.append("upload_preset", "Skillbazaar_receipts"); // Use the same preset as image upload
    data.append("resource_type", "raw"); // Important for PDF uploads
    data.append("folder", "skillbazaar/paycheque"); // Specify the subfolder path

    try {
        const res = await axios.post(
            "https://api.cloudinary.com/v1_1/dixbr3qbn/raw/upload",
            data,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        if (res.data.error) {
            console.error("Upload failed:", res.data.error);
            throw new Error(res.data.error.message);
        }

        console.log("PDF Upload response:", res.data);
        return res.data.secure_url; // Use secure_url for HTTPS
    } catch (err) {
        console.error("PDF Upload error details:", {
            status: err.response?.status,
            data: err.response?.data,
            message: err.message
        });
        throw err;
    }
};


export default upload;