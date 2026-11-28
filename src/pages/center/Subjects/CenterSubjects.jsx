
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Trash2,
  RefreshCw,
  GraduationCap,
  AlertCircle,
  X,
  CheckCircle2,
  Users,
  Layers,
  Search
} from "lucide-react";

import api from "../../../services/api";
import "./CenterSubjects.css";

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry", arabic: "كيمياء" },
  { value: "mathematics", label: "Mathematics", arabic: "رياضيات" },
  { value: "arabic", label: "Arabic", arabic: "لغة عربية" },
  { value: "biology", label: "Biology", arabic: "أحياء" },
  { value: "physics", label: "Physics", arabic: "فيزياء" },
  { value: "english", label: "English", arabic: "لغة إنجليزية" },
  { value: "other", label: "Other", arabic: "أخرى" }
];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const getSubjectInfo = (value) =>
  SUBJECTS.find((subject) => subject.value === value) || {
    value,
    label: value,
    arabic: ""
  };

function CenterSubjects() {
  const [centers, setCenters] = useState([]);
  const [selectedCenterId, setSelectedCenterId] = useState("");

  const [subjects, setSubjects] = useState([]);
  const [loadingCenters, setLoadingCenters] = useState(true);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [addingSubject, setAddingSubject] = useState(false);
  const [deletingSubject, setDeletingSubject] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [search, setSearch] = useState("");

  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [subjectToDelete, setSubjectToDelete] = useState(null);

  const selectedCenter = centers.find(
    (center) => center._id === selectedCenterId
  );

  // ============================================
  // LOAD CENTERS
  // ============================================

  const fetchCenters = useCallback(async () => {
    try {
      setLoadingCenters(true);
      setPageError("");

      const response = await api.get("/centers/my-centers", {
        params: {
          page: 1,
          limit: 100
        }
      });

      const centerList = (
        response.data?.data?.centers || []
      ).filter(
        (center) =>
          center.status === "approved" &&
          center.isActive !== false
      );

      setCenters(centerList);

      setSelectedCenterId((currentId) => {
        if (centerList.some((center) => center._id === currentId)) {
          return currentId;
        }

        return centerList[0]?._id || "";
      });
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to load your centers.")
      );
    } finally {
      setLoadingCenters(false);
    }
  }, []);

  // ============================================
  // LOAD CENTER SUBJECTS
  // ============================================

  const fetchSubjects = useCallback(async () => {
    if (!selectedCenterId) {
      setSubjects([]);
      return;
    }

    try {
      setLoadingSubjects(true);
      setPageError("");

      const response = await api.get(
        `/centers/${selectedCenterId}/subjects`
      );

      const data = response.data?.data || {};

      setSubjects(data.subjects || []);
    } catch (error) {
      setSubjects([]);

      setPageError(
        getErrorMessage(error, "Failed to load center subjects.")
      );
    } finally {
      setLoadingSubjects(false);
    }
  }, [selectedCenterId]);

  // ============================================
  // INITIAL LOAD
  // ============================================

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  useEffect(() => {
    if (selectedCenterId) {
      fetchSubjects();
    } else {
      setSubjects([]);
    }
  }, [selectedCenterId, fetchSubjects]);

  // ============================================
  // AVAILABLE SUBJECTS
  // ============================================

  const availableSubjects = useMemo(() => {
    const existingSubjects = subjects.map(
      (subject) => subject.name
    );

    return SUBJECTS.filter(
      (subject) => !existingSubjects.includes(subject.value)
    );
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return subjects;

    return subjects.filter((subject) => {
      const info = getSubjectInfo(subject.name);

      return (
        info.label.toLowerCase().includes(searchValue) ||
        info.arabic.includes(searchValue) ||
        subject.name.toLowerCase().includes(searchValue)
      );
    });
  }, [subjects, search]);

  const totalTeacherAssignments = useMemo(
    () =>
      subjects.reduce(
        (total, subject) => total + (subject.teacherCount || 0),
        0
      ),
    [subjects]
  );

  // ============================================
  // ADD SUBJECT
  // ============================================

  const handleAddSubject = async (event) => {
    event.preventDefault();

    if (!selectedCenterId || !newSubject) return;

    try {
      setAddingSubject(true);
      setPageError("");
      setSuccessMessage("");

      const response = await api.post(
        `/centers/${selectedCenterId}/subjects`,
        {
          subject: newSubject
        }
      );

      setSuccessMessage(
        response.data?.message || "Subject added successfully."
      );

      setNewSubject("");
      setShowAddForm(false);

      await fetchSubjects();
    } catch (error) {
      setPageError(
        getErrorMessage(error, "Failed to add this subject.")
      );
    } finally {
      setAddingSubject(false);
    }
  };

  // ============================================
  // DELETE SUBJECT
  // ============================================

  const handleDeleteSubject = async () => {
    if (!selectedCenterId || !subjectToDelete) return;

    const subjectName = subjectToDelete;

    try {
      setDeletingSubject(subjectName);
      setPageError("");
      setSuccessMessage("");

      const response = await api.delete(
        `/centers/${selectedCenterId}/subjects/${encodeURIComponent(
          subjectName
        )}`
      );

      setSuccessMessage(
        response.data?.message || "Subject removed successfully."
      );

      setSubjectToDelete(null);

      await fetchSubjects();
    } catch (error) {
      setPageError(
        getErrorMessage(
          error,
          "Failed to remove this subject."
        )
      );
    } finally {
      setDeletingSubject("");
    }
  };

  // ============================================
  // REFRESH
  // ============================================

  const handleRefresh = async () => {
    setSuccessMessage("");
    await fetchSubjects();
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (loadingCenters) {
    return (
      <div className="csu-page">
        <div className="csu-loading">
          <RefreshCw className="csu-spin" size={28} />
          <p>Loading your centers...</p>
        </div>
      </div>
    );
  }

  // ============================================
  // NO CENTERS
  // ============================================

  if (centers.length === 0) {
    return (
      <div className="csu-page">
        <div className="csu-empty-state">
          <div className="csu-empty-icon">
            <GraduationCap size={35} />
          </div>

          <h3>No Approved Centers</h3>

          <p>
            You need an approved and active center before you can
            manage its subjects.
          </p>

          {pageError && (
            <div className="csu-alert csu-alert-error">
              <AlertCircle size={18} />
              <span>{pageError}</span>
            </div>
          )}

          <button
            type="button"
            className="csu-btn csu-btn-outline"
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
    <div className="csu-page">
      {/* HEADER */}
      <div className="csu-header">
        <div>
          <span className="csu-eyebrow">CENTER MANAGEMENT</span>
          <h1>Center Subjects</h1>
          <p>
            Manage the subjects offered by your center and monitor
            the teachers assigned to each one.
          </p>
        </div>

        <button
          type="button"
          className="csu-btn csu-btn-outline"
          onClick={handleRefresh}
          disabled={loadingSubjects}
        >
          <RefreshCw
            size={17}
            className={loadingSubjects ? "csu-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* CENTER SELECTOR */}
      <div className="csu-center-selector">
        <div className="csu-selector-icon">
          <GraduationCap size={22} />
        </div>

        <div className="csu-selector-content">
          <label htmlFor="csu-center-select">
            Selected Center
          </label>

          <select
            id="csu-center-select"
            value={selectedCenterId}
            onChange={(event) => {
              setSelectedCenterId(event.target.value);
              setPageError("");
              setSuccessMessage("");
              setSearch("");
              setShowAddForm(false);
              setSubjectToDelete(null);
            }}
          >
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>

        <span className="csu-status">
          Approved
        </span>
      </div>

      {/* ALERTS */}
      {pageError && (
        <div className="csu-alert csu-alert-error">
          <AlertCircle size={18} />
          <span>{pageError}</span>

          <button
            type="button"
            onClick={() => setPageError("")}
            aria-label="Close error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="csu-alert csu-alert-success">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Close message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="csu-stats-grid">
        <div className="csu-stat-card">
          <div className="csu-stat-icon purple">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Total Subjects</span>
            <h3>{subjects.length}</h3>
          </div>
        </div>

        <div className="csu-stat-card">
          <div className="csu-stat-icon green">
            <Users size={22} />
          </div>

          <div>
            <span>Teacher Assignments</span>
            <h3>{totalTeacherAssignments}</h3>
          </div>
        </div>

        <div className="csu-stat-card">
          <div className="csu-stat-icon orange">
            <Layers size={22} />
          </div>

          <div>
            <span>Available to Add</span>
            <h3>{availableSubjects.length}</h3>
          </div>
        </div>
      </div>

      {/* SUBJECTS PANEL */}
      <div className="csu-panel">
        <div className="csu-panel-header">
          <div>
            <h3>Subjects</h3>
            <p>
              {selectedCenter?.name} · {subjects.length} subjects
            </p>
          </div>

          <button
            type="button"
            className="csu-btn csu-btn-primary"
            onClick={() => {
              setShowAddForm((current) => !current);
              setPageError("");
            }}
            disabled={availableSubjects.length === 0}
          >
            {showAddForm ? <X size={17} /> : <Plus size={18} />}
            {showAddForm ? "Cancel" : "Add Subject"}
          </button>
        </div>

        {/* ADD SUBJECT FORM */}
        {showAddForm && (
          <form
            className="csu-add-form"
            onSubmit={handleAddSubject}
          >
            <div className="csu-add-form-info">
              <h4>Add a subject</h4>
              <p>
                Choose a subject to make it available in your center.
              </p>
            </div>

            <div className="csu-add-controls">
              <select
                value={newSubject}
                onChange={(event) => setNewSubject(event.target.value)}
                required
              >
                <option value="">Select a subject</option>

                {availableSubjects.map((subject) => (
                  <option
                    key={subject.value}
                    value={subject.value}
                  >
                    {subject.label} — {subject.arabic}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="csu-btn csu-btn-primary"
                disabled={!newSubject || addingSubject}
              >
                {addingSubject ? (
                  <RefreshCw size={17} className="csu-spin" />
                ) : (
                  <Plus size={18} />
                )}
                {addingSubject ? "Adding..." : "Add Subject"}
              </button>
            </div>
          </form>
        )}

        {/* SEARCH */}
        <div className="csu-toolbar">
          <div className="csu-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search subjects..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <span className="csu-results-count">
            Showing {filteredSubjects.length} of {subjects.length}
          </span>
        </div>

        {/* SUBJECTS LIST */}
        {loadingSubjects ? (
          <div className="csu-loading">
            <RefreshCw className="csu-spin" size={27} />
            <p>Loading subjects...</p>
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="csu-empty-inline">
            <div className="csu-empty-icon">
              <BookOpen size={30} />
            </div>

            <h3>
              {search ? "No Subjects Found" : "No Subjects Yet"}
            </h3>

            <p>
              {search
                ? "Try another search term."
                : "Start by adding the subjects offered by your center."}
            </p>

            {!search && availableSubjects.length > 0 && (
              <button
                type="button"
                className="csu-btn csu-btn-primary"
                onClick={() => setShowAddForm(true)}
              >
                <Plus size={17} />
                Add Your First Subject
              </button>
            )}
          </div>
        ) : (
          <div className="csu-subjects-grid">
            {filteredSubjects.map((subject) => {
              const info = getSubjectInfo(subject.name);
              const teacherCount = subject.teacherCount || 0;

              return (
                <div
                  className="csu-subject-card"
                  key={subject.name}
                >
                  <div className="csu-subject-card-top">
                    <div className="csu-subject-icon">
                      <BookOpen size={23} />
                    </div>

                    <span className="csu-subject-active">
                      Active
                    </span>
                  </div>

                  <div className="csu-subject-info">
                    <h4>{info.label}</h4>
                    <p>{info.arabic}</p>
                  </div>

                  <div className="csu-subject-teachers">
                    <Users size={17} />

                    <span>
                      {teacherCount}{" "}
                      {teacherCount === 1 ? "teacher" : "teachers"}
                    </span>
                  </div>

                  <div className="csu-subject-card-footer">
                    <span>
                      {teacherCount > 0
                        ? "Currently assigned"
                        : "No teachers assigned"}
                    </span>

                    <button
                      type="button"
                      className="csu-delete-btn"
                      onClick={() => setSubjectToDelete(subject.name)}
                      disabled={deletingSubject === subject.name}
                      title="Remove subject"
                    >
                      {deletingSubject === subject.name ? (
                        <RefreshCw
                          size={17}
                          className="csu-spin"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DELETE CONFIRMATION */}
      {subjectToDelete && (
        <div
          className="csu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSubjectToDelete(null);
            }
          }}
        >
          <div className="csu-modal">
            <div className="csu-modal-icon">
              <Trash2 size={25} />
            </div>

            <button
              type="button"
              className="csu-modal-close"
              onClick={() => setSubjectToDelete(null)}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            <h3>Remove Subject?</h3>

            <p>
              Are you sure you want to remove{" "}
              <strong>
                {getSubjectInfo(subjectToDelete).label}
              </strong>{" "}
              from {selectedCenter?.name}?
            </p>

            <p className="csu-modal-note">
              A subject cannot be removed while active teachers
              are assigned to it.
            </p>

            <div className="csu-modal-actions">
              <button
                type="button"
                className="csu-btn csu-btn-outline"
                onClick={() => setSubjectToDelete(null)}
                disabled={Boolean(deletingSubject)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="csu-btn csu-btn-danger"
                onClick={handleDeleteSubject}
                disabled={Boolean(deletingSubject)}
              >
                {deletingSubject ? (
                  <RefreshCw size={17} className="csu-spin" />
                ) : (
                  <Trash2 size={17} />
                )}
                {deletingSubject ? "Removing..." : "Remove Subject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CenterSubjects;
