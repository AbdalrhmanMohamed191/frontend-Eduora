
import { useCallback, useEffect, useState } from "react";
import {
  Settings,
  Building2,
  MapPin,
  Phone,
  Mail,
  BookOpen,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Info
} from "lucide-react";

import api from "../../../services/api";
import "./CenterSettings.css";

const SUBJECT_LABELS = {
  chemistry: "Chemistry",
  mathematics: "Mathematics",
  arabic: "Arabic",
  biology: "Biology",
  physics: "Physics",
  english: "English",
  other: "Other"
};

const INITIAL_FORM = {
  name: "",
  description: "",
  contactPhone: "",
  contactEmail: "",
  address: {
    city: "",
    area: "",
    street: "",
    details: ""
  }
};

const CenterSettings = () => {
  const [centers, setCenters] = useState([]);
  const [centerId, setCenterId] = useState("");

  const [form, setForm] = useState(INITIAL_FORM);
  const [subjects, setSubjects] = useState([]);
  const [centerStatus, setCenterStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ============================================
  // LOAD CENTERS
  // ============================================

  const loadCenters = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/centers/my-centers?page=1&limit=100"
      );

      const data = response.data?.data;

      const list = Array.isArray(data)
        ? data
        : data?.centers || [];

      const approvedCenters = list.filter(
        (center) =>
          center.status === "approved" &&
          center.isActive !== false
      );

      setCenters(approvedCenters);

      if (approvedCenters.length) {
        setCenterId((current) =>
          approvedCenters.some(
            (center) => center._id === current
          )
            ? current
            : approvedCenters[0]._id
        );
      } else {
        setCenterId("");
        setForm(INITIAL_FORM);
        setSubjects([]);
        setCenterStatus("");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load centers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ============================================
  // LOAD CENTER DETAILS
  // ============================================

  const loadCenterDetails = useCallback(async () => {
    if (!centerId) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/centers/${centerId}`
      );

      const center =
        response.data?.data?.center ||
        response.data?.data;

      if (!center) {
        throw new Error("Center data was not returned.");
      }

      setForm({
        name: center.name || "",
        description: center.description || "",
        contactPhone: center.contactPhone || "",
        contactEmail: center.contactEmail || "",

        address: {
          city: center.address?.city || "",
          area: center.address?.area || "",
          street: center.address?.street || "",
          details: center.address?.details || ""
        }
      });

      setSubjects(center.subjects || []);
      setCenterStatus(center.status || "");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load center details."
      );
    } finally {
      setLoading(false);
    }
  }, [centerId]);

  // ============================================
  // INITIAL LOAD
  // ============================================

  useEffect(() => {
    loadCenters();
  }, [loadCenters]);

  useEffect(() => {
    if (centerId) {
      loadCenterDetails();
    }
  }, [centerId, loadCenterDetails]);

  // ============================================
  // HANDLE INPUT CHANGE
  // ============================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("address.")) {
      const field = name.split(".")[1];

      setForm((prev) => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value
        }
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value
      }));
    }

    setSuccess("");
  };

  // ============================================
  // SAVE SETTINGS
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!centerId) return;

    if (!form.address.city.trim()) {
      setError("City is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        address: {
          city: form.address.city.trim(),
          area: form.address.area.trim(),
          street: form.address.street.trim(),
          details: form.address.details.trim()
        }
      };

      await api.patch(
        `/centers/${centerId}`,
        payload
      );

      setSuccess(
        "Center settings updated successfully."
      );

      await loadCenterDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update center settings."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // LOADING
  // ============================================

  if (loading && !centers.length) {
    return (
      <div className="cst-page">
        <div className="cst-loading">
          <RefreshCw
            className="cst-spin"
            size={28}
          />
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="cst-page">

      {/* HEADER */}

      <div className="cst-header">
        <div>
          <span className="cst-eyebrow">
            CENTER MANAGEMENT
          </span>

          <h1>Center Settings</h1>

          <p>
            Manage your center information and contact details.
          </p>
        </div>

        <div className="cst-header-icon">
          <Settings size={25} />
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="cst-alert cst-alert-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="cst-alert cst-alert-success">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      {/* NO CENTER */}

      {!centers.length ? (
        <div className="cst-empty">
          <Building2 size={38} />

          <h3>No approved center found</h3>

          <p>
            You need an approved center to manage its settings.
          </p>
        </div>
      ) : (
        <>

          {/* CENTER SELECTOR */}

          <div className="cst-center-selector">
            <label htmlFor="cst-center">
              SELECT CENTER
            </label>

            <select
              id="cst-center"
              value={centerId}
              onChange={(e) => setCenterId(e.target.value)}
            >
              {centers.map((center) => (
                <option
                  key={center._id}
                  value={center._id}
                >
                  {center.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="cst-reload"
              onClick={loadCenterDetails}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? "cst-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* CENTER CONTENT */}

          {centerId && (
            <>
              {/* STATUS */}

              <div className="cst-status-card">
                <div className="cst-status-icon">
                  <Building2 size={22} />
                </div>

                <div className="cst-status-info">
                  <h3>Center Status</h3>

                  <p>
                    Your center's current approval status.
                  </p>
                </div>

                <span
                  className={`cst-status-badge ${centerStatus}`}
                >
                  {centerStatus || "Unknown"}
                </span>
              </div>

              {/* SETTINGS FORM */}

              <form
                className="cst-form"
                onSubmit={handleSubmit}
              >

                {/* GENERAL INFORMATION */}

                <div className="cst-form-heading">
                  <div>
                    <h2>General Information</h2>

                    <p>
                      Update your center's basic information.
                    </p>
                  </div>

                  <Building2 size={21} />
                </div>

                <div className="cst-fields-grid">

                  <div className="cst-field">
                    <label htmlFor="cst-name">
                      Center Name
                    </label>

                    <input
                      id="cst-name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter center name"
                      minLength={3}
                      maxLength={150}
                      required
                    />
                  </div>

                  <div className="cst-field cst-full">
                    <label htmlFor="cst-description">
                      Description
                    </label>

                    <textarea
                      id="cst-description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Describe your educational center..."
                      rows={4}
                      maxLength={2000}
                    />

                    <small>
                      {form.description.length}/2000
                    </small>
                  </div>

                </div>

                <div className="cst-divider" />

                {/* CONTACT INFORMATION */}

                <div className="cst-form-heading">
                  <div>
                    <h2>Contact Information</h2>

                    <p>
                      How students and parents can reach your center.
                    </p>
                  </div>

                  <Phone size={21} />
                </div>

                <div className="cst-fields-grid">

                  <div className="cst-field">
                    <label htmlFor="cst-phone">
                      <Phone size={14} />
                      Phone Number
                    </label>

                    <input
                      id="cst-phone"
                      name="contactPhone"
                      type="tel"
                      value={form.contactPhone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="cst-field">
                    <label htmlFor="cst-email">
                      <Mail size={14} />
                      Email Address
                    </label>

                    <input
                      id="cst-email"
                      name="contactEmail"
                      type="email"
                      value={form.contactEmail}
                      onChange={handleChange}
                      placeholder="Enter email address"
                    />
                  </div>

                </div>

                <div className="cst-divider" />

                {/* ADDRESS */}

                <div className="cst-form-heading">
                  <div>
                    <h2>Center Address</h2>

                    <p>
                      Update the physical location of your center.
                    </p>
                  </div>

                  <MapPin size={21} />
                </div>

                <div className="cst-fields-grid">

                  <div className="cst-field">
                    <label htmlFor="cst-city">
                      City *
                    </label>

                    <input
                      id="cst-city"
                      name="address.city"
                      value={form.address.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      required
                    />
                  </div>

                  <div className="cst-field">
                    <label htmlFor="cst-area">
                      Area
                    </label>

                    <input
                      id="cst-area"
                      name="address.area"
                      value={form.address.area}
                      onChange={handleChange}
                      placeholder="Enter area"
                    />
                  </div>

                  <div className="cst-field">
                    <label htmlFor="cst-street">
                      Street
                    </label>

                    <input
                      id="cst-street"
                      name="address.street"
                      value={form.address.street}
                      onChange={handleChange}
                      placeholder="Enter street"
                    />
                  </div>

                  <div className="cst-field cst-full">
                    <label htmlFor="cst-details">
                      Address Details
                    </label>

                    <textarea
                      id="cst-details"
                      name="address.details"
                      value={form.address.details}
                      onChange={handleChange}
                      placeholder="Building number, floor, landmarks..."
                      rows={3}
                    />
                  </div>

                </div>

                <div className="cst-divider" />

                {/* SUBJECTS */}

                <div className="cst-form-heading">
                  <div>
                    <h2>Available Subjects</h2>

                    <p>
                      Subjects currently offered by your center.
                    </p>
                  </div>

                  <BookOpen size={21} />
                </div>

                <div className="cst-subjects">
                  {subjects.length ? (
                    subjects.map((subject) => (
                      <span
                        className="cst-subject"
                        key={subject}
                      >
                        {SUBJECT_LABELS[subject] || subject}
                      </span>
                    ))
                  ) : (
                    <p>No subjects added yet.</p>
                  )}
                </div>

                <div className="cst-info">
                  <Info size={17} />

                  <span>
                    To add or remove subjects, use the Subjects page.
                  </span>
                </div>

                {/* SAVE */}

                <div className="cst-form-footer">
                  <span>
                    Changes will be saved to this center only.
                  </span>

                  <button
                    type="submit"
                    className="cst-save"
                    disabled={saving || loading}
                  >
                    {saving ? (
                      <>
                        <RefreshCw
                          size={17}
                          className="cst-spin"
                        />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>

              </form>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default CenterSettings;
