
import { useEffect, useState } from "react";
import api from "../../../services/api";
import "./TeacherSettings.css";

const TeacherSettings = () => {
  const [user, setUser] = useState(null);

  const [profile, setProfile] = useState({
    fullName: "",
    phone: ""
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: ""
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: ""
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await api.get("/users/me");
      const currentUser = response.data?.data?.user;

      if (!currentUser) {
        throw new Error("Could not retrieve user information.");
      }

      setUser(currentUser);

      setProfile({
        fullName: currentUser.fullName || "",
        phone: currentUser.phone || ""
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.message ||
          "Failed to load your profile."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    setProfileMessage({ type: "", text: "" });

    const fullName = profile.fullName.trim();
    const phone = profile.phone.trim();

    if (fullName.length < 3 || fullName.length > 100) {
      setProfileMessage({
        type: "error",
        text: "Name must be between 3 and 100 characters."
      });
      return;
    }

    if (phone.length > 20) {
      setProfileMessage({
        type: "error",
        text: "Phone number cannot exceed 20 characters."
      });
      return;
    }

    try {
      setSavingProfile(true);

      const response = await api.patch("/users/me", {
        fullName,
        phone: phone || null
      });

      const updatedUser = response.data?.data?.user;

      if (updatedUser) {
        setUser((prev) => ({
          ...prev,
          ...updatedUser
        }));

        setProfile({
          fullName: updatedUser.fullName || fullName,
          phone: updatedUser.phone || ""
        });
      }

      setProfileMessage({
        type: "success",
        text: response.data?.message || "Profile updated successfully."
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to update your profile."
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage({ type: "", text: "" });

    const { currentPassword, newPassword, confirmPassword } = passwords;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "Please fill in all password fields."
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must contain at least 8 characters."
      });
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setPasswordMessage({
        type: "error",
        text: "New password is too long."
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match."
      });
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.patch("/users/change-password", {
        currentPassword,
        newPassword
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setPasswordMessage({
        type: "success",
        text:
          response.data?.message ||
          "Password changed successfully. Please log in again."
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to change your password."
      });
    } finally {
      setChangingPassword(false);
    }
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const getInitials = (name = "") => {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  if (loading) {
    return (
      <div className="teacher-settings-loading">
        <div className="settings-spinner"></div>
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="teacher-settings-page">
      <div className="settings-page-header">
        <div>
          <span className="settings-eyebrow">ACCOUNT MANAGEMENT</span>
          <h1>Settings</h1>
          <p>
            Manage your personal information and keep your account secure.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        {/* PROFILE SIDEBAR */}
        <aside className="settings-profile-card">
          <div className="settings-avatar">
            {user?.avatar?.url ? (
              <img src={user.avatar.url} alt={user.fullName} />
            ) : (
              <span>{getInitials(user?.fullName)}</span>
            )}
          </div>

          <h3>{user?.fullName || "Teacher"}</h3>
          <p className="settings-profile-email">{user?.email}</p>

          <div className="settings-profile-divider"></div>

          <div className="settings-profile-info">
            <div>
              <span>Account role</span>
              <strong>Teacher</strong>
            </div>

            <div>
              <span>Account status</span>
              <strong className={user?.isActive ? "status-active" : "status-inactive"}>
                <i></i>
                {user?.isActive ? "Active" : "Inactive"}
              </strong>
            </div>

            <div>
              <span>Email verification</span>
              <strong
                className={
                  user?.isEmailVerified
                    ? "status-active"
                    : "status-pending"
                }
              >
                <i></i>
                {user?.isEmailVerified ? "Verified" : "Not verified"}
              </strong>
            </div>

            <div>
              <span>Member since</span>
              <strong>
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric"
                    })
                  : "—"}
              </strong>
            </div>
          </div>
        </aside>

        {/* SETTINGS CONTENT */}
        <div className="settings-content">

          {/* PERSONAL INFORMATION */}
          <section className="settings-section">
            <div className="settings-section-header">
              <div className="settings-section-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 21V19C20 16.79 18.21 15 16 15H8C5.79 15 4 16.79 4 19V21"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="12"
                    cy="7"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </div>

              <div>
                <h2>Personal Information</h2>
                <p>Update your personal details and contact information.</p>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile}>
              <div className="settings-form-grid">
                <div className="settings-field">
                  <label htmlFor="settings-fullName">Full Name</label>
                  <input
                    id="settings-fullName"
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleProfileChange}
                    placeholder="Enter your full name"
                    minLength={3}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-email">Email Address</label>
                  <input
                    id="settings-email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                    readOnly
                  />
                  <small>Email address cannot be changed here.</small>
                </div>

                <div className="settings-field settings-field-full">
                  <label htmlFor="settings-phone">Phone Number</label>
                  <input
                    id="settings-phone"
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    placeholder="Enter your phone number"
                    maxLength={20}
                  />
                </div>
              </div>

              {profileMessage.text && (
                <div className={`settings-alert ${profileMessage.type}`}>
                  <span>
                    {profileMessage.type === "success" ? "✓" : "!"}
                  </span>
                  {profileMessage.text}
                </div>
              )}

              <div className="settings-form-footer">
                <button
                  type="submit"
                  className="settings-primary-btn"
                  disabled={savingProfile}
                >
                  {savingProfile ? (
                    <>
                      <span className="button-spinner"></span>
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* PASSWORD */}
          <section className="settings-section">
            <div className="settings-section-header">
              <div className="settings-section-icon">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="4"
                    y="10"
                    width="16"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V10"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M12 14V17"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div>
                <h2>Password & Security</h2>
                <p>Change your password to protect your account.</p>
              </div>
            </div>

            <form onSubmit={handleUpdatePassword}>
              <div className="settings-password-fields">
                <div className="settings-field">
                  <label htmlFor="currentPassword">Current Password</label>

                  <div className="settings-password-input">
                    <input
                      id="currentPassword"
                      type={showPasswords.current ? "text" : "password"}
                      name="currentPassword"
                      value={passwords.currentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => togglePassword("current")}
                      aria-label="Toggle current password visibility"
                    >
                      {showPasswords.current ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div className="settings-field">
                  <label htmlFor="newPassword">New Password</label>

                  <div className="settings-password-input">
                    <input
                      id="newPassword"
                      type={showPasswords.new ? "text" : "password"}
                      name="newPassword"
                      value={passwords.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => togglePassword("new")}
                      aria-label="Toggle new password visibility"
                    >
                      {showPasswords.new ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div className="settings-field">
                  <label htmlFor="confirmPassword">Confirm New Password</label>

                  <div className="settings-password-input">
                    <input
                      id="confirmPassword"
                      type={showPasswords.confirm ? "text" : "password"}
                      name="confirmPassword"
                      value={passwords.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => togglePassword("confirm")}
                      aria-label="Toggle password confirmation visibility"
                    >
                      {showPasswords.confirm ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="settings-password-hint">
                <span>i</span>
                Your new password must contain at least 8 characters.
              </div>

              {passwordMessage.text && (
                <div className={`settings-alert ${passwordMessage.type}`}>
                  <span>
                    {passwordMessage.type === "success" ? "✓" : "!"}
                  </span>
                  {passwordMessage.text}
                </div>
              )}

              <div className="settings-form-footer">
                <button
                  type="submit"
                  className="settings-primary-btn"
                  disabled={changingPassword}
                >
                  {changingPassword ? (
                    <>
                      <span className="button-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* ACCOUNT SECURITY NOTE */}
          <div className="settings-security-note">
            <div className="settings-security-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 22S20 18 20 11V5L12 2L4 5V11C4 18 12 22 12 22Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 12L11 14L15 10"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <h3>Your account security matters</h3>
              <p>
                Never share your password with anyone. After changing your
                password, your active refresh tokens will be revoked and you
                may need to log in again.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TeacherSettings;
