import axios from "axios";
const profileupload = async (blogfile) => {
    const data = new FormData();
    data.append("file", blogfile);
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

  export default profileupload;