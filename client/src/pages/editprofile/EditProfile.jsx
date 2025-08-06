import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import newRequest from '../utils/newRequst.js'; 
import profileupload from '../utils/profileupload.js'; 
import getCurrentUser from '../utils/getCurrentUser.js'; 
import './EditProfile.scss';
import { UploadFile, Save } from '@mui/icons-material'; 

const EditProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = getCurrentUser();

  //console.log("EditProfile Component Rendered. User ID from params:", id); // Log the ID

  const [coverFile, setCoverFile] = useState(null);
  const [profileFile, setProfileFile] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    country: '',
    desc: '',
    img: '', 
    coverPhoto: '',
    socialLinks: {
      facebook: '',
      instagram: '',
      linkedin: ''
    },
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isUploading, setIsUploading] = useState(false);

  // Add a new state for password-related errors
  const [passwordErrors, setPasswordErrors] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Fetch current user data
  const { isLoading: isLoadingUser, error: errorUser, data: userData } = useQuery({
    queryKey: ['user', id],
    queryFn: () => newRequest.get(`/users/${id}`).then((res) => res.data),
    enabled: !!id,
    onError: (err) => {
        console.error("Error fetching user data:", err);
    }
  });

  // Fetch profile data
  const { isLoading: isLoadingProfile, error: errorProfile, data: profileData } = useQuery({
      queryKey: ['profileData', id],
      queryFn: () => newRequest.get(`/profile/${id}`).then((res) => {
           // console.log("Raw profile response:", res); // Log raw response
            if (res && res.data && res.data.profile) {
                return res.data.profile;
            } else {
                console.warn("Profile data structure unexpected:", res?.data);
                return null; // Return null or an empty object if structure is wrong
            }
        }),
      enabled: !!id,
      onError: (err) => {
          console.error("Error fetching profile data:", err);
      }
  });



  // EFFECT TO UPDATE FORM DATA based on fetched data
  useEffect(() => {
    // Update only if BOTH queries are done and successful
    if (userData && profileData && !isLoadingUser && !isLoadingProfile && !errorUser && !errorProfile) {
      console.log("Updating formData from useEffect based on userData and profileData");
      setFormData(prev => ({
          ...prev, // Keep any previous state (like potentially selected files)
          username: userData.username || '',
          email: userData.email || '',
          country: userData.country || '',
          desc: userData.desc || '',
          img: userData.img || '',
          coverPhoto: profileData.coverPhoto || '',
          socialLinks: profileData.socialLinks || {
            facebook: '',
            instagram: '',
            linkedin: ''
          }
      }));
    }
  }, [userData, profileData, isLoadingUser, isLoadingProfile, errorUser, errorProfile]); 

  // Mutation for updating User model
  const userMutation = useMutation({
    mutationFn: (userDataToUpdate) => {
      return newRequest.put(`/users/${id}`, userDataToUpdate);
    },

  });

  // Mutation for updating Profile model (specifically coverPhoto)
  const profileMutation = useMutation({
      mutationFn: (profileDataToUpdate) => {
          return newRequest.put(`/profile`, profileDataToUpdate); // Use the profile update endpoint
      },
      
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCoverFileChange = (e) => {
    setCoverFile(e.target.files[0]);
  };

  const handleProfileFileChange = (e) => {
    setProfileFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    try {
        // Password validation
        if (formData.oldPassword || formData.newPassword || formData.confirmPassword) {
            if (!formData.oldPassword) {
                setPasswordErrors(prev => ({...prev, oldPassword: 'Current password is required'}));
                setIsUploading(false);
                return;
            }
            if (formData.newPassword !== formData.confirmPassword) {
                setPasswordErrors(prev => ({...prev, confirmPassword: 'Passwords do not match'}));
                setIsUploading(false);
                return;
            }
            if (formData.newPassword.length < 6) {
                setPasswordErrors(prev => ({...prev, newPassword: 'Password must be at least 6 characters'}));
                setIsUploading(false);
                return;
            }
        }

        // Upload profile picture if changed
        let profileImageUrl = formData.img;
        if (profileFile) {
            const profileData = new FormData();
            profileData.append("file", profileFile);
            try {
                const profileRes = await profileupload.upload(profileData);
                profileImageUrl = profileRes.data.url;
            } catch (err) {
                console.error("Profile image upload failed:", err);
                throw new Error("Profile image upload failed");
            }
        }

        // Prepare user data update
        const userDataToUpdate = {
            username: formData.username,
            email: formData.email,
            country: formData.country,
            desc: formData.desc,
            img: profileImageUrl,
        };

        // Add password fields if being updated
        if (formData.newPassword) {
            userDataToUpdate.oldPassword = formData.oldPassword;
            userDataToUpdate.password = formData.newPassword;
        }

        // Update user data
        await userMutation.mutateAsync(userDataToUpdate);

        // Update profile data
        if (coverFile || formData.socialLinks) {
            let coverPhotoUrl = formData.coverPhoto;
            if (coverFile) {
                const coverData = new FormData();
                coverData.append("file", coverFile);
                const coverRes = await profileupload.upload(coverData);
                coverPhotoUrl = coverRes.data.url;
            }

            await profileMutation.mutateAsync({
                coverPhoto: coverPhotoUrl,
                socialLinks: formData.socialLinks
            });
        }

        // Clear password fields after successful update
        setFormData(prev => ({
            ...prev,
            oldPassword: '',
            newPassword: '',
            confirmPassword: ''
        }));

        setPasswordErrors({
            oldPassword: '',
            newPassword: '',
            confirmPassword: ''
        });

        // Show success message
        alert("Profile updated successfully!");
        navigate(`/profile/${id}`); 
        
    } catch (err) {
        console.error("Update error:", err);
        if (err.response?.data?.message?.includes('password')) {
            setPasswordErrors(prev => ({...prev, oldPassword: 'Current password is incorrect'}));
        } else {
            alert(err.response?.data?.message || "Update failed. Please try again.");
        }
    } finally {
        setIsUploading(false);
    }
  };

  // Conditional rendering based on loading/error state
  if (isLoadingUser || isLoadingProfile) return <div>Loading editor...</div>;
  if (errorUser || errorProfile) return <div>Error loading data. {errorUser?.message || errorProfile?.message}</div>;
  if (currentUser?._id !== id) {
      return <div>You are not authorized to edit this profile.</div>;
  }
  // Only render the form once loading is complete and no errors
  if (!userData) { // Add an extra check just in case data is still null after loading
      return <div>Could not load user data.</div>
  }

  return (
    <div className="edit-profile">
      <div className="container">
        <h1>Edit Your Profile</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h2>Profile Picture</h2>
            <div className="image-preview">
                <img src={profileFile ? URL.createObjectURL(profileFile) : formData.img || '/img/person.jpg'} alt="Profile Preview" />
            </div>
            <label htmlFor="profilePic" className="file-upload-label">
              <UploadFile sx={{ fontSize: 18, marginRight: '5px' }} />
              Change Profile Picture
            </label>
            <input type="file" id="profilePic" onChange={handleProfileFileChange} accept="image/*" />
          </div>

          <div className="form-section">
            <h2>Cover Photo</h2>
            <div className="image-preview cover-preview">
                 <img src={coverFile ? URL.createObjectURL(coverFile) : formData.coverPhoto || '../../../img/cover-image.png'} alt="Cover Preview" />
            </div>
            <label htmlFor="coverPhoto" className="file-upload-label">
              <UploadFile sx={{ fontSize: 18, marginRight: '5px' }} />
              Change Cover
            </label>
            <input type="file" id="coverPhoto" onChange={handleCoverFileChange} accept="image/*" />
          </div>

          <div className="form-section">
            <h2>Basic Information</h2>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="country">Country</label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              required
            />
            <h2>Change Password</h2>
            <div className="password-fields">
              <div className="input-group">
                <label htmlFor="oldPassword">Current Password</label>
                <input
                  type="password"
                  id="oldPassword"
                  name="oldPassword"
                  value={formData.oldPassword}
                  onChange={handleChange}
                  className={passwordErrors.oldPassword ? "error" : ""}
                />
                {passwordErrors.oldPassword && (
                  <span className="error-message">{passwordErrors.oldPassword}</span>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                  className={passwordErrors.newPassword ? "error" : ""}
                />
                {passwordErrors.newPassword && (
                  <span className="error-message">{passwordErrors.newPassword}</span>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={passwordErrors.confirmPassword ? "error" : ""}
                />
                {passwordErrors.confirmPassword && (
                  <span className="error-message">{passwordErrors.confirmPassword}</span>
                )}
              </div>
            </div>
          </div>


          <div className="form-section">
            <h2>About Me</h2>
            <label htmlFor="desc">Description</label>
            <textarea
              id="desc"
              name="desc"
              value={formData.desc}
              onChange={handleChange}
              rows="6"
            ></textarea>
          </div>

          <div className="form-section">
            <h2>Social Links</h2>
            <div className="social-links-inputs">
              <div className="input-group">
                <label htmlFor="facebook">
                  <i className="fab fa-facebook"></i> Facebook URL
                </label>
                <input
                  type="url"
                  id="facebook"
                  name="socialLinks.facebook"
                  value={formData.socialLinks.facebook}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      socialLinks: {
                        ...prev.socialLinks,
                        facebook: e.target.value
                      }
                    }));
                  }}
                  placeholder="https://facebook.com/yourusername"
                />
              </div>

              <div className="input-group">
                <label htmlFor="instagram">
                  <i className="fab fa-instagram"></i> Instagram URL
                </label>
                <input
                  type="url"
                  id="instagram"
                  name="socialLinks.instagram"
                  value={formData.socialLinks.instagram}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      socialLinks: {
                        ...prev.socialLinks,
                        instagram: e.target.value
                      }
                    }));
                  }}
                  placeholder="https://instagram.com/yourusername"
                />
              </div>

              <div className="input-group">
                <label htmlFor="linkedin">
                  <i className="fab fa-linkedin"></i> LinkedIn URL
                </label>
                <input
                  type="url"
                  id="linkedin"
                  name="socialLinks.linkedin"
                  value={formData.socialLinks.linkedin}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      socialLinks: {
                        ...prev.socialLinks,
                        linkedin: e.target.value
                      }
                    }));
                  }}
                  placeholder="https://linkedin.com/in/yourusername"
                />
              </div>
            </div>
          </div>

          
          

          <button type="submit" disabled={isUploading || userMutation.isLoading || profileMutation.isLoading} className="save-button">
            <Save sx={{ fontSize: 20, marginRight: '8px' }} />
            {isUploading ? 'Uploading...' : (userMutation.isLoading || profileMutation.isLoading) ? 'Saving...' : 'Save Changes'}
          </button>
          {(userMutation.isError || profileMutation.isError) && (
              <div className="error-message">Update failed: {userMutation.error?.response?.data?.message || profileMutation.error?.response?.data?.message || 'Please try again.'}</div>
          )}
        </form>
      </div>
    </div>
  );
};

export default EditProfile;