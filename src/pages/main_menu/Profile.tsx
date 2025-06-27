import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { HiOutlinePencil, HiOutlineCamera } from "react-icons/hi";
import axios from "axios";

interface User {
  full_name: string;
  email: string;
  profilePhoto?: string;
  salonName: string;
  business_address: string;
  postcode: string;
  state: string;
  country: string;
}

interface UserDetailsResponse {
  full_name: string;
  email: string;
  profilePhoto?: string;
  salonName: string;
  business_address: string;
  postcode: string;
  state: string;
  country: string;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User>({} as User);
  const [profilePhoto, setProfilePhoto] = useState<string>(
    "/images/profileplaceholder.png"
  );
  const [isEditingPersonal, setIsEditingPersonal] = useState<boolean>(false);
  const [isEditingBusiness, setIsEditingBusiness] = useState<boolean>(false);
  const [isEditingPassword, setIsEditingPassword] = useState<boolean>(false);
  const [hasChanges, setHasChanges] = useState<boolean>(false);
  const [personalError, setPersonalError] = useState<string>("");
  const [personalSuccess, setPersonalSuccess] = useState<string>("");
  const [businessError, setBusinessError] = useState<string>("");
  const [businessSuccess, setBusinessSuccess] = useState<string>("");
  const [passwordError, setPasswordError] = useState<string>("");
  const [passwordSuccess, setPasswordSuccess] = useState<string>("");
  const [originalUser, setOriginalUser] = useState<User>({} as User);
  const [showLogoutDialog, setShowLogoutDialog] = useState<boolean>(false);

  // Helper functions for safe DOM element access
  const getElementValue = (id: string): string => {
    const element = document.getElementById(id) as HTMLInputElement | HTMLSelectElement;
    return element?.value || '';
  };

  const setElementValue = (id: string, value: string): void => {
    const element = document.getElementById(id) as HTMLInputElement | HTMLSelectElement;
    if (element) {
      element.value = value;
    }
  };

