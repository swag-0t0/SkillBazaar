import React, { useEffect, useReducer, useState } from "react";
import "./Add.scss";
import { gigReducer, INITIAL_STATE } from "../../reducers/gigReducers";
import upload, { uploadAudio } from "../utils/upload";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import newRequst from "../utils/newRequst";
import CountdownOverlay from "../../components/Extras/CountdownOverlay/CountdownOverlay.jsx";

const Add = () => {
  const [singleFile, setSingleFile] = useState(undefined);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [errors, setErrors] = useState({});
  const [audioFile, setAudioFile] = useState(null);
  const [audioPreview, setAudioPreview] = useState(null);

  const [state, dispatch] = useReducer(gigReducer, INITIAL_STATE);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  useEffect(() => {
   // console.log("Features updated:", state.features);
  }, [state.features]);

  const handleChange = (e) => {
    let value = e.target.value;

    // Convert specific fields to numbers
    if (
      e.target.name === "price" ||
      e.target.name === "deliveryTime" ||
      e.target.name === "revisionNumber"
    ) {
      value = Number(value);
    }

    dispatch({
      type: "CHANGE_INPUT",
      payload: { name: e.target.name, value: value },
    });
  };

  const handleFeature = (e) => {
    e.preventDefault();
    const feature = e.target.elements[0].value.trim(); // Safely retrieve input value
    if (feature) {
      dispatch({
        type: "ADD_FEATURE",
        payload: feature,
      });
      e.target.elements[0].value = ""; // Clear the input field
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setAudioPreview(URL.createObjectURL(file));
    }
  };

  const removeAudio = () => {
    setAudioFile(null);
    setAudioPreview(null);
  };

  const handleUpload = async () => {
    setUploading(true);
    try {
        const uploadedFiles = {};
        
        // Handle audio upload first
        if (audioFile) {
            //console.log("Attempting to upload audio file:", audioFile);
            try {
                const audioUrl = await uploadAudio(audioFile);
                //console.log("Audio upload successful:", audioUrl);
                uploadedFiles.audio = audioUrl; // Add audio URL to uploadedFiles
            } catch (audioErr) {
                console.error("Audio upload failed:", audioErr);
            }
        }

        // Handle cover image
        if (singleFile) {
            const coverUrl = await upload(singleFile);
            uploadedFiles.cover = coverUrl;
        }
        
        // Handle additional images
        if (files.length > 0) {
            const imageUrls = await Promise.all(
                [...files].map(file => upload(file))
            );
            uploadedFiles.images = imageUrls;
        }

        setUploading(false);
        dispatch({ 
            type: "ADD_IMAGES", 
            payload: uploadedFiles
        });
        
        console.log("All uploads completed:");
    } catch (err) {
        console.error("Upload error:", err);
        setUploading(false);
    }
};

//  console.log(state);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (gig) => {
      const gigWithUserId = {
        ...gig,
        userId: currentUser._id,
      };
      return newRequst.post("/gigs", gigWithUserId);
    },
    onSuccess: () => {
      setErrors({});
      queryClient.invalidateQueries(["myGigs"]);
      console.log("Gig created successfully");
      navigate("/myGigs"); // Only navigate here
    },
    onError: (error) => {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
      console.error("Error creating gig:", error);
    },
  });

  const handleSubmit = () => {
    const gigData = {
        ...state,
        audio: state.audio // Ensure audio URL is included
    };
    //console.log("Submitting gig data:", gigData); // Add this log
    mutation.mutate(gigData);
};

  const startCountdownAndSubmit = (e) => {
    e.preventDefault();

    // Required fields validation
    const requiredFields = {
      title: "Title is required",
      catagory: "Category is required",
      cover: "Cover image is required",
      desc: "Description is required",
      shortTitle: "Service title is required",
      shortDesc: "Short description is required",
      deliveryTime: "Delivery time is required",
      revisionNumber: "Revision number is required",
      price: "Price is required"
    };

    const newErrors = {};
    Object.keys(requiredFields).forEach(field => {
      if (!state[field]) {
        newErrors[field] = requiredFields[field];
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Prevent multiple submissions
    if (isCountingDown) return;

    setCountdown(15);
    setIsCountingDown(true);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsCountingDown(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <>
      {isCountingDown && <CountdownOverlay countdown={countdown} />}
      <div className="add">
        <div className="container">
          <h1>Add New Gig</h1>
          <div className="instructions">
            <h3>Instructions for Creating an Attractive Gig:</h3>
            <ol>
              <li>
                Choose a clear, specific title that describes your service
              </li>
              <li>Select the most relevant category for your service</li>
              <li>Upload high-quality images that showcase your work</li>
              <li>Write a detailed description highlighting your expertise</li>
              <li>Add specific features that make your service unique</li>
              <li>Set competitive pricing based on market research</li>
              <li>Wait a few moments after uploading images before creating</li>
            </ol>
          </div>
          <div className="sections">
            <div className="info">
              <label htmlFor="">Title</label>
              <input
                type="text"
                name="title"
                placeholder="e.g. I will do something I'm really good at"
                onChange={handleChange}
                className={errors.title ? "error-input" : ""}
              />
              {errors.title && <span className="error">{errors.title}</span>}
              <label htmlFor="">Category</label>
              <select 
                name="catagory" 
                id="catagory" 
                onChange={handleChange}
                className={errors.catagory ? "error-input" : ""}
              >
                <option value="Logo Design">Logo Design</option>
                <option value="Illustration">Illustration</option>
                <option value="Web Development">Web Development</option>
                <option value="WordPress">WordPress</option>
                <option value="AI Artists">AI Artists</option>
                <option value="Voice Over">Voice Over</option>
                <option value="Video Explainer">Video Explainer</option>
                <option value="Social Media Marketing">Social Media Marketing</option>
                <option value="Animation">Animation</option>
                <option value="music">Music</option>
                <option value="SEO">SEO</option>
              </select>
              {errors.catagory && (
                <span className="error">{errors.catagory}</span>
              )}
              <div className="images">
                <div className="imagesInputs">
                  <label htmlFor="">Cover Image</label>
                  <input
                    type="file"
                    onChange={(e) => setSingleFile(e.target.files[0])}
                  />
                  {errors.cover && <span className="error">{errors.cover}</span>}
                  <label htmlFor="">Upload Images</label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setFiles(e.target.files)}
                  />
                </div>
              <div className="Audio">
                <label htmlFor="audioUpload">Add Audio (Optional)</label>
                <input
                  type="file"
                  id="audioUpload"
                  accept="audio/*"
                  onChange={handleAudioChange}
                />
                {audioPreview && (
                  <div className="audio-preview">
                    <audio controls src={audioPreview} />
                    <button onClick={removeAudio}>X</button>
                  </div>
                )}
              </div>
                <button onClick={handleUpload}>
                  {" "}
                  {uploading ? "Uploading.." : "Upload"}
                </button>
                {state.cover && (
                  <div className="upload-success">
                    ✓ uploaded successfully
                  </div>
                )}
              </div>
              <label htmlFor="">Description</label>
              <textarea
                name="desc"
                id="description"
                placeholder="Brief descriptions to introduce your service to customers"
                cols="0"
                rows="16"
                onChange={handleChange}
                style={{ whiteSpace: "pre-wrap" }}
                className={errors.desc ? "error-input" : ""}
              ></textarea>
              {errors.desc && <span className="error">{errors.desc}</span>}
            </div>
            <div className="details">
              <label htmlFor="">Service Title</label>
              <input
                type="text"
                name="shortTitle"
                placeholder="e.g. One-page web design"
                onChange={handleChange}
                className={errors.shortTitle ? "error-input" : ""}
              />
              {errors.shortTitle && <span className="error">{errors.shortTitle}</span>}
              <label htmlFor="">Short Description</label>
              <textarea
                name="shortDesc"
                id=""
                placeholder="Short description of your service"
                cols="30"
                rows="10"
                onChange={handleChange}
                className={errors.shortDesc ? "error-input" : ""}
              ></textarea>
              {errors.shortDesc && <span className="error">{errors.shortDesc}</span>}
              <label htmlFor="">Delivery Time (e.g. 3 days)</label>
              <input
                type="number"
                name="deliveryTime"
                onChange={handleChange}
                className={errors.deliveryTime ? "error-input" : ""}
              />
              {errors.deliveryTime && <span className="error">{errors.deliveryTime}</span>}
              <label htmlFor="">Revision Number</label>
              <input
                type="number"
                name="revisionNumber"
                onChange={handleChange}
                className={errors.revisionNumber ? "error-input" : ""}
              />
              {errors.revisionNumber && <span className="error">{errors.revisionNumber}</span>}
              <label htmlFor="">Add Features</label>
              <form action="" className="add-item" onSubmit={handleFeature}>
                <input
                  type="text"
                  name="features"
                  placeholder="e.g. page design"
                  //onChange={handleChange}
                />
                <button type="submit">add</button>
              </form>

              <div className="addedFeatures">
                {Array.isArray(state.features) &&
                  state.features.map((f) => (
                    <div className="item" key={f}>
                      <button
                        className="featureButton"
                        onClick={() =>
                          dispatch({ type: "REMOVE_FEATURE", payload: f })
                        }
                      >
                        {f}
                        <span>X</span>
                      </button>
                    </div>
                  ))}
              </div>

              <label htmlFor="">Price</label>
              <input 
                type="number" 
                name="price" 
                onChange={handleChange} 
                className={errors.price ? "error-input" : ""}
              />
              {errors.price && <span className="error">{errors.price}</span>}
            </div>
          </div>
          <div className="create-button-container">
            <button
              onClick={startCountdownAndSubmit}
              disabled={uploading || isCountingDown || mutation.isLoading}
            >
              {isCountingDown
                ? `Creating in ${countdown}s...`
                : uploading
                ? "Please wait..."
                : mutation.isLoading
                ? "Creating..."
                : "Create Gig"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Add;
