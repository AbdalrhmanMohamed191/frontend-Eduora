
import { useEffect, useState } from "react";
import {
  UserRound,
  LockKeyhole,
  Save,
  Eye,
  EyeOff,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2
} from "lucide-react";

import api from "../../../services/api";
import "./StudentSettings.css";

const StudentSettings = () => {
  const [activeTab, setActiveTab] = useState("profile");

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: ""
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
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: ""
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const res = await api.get("/users/me");

      const user =
        res.data?.data?.user ||
        res.data?.user ||
        res.data?.data ||
        res.data;

      setProfile({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "student"
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to load profile."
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

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!profile.fullName.trim()) {
      setMessage({
        type: "error",
        text: "Full name is required."
      });
      return;
    }

    try {
      setSaving(true);

      await api.patch("/users/me", {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim()
      });

      setMessage({
        type: "success",
        text: "Your profile has been updated successfully."
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile."
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (
      !passwords.currentPassword ||
      !passwords.newPassword ||
      !passwords.confirmPassword
    ) {
      setMessage({
        type: "error",
        text: "Please fill in all password fields."
      });
      return;
    }

    if (passwords.newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "New password must be at least 8 characters."
      });
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({
        type: "error",
        text: "New password and confirmation do not match."
      });
      return;
    }

    try {
      setChangingPassword(true);

      await api.patch("/users/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setMessage({
        type: "success",
        text: "Your password has been changed successfully."
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to change password."
      });
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="student-settings-loading">
        <LoaderCircle className="settings-spinner" size={30} />
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="student-settings-page">
      <div className="student-settings-header">
        <div>
          <span className="settings-eyebrow">ACCOUNT MANAGEMENT</span>
          <h1>Settings</h1>
          <p>Manage your personal information and account security.</p>
        </div>
      </div>

      <div className="student-settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-account-preview">
            <div className="settings-avatar">
              {profile.fullName?.charAt(0)?.toUpperCase() || "S"}
            </div>

            <div className="settings-account-info">
              <h3>{profile.fullName || "Student"}</h3>
              <p>{profile.email}</p>
            </div>
          </div>

          <div className="settings-navigation">
            <button
              type="button"
              className={activeTab === "profile" ? "active" : ""}
              onClick={() => {
                setActiveTab("profile");
                setMessage({ type: "", text: "" });
              }}
            >
              <UserRound size={19} />
              <span>Personal Information</span>
            </button>

            <button
              type="button"
              className={activeTab === "security" ? "active" : ""}
              onClick={() => {
                setActiveTab("security");
                setMessage({ type: "", text: "" });
              }}
            >
              <LockKeyhole size={19} />
              <span>Password & Security</span>
            </button>
          </div>

          <div className="settings-security-note">
            <ShieldCheck size={21} />
            <div>
              <strong>Your account matters</strong>
              <p>Keep your information accurate and your password secure.</p>
            </div>
          </div>
        </aside>

        <main className="settings-content">
          {message.text && (
            <div className={`settings-alert ${message.type}`}>
              {message.type === "success" && <CheckCircle2 size={19} />}
              <span>{message.text}</span>
            </div>
          )}

          {activeTab === "profile" && (
            <section className="settings-section">
              <div className="settings-section-heading">
                <div className="settings-section-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>Update your personal details.</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile}>
                <div className="settings-form-grid">
                  <div className="settings-field full-width">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleProfileChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="settings-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={profile.email}
                      disabled
                    />
                    <small>Email address cannot be changed here.</small>
                  </div>

                  <div className="settings-field">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                      placeholder="Enter your phone number"
                    />
                  </div>

                  <div className="settings-field full-width">
                    <label>Account Type</label>
                    <input
                      type="text"
                      value={profile.role}
                      disabled
                    />
                  </div>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={saving}
                  >
                    {saving ? (
                      <LoaderCircle size={18} className="settings-spinner" />
                    ) : (
                      <Save size={18} />
                    )}
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeTab === "security" && (
            <section className="settings-section">
              <div className="settings-section-heading">
                <div className="settings-section-icon">
                  <LockKeyhole size={21} />
                </div>

                <div>
                  <h2>Password & Security</h2>
                  <p>Change your password to keep your account secure.</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword}>
                <div className="settings-password-fields">
                  <div className="settings-field">
                    <label>Current Password</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords.current ? "text" : "password"}
                        name="currentPassword"
                        value={passwords.currentPassword}
                        onChange={handlePasswordChange}
                        placeholder="Enter current password"
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("current")}
                        aria-label="Toggle current password visibility"
                      >
                        {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="settings-field">
                    <label>New Password</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        name="newPassword"
                        value={passwords.newPassword}
                        onChange={handlePasswordChange}
                        placeholder="Enter new password"
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("new")}
                        aria-label="Toggle new password visibility"
                      >
                        {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <small>Use at least 8 characters.</small>
                  </div>

                  <div className="settings-field">
                    <label>Confirm New Password</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords.confirm ? "text" : "password"}
                        name="confirmPassword"
                        value={passwords.confirmPassword}
                        onChange={handlePasswordChange}
                        placeholder="Confirm your new password"
                      />

                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility("confirm")}
                        aria-label="Toggle confirm password visibility"
                      >
                        {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={changingPassword}
                  >
                    {changingPassword ? (
                      <LoaderCircle size={18} className="settings-spinner" />
                    ) : (
                      <LockKeyhole size={18} />
                    )}
                    {changingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentSettings;
