import React, { useEffect, useReducer, useState } from "react";
import "./Add.scss";
import { gigReducer, INITIAL_STATE } from "../../reducers/gigReducers";
import upload from "../utils/upload";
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

  const handleUpload = async () => {
    setUploading(true);
    try {
      const cover = await upload(singleFile);

      const images = await Promise.all(
        [...files].map(async (file) => {
          const url = await upload(file);
          return url;
        })
      );
      setUploading(false);
      dispatch({ type: "ADD_IMAGES", payload: { cover, images } });
    } catch (err) {
      console.log(err);
    }
  };

//  console.log(state);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (gig) => {
      // Combine gig data with userId
      const gigWithUserId = {
        ...gig,
        userId: currentUser._id,
      };
      console.log("Submitting gig with data:", gigWithUserId);
      return newRequst.post("/gigs", gigWithUserId);
    },
    onSuccess: () => {
      setErrors({});
      queryClient.invalidateQueries(["myGigs"]);
      console.log("Gig created successfully");
      navigate("/myGigs");
    },
    onError: (error) => {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
      console.error("Error creating gig:", error);
    },
  });

  const handleSubmit = () => {
    console.log("create clicked");
    mutation.mutate(state);
    navigate("/myGigs");
  };

  const startCountdownAndSubmit = (e) => {
    e.preventDefault();

    // Check if cover image is uploaded
    if (!state.cover) {
      setErrors((prev) => ({
        ...prev,
        cover: "Please upload a cover image first",
      }));
      return;
    }

    // Clear any existing cover error
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.cover;
      return newErrors;
    });

    setCountdown(15);
    setIsCountingDown(true);

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsCountingDown(false);
          // Actually submit the gig after countdown
          handleSubmit();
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
              />
              {errors.title && <span className="error">{errors.title}</span>}
              <label htmlFor="">Category</label>
              <select name="catagory" id="catagory" onChange={handleChange}>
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
                <button onClick={handleUpload}>
                  {" "}
                  {uploading ? "Uploading.." : "Upload"}
                </button>
                {state.cover && (
                  <div className="upload-success">
                    ✓ Cover image uploaded successfully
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
              />
              <label htmlFor="">Short Description</label>
              <textarea
                name="shortDesc"
                id=""
                placeholder="Short description of your service"
                cols="30"
                rows="10"
                onChange={handleChange}
              ></textarea>
              <label htmlFor="">Delivery Time (e.g. 3 days)</label>
              <input
                type="number"
                name="deliveryTime"
                onChange={handleChange}
              />
              <label htmlFor="">Revision Number</label>
              <input
                type="number"
                name="revisionNumber"
                onChange={handleChange}
              />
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
              <input type="number" name="price" onChange={handleChange} />
              {errors.price && <span className="error">{errors.price}</span>}
            </div>
          </div>
          <div className="create-button-container">
            <button
              onClick={startCountdownAndSubmit}
              disabled={uploading || isCountingDown}
            >
              {isCountingDown
                ? `Creating in ${countdown}s...`
                : uploading
                ? "Please wait..."
                : "Create Gig"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Add;
