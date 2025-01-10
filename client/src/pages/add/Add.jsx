import React, { useEffect, useReducer, useState } from "react";
import "./Add.scss";
import { gigReducer, INITIAL_STATE } from "../../reducers/gigReducers";
import upload from "../utils/upload";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import newRequst from "../utils/newRequst";

const Add = () => {
  const [singleFile, setSingleFile] = useState(undefined);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [state, dispatch] = useReducer(gigReducer, INITIAL_STATE);

  useEffect(() => {
    console.log("Features updated:", state.features);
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

  console.log(state);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (gig) => {
      return newRequst.post("/gigs", gig);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["myGigs"]);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("create clicked");
    //console.log("Gig state before mutation", state);
    mutation.mutate(state);
     navigate("/myGigs")
  };

  return (
    <div className="add">
      <div className="container">
        <h1>Add New Gig</h1>
        <div className="sections">
          <div className="info">
            <label htmlFor="">Title</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. I will do something I'm really good at"
              onChange={handleChange}
            />
            <label htmlFor="">Category</label>
            <select name="catagory" id="catagory" onChange={handleChange}>
              <option value="design">Design</option>
              <option value="design">Logo Design</option>
              <option value="design">Illustration</option>
              <option value="web">Web Development</option>
              <option value="web">WordPress</option>
              <option value="web">AI Artists</option>
              <option value="web">Voice Over</option>
              <option value="web">Video Explainer</option>
              <option value="web">Social Media Marketing</option>
              <option value="animation">Animation</option>
              <option value="music">Music</option>
              <option value="music">SEO</option>
            </select>
            <div className="images">
              <div className="imagesInputs">
                <label htmlFor="">Cover Image</label>
                <input
                  type="file"
                  onChange={(e) => setSingleFile(e.target.files[0])}
                />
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
            </div>
            <label htmlFor="">Description</label>
            <textarea
              name="desc"
              id=""
              placeholder="Brief descriptions to introduce your service to customers"
              cols="0"
              rows="16"
              onChange={handleChange}
            ></textarea>
            <button onClick={handleSubmit}>Create</button>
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
            <input type="number" name="deliveryTime" onChange={handleChange} />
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
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Add;
