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
  

export const uploadPDF = async (pdfFile) => {
    const data = new FormData();
    data.append("file", pdfFile);
    data.append("upload_preset", "Skillbazaar_receipts"); 
    data.append("resource_type", "raw"); // for PDF uploads
    data.append("folder", "skillbazaar/paycheque"); //  subfolder path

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

       // console.log("PDF Upload response:", res.data);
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

export const uploadAudio = async (audioFile) => {
    if (!audioFile) {
        throw new Error("No audio file provided");
    }

    // Create form data
    const data = new FormData();
    data.append("file", audioFile);
    data.append("upload_preset", "skillbazaar_audio"); // Verify this preset exists in Cloudinary
    data.append("resource_type", "auto"); // Changed from 'video' to 'auto' for better file type detection
    data.append("folder", "skillbazaar/audio");

    try {
        const res = await axios.post(
            "https://api.cloudinary.com/v1_1/dixbr3qbn/upload", // Changed endpoint
            data,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        if (res.data.error) {
            console.error("Cloudinary Upload Error:", res.data.error);
            throw new Error(res.data.error.message);
        }

        //console.log("Audio upload success:", res.data);
        return res.data.secure_url;
    } catch (err) {
        console.error("Audio Upload error:", err.response?.data || err.message);
        throw err;
    }
};

export default upload;