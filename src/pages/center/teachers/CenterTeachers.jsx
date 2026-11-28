
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  Mail,
  BookOpen,
  Pencil,
  Trash2,
  X,
  Send,
  RefreshCw,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  GraduationCap
} from "lucide-react";

import api from "../../../services/api";
import "./CenterTeachers.css";

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getSubjectLabel = (subject) =>
  SUBJECTS.find((item) => item.value === subject)?.label || subject;

function CenterTeachers() {
  const [centers, setCenters] = useState([]);
  const [selectedCenterId, setSelectedCenterId] = useState("");

  const [teachers, setTeachers] = useState([]);
  const [invitations, setInvitations] = useState([]);

  const [activeTab, setActiveTab] = useState("teachers");
  const [searchTerm, setSearchTerm] = useState("");

  const [centersLoading, setCentersLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSubjects, setInviteSubjects] = useState([]);
  const [sendingInvitation, setSendingInvitation] = useState(false);

  const [editingTeacher, setEditingTeacher] = useState(null);
  const [editSubjects, setEditSubjects] = useState([]);
  const [savingSubjects, setSavingSubjects] = useState(false);

  const [processingId, setProcessingId] = useState("");

  const selectedCenter = centers.find(
    (center) => center._id === selectedCenterId
  );

  const availableSubjects = selectedCenter?.subjects || [];
  const isApproved = selectedCenter?.status === "approved";

  // ============================================
  // LOAD CENTERS
  // ============================================

  const fetchCenters = async () => {
    try {
      setCentersLoading(true);
      setPageError("");

      const response = await api.get("/centers/my-centers", {
        params: {
          page: 1,
          limit: 100
        }
      });

      const centerList = response.data?.data?.centers || [];

      setCenters(centerList);

      if (centerList.length > 0) {
        setSelectedCenterId((currentId) => {
          const stillExists = centerList.some(
            (center) => center._id === currentId
          );

          return stillExists ? currentId : centerList[0]._id;
        });
      } else {
        setSelectedCenterId("");
      }
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to load your centers.")
      );
    } finally {
      setCentersLoading(false);
    }
  };

  // ============================================
  // LOAD TEACHERS AND INVITATIONS
  // ============================================

  const fetchCenterData = async (centerId) => {
    if (!centerId) return;

    try {
      setLoading(true);
      setPageError("");

      const [teachersResponse, invitationsResponse] =
        await Promise.all([
          api.get(`/teacher-invitations/${centerId}/teachers`),
          api.get(`/teacher-invitations/${centerId}`)
        ]);

      setTeachers(
        teachersResponse.data?.data?.teachers || []
      );

      setInvitations(
        invitationsResponse.data?.data?.invitations || []
      );
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to load teachers data.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  useEffect(() => {
    if (selectedCenterId) {
      fetchCenterData(selectedCenterId);
    } else {
      setTeachers([]);
      setInvitations([]);
    }
  }, [selectedCenterId]);

  // ============================================
  // NOTIFICATIONS
  // ============================================

  const showSuccess = (message) => {
    setSuccessMessage(message);

    window.setTimeout(() => {
      setSuccessMessage("");
    }, 3500);
  };

  // ============================================
  // SUBJECT SELECTION
  // ============================================

  const toggleSubject = (subject, selected, setSelected) => {
    setSelected((current) =>
      current.includes(subject)
        ? current.filter((item) => item !== subject)
        : [...current, subject]
    );
  };

  // ============================================
  // SEND INVITATION
  // ============================================

  const handleSendInvitation = async (event) => {
    event.preventDefault();

    if (!selectedCenterId) return;

    if (!inviteEmail.trim()) {
      setPageError("Please enter the teacher's email.");
      return;
    }

    if (inviteSubjects.length === 0) {
      setPageError("Please select at least one subject.");
      return;
    }

    try {
      setSendingInvitation(true);
      setPageError("");

      await api.post(
        `/teacher-invitations/${selectedCenterId}`,
        {
          email: inviteEmail.trim().toLowerCase(),
          subjects: inviteSubjects
        }
      );

      setInviteEmail("");
      setInviteSubjects([]);
      setShowInviteForm(false);

      await fetchCenterData(selectedCenterId);

      showSuccess("Teacher invitation sent successfully.");
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to send invitation.")
      );
    } finally {
      setSendingInvitation(false);
    }
  };

  // ============================================
  // EDIT TEACHER SUBJECTS
  // ============================================

  const openEditModal = (relationship) => {
    setEditingTeacher(relationship);
    setEditSubjects(relationship.subjects || []);
    setPageError("");
  };

  const handleUpdateSubjects = async (event) => {
    event.preventDefault();

    if (!editingTeacher || !selectedCenterId) return;

    if (editSubjects.length === 0) {
      setPageError("Please select at least one subject.");
      return;
    }

    const teacherId = editingTeacher.teacher?._id;

    if (!teacherId) {
      setPageError("Teacher information is unavailable.");
      return;
    }

    try {
      setSavingSubjects(true);
      setPageError("");

      await api.patch(
        `/centers/${selectedCenterId}/teachers/${teacherId}/subjects`,
        {
          subjects: editSubjects
        }
      );

      setEditingTeacher(null);

      await fetchCenterData(selectedCenterId);

      showSuccess("Teacher subjects updated successfully.");
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to update teacher subjects.")
      );
    } finally {
      setSavingSubjects(false);
    }
  };

  // ============================================
  // REMOVE TEACHER
  // ============================================

  const handleRemoveTeacher = async (relationship) => {
    const teacher = relationship.teacher;

    if (!teacher?._id || !selectedCenterId) return;

    const confirmed = window.confirm(
      `Are you sure you want to remove ${teacher.fullName} from this center?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(teacher._id);
      setPageError("");

      await api.delete(
        `/centers/${selectedCenterId}/teachers/${teacher._id}`
      );

      setTeachers((current) =>
        current.filter(
          (item) => item.teacher?._id !== teacher._id
        )
      );

      showSuccess("Teacher removed from center successfully.");
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to remove teacher.")
      );
    } finally {
      setProcessingId("");
    }
  };

  // ============================================
  // CANCEL INVITATION
  // ============================================

  const handleCancelInvitation = async (invitation) => {
    if (!window.confirm("Are you sure you want to cancel this invitation?")) {
      return;
    }

    try {
      setProcessingId(invitation._id);
      setPageError("");

      await api.patch(
        `/teacher-invitations/${invitation._id}/cancel`
      );

      setInvitations((current) =>
        current.map((item) =>
          item._id === invitation._id
            ? { ...item, status: "cancelled" }
            : item
        )
      );

      showSuccess("Invitation cancelled successfully.");
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to cancel invitation.")
      );
    } finally {
      setProcessingId("");
    }
  };

  // ============================================
  // FILTER DATA
  // ============================================

  const filteredTeachers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return teachers;

    return teachers.filter((relationship) => {
      const teacher = relationship.teacher;

      return (
        teacher?.fullName?.toLowerCase().includes(search) ||
        teacher?.email?.toLowerCase().includes(search) ||
        relationship.subjects?.some((subject) =>
          getSubjectLabel(subject).toLowerCase().includes(search)
        )
      );
    });
  }, [teachers, searchTerm]);

  const filteredInvitations = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return invitations;

    return invitations.filter((invitation) => {
      const teacher = invitation.teacher;

      return (
        teacher?.fullName?.toLowerCase().includes(search) ||
        teacher?.email?.toLowerCase().includes(search) ||
        invitation.status?.toLowerCase().includes(search)
      );
    });
  }, [invitations, searchTerm]);

  const pendingInvitations = invitations.filter(
    (item) => item.status === "pending"
  ).length;

  // ============================================
  // LOADING / EMPTY STATES
  // ============================================

  if (centersLoading) {
    return (
      <div className="ct-page">
        <div className="ct-loading">
          <RefreshCw className="ct-spin" size={28} />
          <p>Loading your centers...</p>
        </div>
      </div>
    );
  }

  if (centers.length === 0) {
    return (
      <div className="ct-page">
        <div className="ct-empty-state">
          <div className="ct-empty-icon">
            <GraduationCap size={34} />
          </div>

          <h3>No Centers Found</h3>

          <p>
            You need to have a center before you can manage its teachers.
          </p>

          {pageError && (
            <div className="ct-alert ct-alert-error">
              <AlertCircle size={18} />
              {pageError}
            </div>
          )}

          <button
            className="ct-btn ct-btn-outline"
            onClick={fetchCenters}
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN PAGE
  // ============================================

  return (
    <div className="ct-page">
      {/* HEADER */}
      <div className="ct-header">
        <div>
          <span className="ct-eyebrow">CENTER MANAGEMENT</span>
          <h1>Teachers</h1>
          <p>
            Manage your teaching team, invitations and assigned subjects.
          </p>
        </div>

        <button
          className="ct-btn ct-btn-primary"
          onClick={() => {
            setShowInviteForm((current) => !current);
            setPageError("");
          }}
          disabled={!isApproved}
          title={
            !isApproved
              ? "Only approved centers can invite teachers."
              : ""
          }
        >
          <Plus size={18} />
          Invite Teacher
        </button>
      </div>

      {/* CENTER SELECTOR */}
      <div className="ct-center-selector">
        <div className="ct-selector-icon">
          <GraduationCap size={21} />
        </div>

        <div className="ct-selector-content">
          <label htmlFor="ct-center-select">Selected Center</label>

          <select
            id="ct-center-select"
            value={selectedCenterId}
            onChange={(event) => {
              setSelectedCenterId(event.target.value);
              setShowInviteForm(false);
              setEditingTeacher(null);
              setSearchTerm("");
            }}
          >
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>

        <span
          className={`ct-status ${
            selectedCenter?.status === "approved"
              ? "status-approved"
              : "status-pending"
          }`}
        >
          {selectedCenter?.status || "Unknown"}
        </span>
      </div>

      {/* ALERTS */}
      {pageError && (
        <div className="ct-alert ct-alert-error">
          <AlertCircle size={18} />
          <span>{pageError}</span>
          <button onClick={() => setPageError("")} aria-label="Close">
            <X size={17} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="ct-alert ct-alert-success">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
          <button
            onClick={() => setSuccessMessage("")}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* CENTER APPROVAL NOTICE */}
      {!isApproved && (
        <div className="ct-alert ct-alert-warning">
          <AlertCircle size={19} />
          <span>
            This center must be approved before you can invite teachers
            or update their subjects.
          </span>
        </div>
      )}

      {/* STATISTICS */}
      <div className="ct-stats-grid">
        <div className="ct-stat-card">
          <div className="ct-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <span>Total Teachers</span>
            <h3>{teachers.length}</h3>
          </div>
        </div>

        <div className="ct-stat-card">
          <div className="ct-stat-icon orange">
            <Clock3 size={22} />
          </div>
          <div>
            <span>Pending Invitations</span>
            <h3>{pendingInvitations}</h3>
          </div>
        </div>

        <div className="ct-stat-card">
          <div className="ct-stat-icon green">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Available Subjects</span>
            <h3>{availableSubjects.length}</h3>
          </div>
        </div>
      </div>

      {/* INVITE FORM */}
      {showInviteForm && (
        <div className="ct-panel ct-invite-panel">
          <div className="ct-panel-heading">
            <div>
              <h3>Invite a Teacher</h3>
              <p>
                Send an invitation to an existing Eduora teacher account.
              </p>
            </div>

            <button
              className="ct-icon-btn"
              onClick={() => setShowInviteForm(false)}
              aria-label="Close invitation form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSendInvitation}>
            <div className="ct-form-group">
              <label htmlFor="ct-invite-email">Teacher Email</label>

              <div className="ct-input-wrapper">
                <Mail size={18} />
                <input
                  id="ct-invite-email"
                  type="email"
                  placeholder="teacher@example.com"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  required
                />
              </div>

              <small>
                The teacher must already have a registered teacher account.
              </small>
            </div>

            <div className="ct-form-group">
              <label>Select Teaching Subjects</label>

              <div className="ct-subject-grid">
                {availableSubjects.map((subject) => (
                  <label
                    className={`ct-subject-option ${
                      inviteSubjects.includes(subject) ? "selected" : ""
                    }`}
                    key={subject}
                  >
                    <input
                      type="checkbox"
                      checked={inviteSubjects.includes(subject)}
                      onChange={() =>
                        toggleSubject(
                          subject,
                          inviteSubjects,
                          setInviteSubjects
                        )
                      }
                    />
                    <span>{getSubjectLabel(subject)}</span>
                  </label>
                ))}
              </div>

              {availableSubjects.length === 0 && (
                <small className="ct-inline-warning">
                  No subjects are configured for this center.
                </small>
              )}
            </div>

            <div className="ct-form-actions">
              <button
                type="button"
                className="ct-btn ct-btn-outline"
                onClick={() => setShowInviteForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="ct-btn ct-btn-primary"
                disabled={
                  sendingInvitation ||
                  !isApproved ||
                  availableSubjects.length === 0
                }
              >
                {sendingInvitation ? (
                  <RefreshCw className="ct-spin" size={17} />
                ) : (
                  <Send size={17} />
                )}
                {sendingInvitation ? "Sending..." : "Send Invitation"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TABS AND SEARCH */}
      <div className="ct-toolbar">
        <div className="ct-tabs">
          <button
            className={activeTab === "teachers" ? "active" : ""}
            onClick={() => {
              setActiveTab("teachers");
              setSearchTerm("");
            }}
          >
            <Users size={17} />
            Teachers
            <span>{teachers.length}</span>
          </button>

          <button
            className={activeTab === "invitations" ? "active" : ""}
            onClick={() => {
              setActiveTab("invitations");
              setSearchTerm("");
            }}
          >
            <Mail size={17} />
            Invitations
            <span>{invitations.length}</span>
          </button>
        </div>

        <div className="ct-search">
          <Search size={18} />
          <input
            type="text"
            placeholder={
              activeTab === "teachers"
                ? "Search teachers..."
                : "Search invitations..."
            }
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
      </div>

      {/* CONTENT */}
      <div className="ct-panel ct-content-panel">
        {loading ? (
          <div className="ct-loading">
            <RefreshCw className="ct-spin" size={26} />
            <p>Loading data...</p>
          </div>
        ) : activeTab === "teachers" ? (
          <>
            <div className="ct-panel-heading">
              <div>
                <h3>Teaching Team</h3>
                <p>
                  Teachers currently assigned to {selectedCenter?.name}.
                </p>
              </div>

              <button
                className="ct-refresh-btn"
                onClick={() => fetchCenterData(selectedCenterId)}
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            {filteredTeachers.length === 0 ? (
              <div className="ct-empty-inline">
                <div className="ct-empty-icon">
                  <Users size={28} />
                </div>

                <h3>
                  {searchTerm ? "No Teachers Found" : "No Teachers Yet"}
                </h3>

                <p>
                  {searchTerm
                    ? "Try another search term."
                    : "Invite teachers to start building your teaching team."}
                </p>

                {!searchTerm && isApproved && (
                  <button
                    className="ct-btn ct-btn-primary"
                    onClick={() => setShowInviteForm(true)}
                  >
                    <Plus size={17} />
                    Invite Your First Teacher
                  </button>
                )}
              </div>
            ) : (
              <div className="ct-teachers-list">
                {filteredTeachers.map((relationship) => {
                  const teacher = relationship.teacher;

                  if (!teacher) return null;

                  return (
                    <div
                      className="ct-teacher-card"
                      key={relationship._id}
                    >
                      <div className="ct-teacher-main">
                        <div className="ct-avatar">
                          {teacher.avatar?.url ? (
                            <img
                              src={teacher.avatar.url}
                              alt={teacher.fullName}
                            />
                          ) : (
                            teacher.fullName?.charAt(0)?.toUpperCase() || "T"
                          )}
                        </div>

                        <div className="ct-teacher-info">
                          <div className="ct-teacher-name-row">
                            <h4>{teacher.fullName}</h4>

                            <span
                              className={`ct-status ${
                                teacher.isActive
                                  ? "status-approved"
                                  : "status-inactive"
                              }`}
                            >
                              {teacher.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>

                          <p>
                            <Mail size={14} />
                            {teacher.email}
                          </p>

                          {teacher.phone && (
                            <p>
                              <span className="ct-phone-label">Phone:</span>
                              {teacher.phone}
                            </p>
                          )}

                          <div className="ct-teacher-subjects">
                            {relationship.subjects?.map((subject) => (
                              <span key={subject}>
                                {getSubjectLabel(subject)}
                              </span>
                            ))}
                          </div>

                          <small className="ct-joined-date">
                            Joined {formatDate(relationship.joinedAt)}
                          </small>
                        </div>
                      </div>

                      <div className="ct-teacher-actions">
                        <button
                          className="ct-action-btn edit"
                          onClick={() => openEditModal(relationship)}
                          disabled={!isApproved}
                          title="Edit subjects"
                        >
                          <Pencil size={16} />
                          <span>Edit Subjects</span>
                        </button>

                        <button
                          className="ct-action-btn remove"
                          onClick={() =>
                            handleRemoveTeacher(relationship)
                          }
                          disabled={processingId === teacher._id}
                          title="Remove teacher"
                        >
                          {processingId === teacher._id ? (
                            <RefreshCw className="ct-spin" size={16} />
                          ) : (
                            <Trash2 size={16} />
                          )}
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="ct-panel-heading">
              <div>
                <h3>Teacher Invitations</h3>
                <p>
                  Track invitations sent to teachers from this center.
                </p>
              </div>

              <button
                className="ct-refresh-btn"
                onClick={() => fetchCenterData(selectedCenterId)}
                title="Refresh"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            {filteredInvitations.length === 0 ? (
              <div className="ct-empty-inline">
                <div className="ct-empty-icon">
                  <Mail size={28} />
                </div>

                <h3>No Invitations Found</h3>

                <p>
                  {searchTerm
                    ? "Try another search term."
                    : "Invitations you send will appear here."}
                </p>
              </div>
            ) : (
              <div className="ct-invitations-list">
                {filteredInvitations.map((invitation) => {
                  const teacher = invitation.teacher;

                  return (
                    <div
                      className="ct-invitation-card"
                      key={invitation._id}
                    >
                      <div className="ct-invitation-icon">
                        <Mail size={21} />
                      </div>

                      <div className="ct-invitation-info">
                        <h4>
                          {teacher?.fullName || "Teacher"}
                        </h4>

                        <p>
                          {teacher?.email || "Teacher information unavailable"}
                        </p>

                        <div className="ct-teacher-subjects">
                          {invitation.subjects?.map((subject) => (
                            <span key={subject}>
                              {getSubjectLabel(subject)}
                            </span>
                          ))}
                        </div>

                        <small>
                          Sent {formatDate(invitation.createdAt)}
                          {invitation.expiresAt &&
                            ` · Expires ${formatDate(invitation.expiresAt)}`}
                        </small>
                      </div>

                      <div className="ct-invitation-actions">
                        <span
                          className={`ct-status status-${invitation.status}`}
                        >
                          {invitation.status}
                        </span>

                        {invitation.status === "pending" && (
                          <button
                            className="ct-action-btn remove"
                            onClick={() =>
                              handleCancelInvitation(invitation)
                            }
                            disabled={processingId === invitation._id}
                          >
                            {processingId === invitation._id ? (
                              <RefreshCw
                                className="ct-spin"
                                size={16}
                              />
                            ) : (
                              <XCircle size={16} />
                            )}
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* EDIT SUBJECTS MODAL */}
      {editingTeacher && (
        <div
          className="ct-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditingTeacher(null);
            }
          }}
        >
          <div className="ct-modal">
            <div className="ct-modal-header">
              <div>
                <h3>Edit Teacher Subjects</h3>
                <p>
                  {editingTeacher.teacher?.fullName}
                </p>
              </div>

              <button
                className="ct-icon-btn"
                onClick={() => setEditingTeacher(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateSubjects}>
              <div className="ct-form-group">
                <label>Available Center Subjects</label>

                <div className="ct-subject-grid">
                  {availableSubjects.map((subject) => (
                    <label
                      className={`ct-subject-option ${
                        editSubjects.includes(subject) ? "selected" : ""
                      }`}
                      key={subject}
                    >
                      <input
                        type="checkbox"
                        checked={editSubjects.includes(subject)}
                        onChange={() =>
                          toggleSubject(
                            subject,
                            editSubjects,
                            setEditSubjects
                          )
                        }
                      />
                      <span>{getSubjectLabel(subject)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="ct-form-actions">
                <button
                  type="button"
                  className="ct-btn ct-btn-outline"
                  onClick={() => setEditingTeacher(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ct-btn ct-btn-primary"
                  disabled={savingSubjects || !isApproved}
                >
                  {savingSubjects ? (
                    <RefreshCw className="ct-spin" size={17} />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                  {savingSubjects ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CenterTeachers;
