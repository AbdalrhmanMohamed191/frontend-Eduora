
import { useEffect, useState } from "react";
import {
  User,
  ShieldCheck,
  Lock,
  Save,
  Eye,
  EyeOff,
  Mail,
  Phone,
  UserRound,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import api from "../../../services/api";
import "./AdminSettings.css";

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("profile");

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({
    fullName: "",
    phone: ""
  });

  const [password, setPassword] = useState({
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

  const getErrorMessage = (error, fallback) => {
    return error.response?.data?.message || fallback;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await api.get("/users/me");
        const currentUser = response.data.data.user;

        setUser(currentUser);

        setProfile({
          fullName: currentUser.fullName || "",
          phone: currentUser.phone || ""
        });
      } catch (error) {
        setMessage({
          type: "error",
          text: getErrorMessage(error, "Failed to load account information.")
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setMessage({ type: "", text: "" });

    if (profile.fullName.trim().length < 3) {
      setMessage({
        type: "error",
        text: "Full name must contain at least 3 characters."
      });
      return;
    }

    try {
      setSaving(true);

      const response = await api.patch("/users/me", {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim()
      });

      const updatedUser = response.data.data.user;

      setUser((prev) => ({
        ...prev,
        ...updatedUser
      }));

      setProfile({
        fullName: updatedUser.fullName,
        phone: updatedUser.phone || ""
      });

      setMessage({
        type: "success",
        text: "Your profile has been updated successfully."
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error, "Failed to update profile.")
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword((prev) => ({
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

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setMessage({ type: "", text: "" });

    if (!password.currentPassword || !password.newPassword) {
      setMessage({
        type: "error",
        text: "Please fill in all password fields."
      });
      return;
    }

    if (password.newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "New password must contain at least 8 characters."
      });
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setMessage({
        type: "error",
        text: "Password confirmation does not match."
      });
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.patch("/users/change-password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword
      });

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setMessage({
        type: "success",
        text:
          response.data.message ||
          "Password changed successfully. Please log in again on all devices."
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error, "Failed to change password.")
      });
    } finally {
      setChangingPassword(false);
    }
  };

  const tabs = [
    {
      id: "profile",
      label: "Profile",
      icon: UserRound,
      description: "Manage your personal information"
    },
    {
      id: "security",
      label: "Security",
      icon: ShieldCheck,
      description: "Manage your password and account security"
    }
  ];

  if (loading) {
    return (
      <div className="admin-settings-loading">
        <div className="settings-spinner"></div>
        <p>Loading your settings...</p>
      </div>
    );
  }

  return (
    <div className="admin-settings-page">
      <div className="settings-page-header">
        <div>
          <span className="settings-eyebrow">ACCOUNT MANAGEMENT</span>
          <h1>Settings</h1>
          <p>Manage your account information and security preferences.</p>
        </div>

        <div className="settings-header-icon">
          <User size={25} />
        </div>
      </div>

      {message.text && (
        <div className={`settings-alert ${message.type}`}>
          {message.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}

          <span>{message.text}</span>

          <button
            type="button"
            onClick={() => setMessage({ type: "", text: "" })}
          >
            ×
          </button>
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-navigation">
          <div className="settings-navigation-title">
            <span>SETTINGS MENU</span>
          </div>

          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                type="button"
                key={tab.id}
                className={`settings-nav-item ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMessage({ type: "", text: "" });
                }}
              >
                <span className="settings-nav-icon">
                  <Icon size={19} />
                </span>

                <span className="settings-nav-content">
                  <strong>{tab.label}</strong>
                  <small>{tab.description}</small>
                </span>
              </button>
            );
          })}
        </aside>

        <main className="settings-content">
          {activeTab === "profile" && (
            <section className="settings-card">
              <div className="settings-card-header">
                <div>
                  <h2>Personal Information</h2>
                  <p>Update your account details and personal information.</p>
                </div>

                <div className="settings-section-icon">
                  <UserRound size={21} />
                </div>
              </div>

              <div className="settings-profile-summary">
                <div className="settings-avatar">
                  {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
                </div>

                <div>
                  <h3>{user?.fullName}</h3>
                  <p>{user?.email}</p>
                  <span className="settings-role-badge">Administrator</span>
                </div>
              </div>

              <form onSubmit={handleProfileSubmit}>
                <div className="settings-form-grid">
                  <div className="settings-field">
                    <label>Full Name</label>

                    <div className="settings-input-wrapper">
                      <UserRound size={18} />

                      <input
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
                  </div>

                  <div className="settings-field">
                    <label>Email Address</label>

                    <div className="settings-input-wrapper disabled">
                      <Mail size={18} />

                      <input
                        type="email"
                        value={user?.email || ""}
                        disabled
                        readOnly
                      />
                    </div>

                    <small>Email address cannot be changed here.</small>
                  </div>

                  <div className="settings-field">
                    <label>Phone Number</label>

                    <div className="settings-input-wrapper">
                      <Phone size={18} />

                      <input
                        type="tel"
                        name="phone"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        placeholder="Enter your phone number"
                        maxLength={20}
                      />
                    </div>
                  </div>

                  <div className="settings-field">
                    <label>Account Role</label>

                    <div className="settings-input-wrapper disabled">
                      <ShieldCheck size={18} />

                      <input
                        type="text"
                        value="Administrator"
                        disabled
                        readOnly
                      />
                    </div>
                  </div>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={saving}
                  >
                    {saving ? (
                      "Saving..."
                    ) : (
                      <>
                        <Save size={17} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeTab === "security" && (
            <section className="settings-card">
              <div className="settings-card-header">
                <div>
                  <h2>Password & Security</h2>
                  <p>Keep your administrator account secure.</p>
                </div>

                <div className="settings-section-icon">
                  <Lock size={21} />
                </div>
              </div>

              <div className="security-info">
                <div className="security-info-icon">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <strong>Protect your account</strong>
                  <p>
                    Use a strong password that you do not use on other
                    websites.
                  </p>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit}>
                <div className="settings-password-fields">
                  {[
                    {
                      name: "currentPassword",
                      label: "Current Password",
                      key: "current"
                    },
                    {
                      name: "newPassword",
                      label: "New Password",
                      key: "new"
                    },
                    {
                      name: "confirmPassword",
                      label: "Confirm New Password",
                      key: "confirm"
                    }
                  ].map((field) => (
                    <div className="settings-field" key={field.name}>
                      <label>{field.label}</label>

                      <div className="settings-input-wrapper">
                        <Lock size={18} />

                        <input
                          type={showPasswords[field.key] ? "text" : "password"}
                          name={field.name}
                          value={password[field.name]}
                          onChange={handlePasswordChange}
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                          autoComplete="off"
                          required
                        />

                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility(field.key)
                          }
                          aria-label="Toggle password visibility"
                        >
                          {showPasswords[field.key] ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="password-requirements">
                  <strong>Password requirements</strong>
                  <p>
                    Your new password must contain at least 8 characters.
                  </p>
                </div>

                <div className="settings-form-footer">
                  <button
                    type="submit"
                    className="settings-save-btn"
                    disabled={changingPassword}
                  >
                    {changingPassword ? (
                      "Updating..."
                    ) : (
                      <>
                        <Lock size={17} />
                        Update Password
                      </>
                    )}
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

export default AdminSettings;