  useEffect(() => {
    const fetchUserDetails = async (): Promise<void> => {
      const userId: string | null = localStorage.getItem("id");
      if (!userId) {
        console.error("User ID not found in local storage");
        navigate("/main-menu");
        return;
      }

      try {
        const response = await axios.get<UserDetailsResponse>(
          `/api/database/get-user-details/${userId}`
        );
        const userData = response.data;
        setUser(userData);
        setOriginalUser(userData);
        setProfilePhoto(
          userData.profilePhoto || "/images/profileplaceholder.png"
        );
      } catch (error) {
        console.error("Error fetching user details:", error);
        navigate("/main-menu");
      }
    };

    fetchUserDetails();
  }, [navigate]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProfilePhoto(reader.result);
          setHasChanges(true);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async (): Promise<void> => {
    const userId: string | null = localStorage.getItem("id");
    const access_token: string | null = localStorage.getItem("access_token");
    const refresh_token: string | null = localStorage.getItem("refresh_token");

    if (!userId || !access_token || !refresh_token) {
      console.error("User ID or access token not found in local storage");
      return;
    }

    try {
      if (isEditingPersonal) {
        setPersonalError("");
        setPersonalSuccess("");
        try {
          const personalResponse = await axios.post(
            "/api/database/update-personal-info",
            {
              id: userId,
              details: {
                full_name: getElementValue("fullName"),
              },
            }
          );

          const newEmail = getElementValue("email");
          let emailChanged = false;
          if (newEmail !== user.email) {
            const emailResponse = await fetch("/api/database/update-email", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `${access_token}`,
              },
              body: JSON.stringify({
                id: userId,
                email: newEmail,
                refresh_token: refresh_token,
              }),
            });

            const emailData = await emailResponse.json();

            if (!emailResponse.ok) {
              throw new Error(emailData.error || "Failed to update email");
            }
            emailChanged = true;
          }

          setPersonalSuccess(
            emailChanged
              ? "Please check your inbox to confirm your new email address"
              : "Personal information updated successfully"
          );
        } catch (error: any) {
          console.error("Error updating personal information:", error);
          setPersonalError(
            error.response?.data?.error ||
              error.message ||
              "Failed to update personal information. Please try again."
          );
          handleCancelPersonal(); // Revert to original values
          return; // Exit the function to prevent further updates
        }
      }

      if (isEditingBusiness) {
        setBusinessError("");
        setBusinessSuccess("");
        try {
          const businessResponse = await axios.post(
            "/api/database/update-business-info",
            {
              id: userId,
              details: {
                salon_name: getElementValue("salonName"),
                business_address: getElementValue("businessAddress"),
                postcode: getElementValue("postcode"),
                state: getElementValue("state"),
                country: getElementValue("country"),
              },
            }
          );
          setBusinessSuccess("Business information updated successfully");
        } catch (error: any) {
          console.error("Error updating business information:", error);
          setBusinessError(
            error.response?.data?.error ||
              error.message ||
              "Failed to update business information. Please try again."
          );
          handleCancelBusiness(); // Revert to original values
          return; // Exit the function to prevent further updates
        }
      }

      if (isEditingPassword) {
        setPasswordError("");
        setPasswordSuccess("");
        const newPassword = getElementValue("newPassword");
        const confirmPassword = getElementValue("confirmPassword");

        if (newPassword !== confirmPassword) {
          setPasswordError("Passwords do not match");
          return;
        }

        try {
          const passwordResponse = await axios.post(
            "/api/database/update-password",
            {
              id: userId,
              new_password: newPassword,
            },
            {
              headers: {
                Authorization: `Bearer ${access_token}`,
              },
            }
          );
          setPasswordSuccess("Password updated successfully");
        } catch (error: any) {
          console.error("Error updating password:", error);
          setPasswordError(
            error.response?.data?.error ||
              error.message ||
              "Failed to update password. Please try again."
          );
          return;
        }
      }

      setIsEditingPersonal(false);
      setIsEditingBusiness(false);
      setIsEditingPassword(false);
      setHasChanges(false);

      // Update the user state with the new values
      setUser((prevUser) => ({
        ...prevUser,
        full_name: getElementValue("fullName"),
        email: getElementValue("email"),
        profilePhoto: profilePhoto,
        salonName: getElementValue("salonName"),
        business_address: getElementValue("businessAddress"),
        postcode: getElementValue("postcode"),
        state: getElementValue("state"),
        country: getElementValue("country"),
      }));

      // Update the originalUser state with the new values
      setOriginalUser((prevUser) => ({
        ...prevUser,
        full_name: getElementValue("fullName"),
        email: getElementValue("email"),
        profilePhoto: profilePhoto,
        salonName: getElementValue("salonName"),
        business_address: getElementValue("businessAddress"),
        postcode: getElementValue("postcode"),
        state: getElementValue("state"),
        country: getElementValue("country"),
      }));

      // Emit a custom event to notify that user details have changed
      window.dispatchEvent(new Event("userDetailsUpdated"));
    } catch (error) {
      console.error("Error saving changes:", error);
      // Handle error (e.g., show an error message to the user)
    }
  };

  const handleCancelPersonal = (): void => {
    setIsEditingPersonal(false);
    setElementValue("fullName", originalUser.full_name);
    setElementValue("email", originalUser.email);
    setProfilePhoto(originalUser.profilePhoto || "/images/profileplaceholder.png");
    setHasChanges(false);
  };

  const handleCancelBusiness = (): void => {
    setIsEditingBusiness(false);
    setElementValue("salonName", originalUser.salonName);
    setElementValue("businessAddress", originalUser.business_address);
    setElementValue("postcode", originalUser.postcode);
    setElementValue("state", originalUser.state);
    setElementValue("country", originalUser.country);
    setHasChanges(false);
  };

  const handleLogout = (): void => {
    setShowLogoutDialog(true);
  };

  const confirmLogout = async (): Promise<void> => {
    const access_token: string | null = localStorage.getItem("access_token");
    const refresh_token: string | null = localStorage.getItem("refresh_token");

    if (!access_token || !refresh_token) {
      console.error("Access token or refresh token not found in local storage");
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post("/api/signout_user", {
        refresh_token: refresh_token,
        access_token: access_token,
      });

      if (response.status === 200) {
        // Clear local storage
        localStorage.clear();

        // Navigate to login page
        navigate("/login");
      } else {
        console.error("Logout failed:", response.data);
        // Handle logout failure (e.g., show an error message)
      }
    } catch (error) {
      console.error("Error during logout:", error);
      // Handle error (e.g., show an error message to the user)
    }
  };

  const cancelLogout = (): void => {
    setShowLogoutDialog(false);
  };

  return (
    <div style={{ margin: "0 auto", position: "relative", minHeight: "100vh" }}>
      <h1 style={titleStyle}>My Profile</h1>

      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Personal Information</h2>
          <button
            onClick={() =>
              isEditingPersonal
                ? handleCancelPersonal()
                : setIsEditingPersonal(true)
            }
            style={editButtonStyle}
          >
            <HiOutlinePencil /> {isEditingPersonal ? "Cancel" : "Edit"}
          </button>
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          <img
            src={profilePhoto}
            alt="Profile"
            style={profilePhotoStyle}
            onClick={() => {
              const photoInput = document.getElementById("photoInput") as HTMLInputElement;
              photoInput?.click();
            }}
          />
          <div style={{ marginLeft: "20px", flex: 1 }}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Full Name</label>
              <input
                id="fullName"
                type="text"
                defaultValue={user.full_name}
                style={inputStyle}
                disabled={!isEditingPersonal}
                placeholder="e.g John Doe"
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Email</label>
              <input
                id="email"
                type="email"
                defaultValue={user.email}
                style={inputStyle}
                disabled={!isEditingPersonal}
                placeholder="e.g john@example.com"
              />
            </div>
          </div>
          <input
            id="photoInput"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            style={{ display: "none" }}
          />
        </div>
        {personalError && <p style={errorMessageStyle}>{personalError}</p>}
        {personalSuccess && (
          <p style={successMessageStyle}>{personalSuccess}</p>
        )}
      </div>

      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Business Information</h2>
          <button
            onClick={() =>
              isEditingBusiness
                ? handleCancelBusiness()
                : setIsEditingBusiness(true)
            }
            style={editButtonStyle}
          >
            <HiOutlinePencil /> {isEditingBusiness ? "Cancel" : "Edit"}
          </button>
        </div>
        <div style={formStyle}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Salon Name</label>
            <input
              id="salonName"
              type="text"
              defaultValue={user.salonName}
              style={inputStyle}
              disabled={!isEditingBusiness}
              placeholder="e.g Heavens Salon"
            />
          </div>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Business Address</label>
            <input
              id="businessAddress"
              type="text"
              defaultValue={user.business_address}
              style={inputStyle}
              disabled={!isEditingBusiness}
              placeholder="e.g 10 Alex Avenue"
            />
          </div>
          <div style={formRowStyle}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Postcode</label>
              <input
                id="postcode"
                type="text"
                defaultValue={user.postcode}
                style={inputStyle}
                disabled={!isEditingBusiness}
                placeholder="e.g 101 020"
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>State</label>
              <select
                id="state"
                style={inputStyle}
                disabled={!isEditingBusiness}
                defaultValue={user.state}
              >
                <option value="England">England</option>
                <option value="Scotland">Scotland</option>
                <option value="Wales">Wales</option>
                <option value="Northern Ireland">Northern Ireland</option>
              </select>
            </div>
          </div>
          <div style={formGroupStyle}>
            <label style={labelStyle}>Country</label>
            <select
              id="country"
              style={inputStyle}
              disabled={!isEditingBusiness}
              defaultValue={user.country}
            >
              <option value="United Kingdom">United Kingdom</option>
            </select>
          </div>
        </div>
        {businessError && <p style={errorMessageStyle}>{businessError}</p>}
        {businessSuccess && (
          <p style={successMessageStyle}>{businessSuccess}</p>
        )}
      </div>

      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <h2 style={sectionTitleStyle}>Change Password</h2>
          <button
            onClick={() => setIsEditingPassword(!isEditingPassword)}
            style={editButtonStyle}
          >
            <HiOutlinePencil /> {isEditingPassword ? "Cancel" : "Edit"}
          </button>
        </div>
        <div style={formStyle}>
          <div style={formGroupStyle}>
            <label style={labelStyle}>New Password</label>
            <input
              id="newPassword"
              type="password"
              placeholder="Enter new password"
              style={inputStyle}
              disabled={!isEditingPassword}
            />
          </div>
          <div style={{ ...formGroupStyle, marginTop: "10px" }}>
            <label style={labelStyle}>Confirm New Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              style={inputStyle}
              disabled={!isEditingPassword}
            />
          </div>
        </div>
        {passwordError && <p style={errorMessageStyle}>{passwordError}</p>}
        {passwordSuccess && (
          <p style={successMessageStyle}>{passwordSuccess}</p>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "40px",
        }}
      >
        <button onClick={handleLogout} style={logoutButtonStyle}>
          Logout
        </button>
        {(isEditingPersonal ||
          isEditingBusiness ||
          isEditingPassword ||
          hasChanges) && (
          <button onClick={handleSaveChanges} style={saveButtonStyle}>
            Save changes
          </button>
        )}
      </div>

      {showLogoutDialog && (
        <div style={dialogOverlayStyle}>
          <div style={dialogBoxStyle}>
            <h2 style={dialogTitleStyle}>Logout</h2>
            <p style={dialogMessageStyle}>Are you sure you want to sign out?</p>
            <div style={dialogButtonContainerStyle}>
              <button onClick={cancelLogout} style={dialogCancelButtonStyle}>
                Cancel
              </button>
              <button onClick={confirmLogout} style={dialogConfirmButtonStyle}>
                Confirm Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const titleStyle: React.CSSProperties = {
  fontFamily: "Inter, sans-serif",
  fontWeight: 600,
  fontSize: "18px",
  color: "#222222",
  marginBottom: "20px",
};

const sectionStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  border: "1px solid #efefef",
  borderRadius: "8px",
  padding: "20px",
  marginBottom: "20px",
  width: "100%",
  boxSizing: "border-box",
};

const sectionHeaderStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px",
};

const sectionTitleStyle: React.CSSProperties = {
  fontFamily: "Inter, sans-serif",
  fontWeight: 500,
  fontSize: "18px",
  color: "#222222",
};

const profilePhotoStyle: React.CSSProperties = {
  width: "80px",
  height: "80px",
  borderRadius: "50%",
  objectFit: "cover",
};

const nameStyle: React.CSSProperties = {
  fontFamily: "Inter, sans-serif",
  fontWeight: 600,
  fontSize: "18px",
  color: "#222222",
  margin: 0,
};

const roleStyle: React.CSSProperties = {
  fontFamily: "Inter, sans-serif",
  fontSize: "14px",
  color: "#5c5c5c",
  margin: "5px 0 0 0",
};

const changePhotoButtonStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  color: "#222222",
  border: "0.6px solid #606060",
  borderRadius: "100px",
  padding: "8px 16px",
  fontSize: "14px",
  fontWeight: 500,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
};

const formRowStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "row",
  gap: "20px",
  flexWrap: "wrap",
};

const formGroupStyle: React.CSSProperties = {
  flex: "1 1 20px",
  display: "flex",
  flexDirection: "column",
  marginBottom: "10px",
};

const labelStyle: React.CSSProperties = {
  fontFamily: "Inter, sans-serif",
  fontSize: "14px",
  color: "#5c5c5c",
  marginBottom: "5px",
};

const inputStyle: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #efefef",
  fontSize: "14px",
  fontFamily: "Inter, sans-serif",
};

const editButtonStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  color: "#222222",
  border: "0.6px solid #606060",
  borderRadius: "100px",
  padding: "8px 16px",
  fontSize: "14px",
  fontWeight: 500,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

const logoutButtonStyle: React.CSSProperties = {
  padding: "10px 20px",
  backgroundColor: "#f1f2f3",
  color: "#222222",
  border: "none",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: 500,
  fontFamily: "Inter, sans-serif",
  cursor: "pointer",
};

const saveButtonStyle: React.CSSProperties = {
  padding: "10px 20px",
  backgroundColor: "#f564a9",
  color: "#ffffff",
  border: "none",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: 500,
  fontFamily: "Inter, sans-serif",
  cursor: "pointer",
};

const errorMessageStyle: React.CSSProperties = {
  color: "#ff0000",
  fontSize: "14px",
  marginTop: "10px",
};

const successMessageStyle: React.CSSProperties = {
  color: "#008000",
  fontSize: "14px",
  marginTop: "10px",
};

const dialogOverlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
  backdropFilter: "blur(5px)",
};

const dialogBoxStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
  maxWidth: "300px",
  width: "100%",
  textAlign: "center",
};

const dialogTitleStyle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "600",
  marginBottom: "12px",
  color: "#333",
};

const dialogMessageStyle: React.CSSProperties = {
  fontSize: "14px",
  marginBottom: "24px",
  color: "#666",
};

const dialogButtonContainerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
};

const dialogButtonBaseStyle: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: "500",
  cursor: "pointer",
  transition: "background-color 0.2s",
  border: "none",
  width: "48%",
};

const dialogCancelButtonStyle: React.CSSProperties = {
  ...dialogButtonBaseStyle,
  backgroundColor: "#f0f0f0",
  color: "#333",
};

const dialogConfirmButtonStyle: React.CSSProperties = {
  ...dialogButtonBaseStyle,
  backgroundColor: "#ff4d4f",
  color: "#fff",
};

export default Profile;
