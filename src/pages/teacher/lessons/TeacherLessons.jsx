
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  Eye,
  X,
  Video,
  Clock,
  CalendarDays,
  Building2,
  BookMarked,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Archive,
  Send,
  FileText
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherLessons.css";

// =========================================
// CONSTANTS
// =========================================

const PERSONAL_WORKSPACE = "personal";

const SUBJECT_LABELS = {
  chemistry: "Chemistry",
  mathematics: "Mathematics",
  arabic: "Arabic",
  biology: "Biology",
  physics: "Physics",
  english: "English",
  other: "Other"
};

const PERSONAL_SUBJECTS = Object.keys(SUBJECT_LABELS);

const EMPTY_FORM = {
  subject: "",
  title: "",
  description: "",
  content: "",
  videoUrl: "",
  order: 0,
  duration: 0,
  status: "draft"
};

// =========================================
// HELPERS
// =========================================

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const getStatusClass = (status) => {
  return ["draft", "published", "archived"].includes(status)
    ? status
    : "draft";
};

const getCenterData = (item) => {
  const center = item?.center || item;

  return {
    ...center,
    _id: center?._id || item?.centerId,
    subjects: item?.subjects || center?.subjects || []
  };
};

// =========================================
// COMPONENT
// =========================================

const TeacherLessons = () => {
  // =========================================
  // WORKSPACES
  // =========================================

  const [centers, setCenters] = useState([]);

  const [selectedCenter, setSelectedCenter] = useState(
    PERSONAL_WORKSPACE
  );

  const isPersonalWorkspace =
    selectedCenter === PERSONAL_WORKSPACE;

  const currentCenter = useMemo(
    () =>
      centers.find(
        (center) => center._id === selectedCenter
      ),
    [centers, selectedCenter]
  );

  const availableSubjects = isPersonalWorkspace
    ? PERSONAL_SUBJECTS
    : currentCenter?.subjects || [];

  // =========================================
  // LESSONS
  // =========================================

  const [lessons, setLessons] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1
  });

  // =========================================
  // FILTERS
  // =========================================

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // =========================================
  // LOADING & ERRORS
  // =========================================

  const [loadingCenters, setLoadingCenters] = useState(true);
  const [loadingLessons, setLoadingLessons] = useState(false);

  const [error, setError] = useState("");

  // =========================================
  // MODALS
  // =========================================

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");

  const [selectedLesson, setSelectedLesson] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);

  // Video upload state
  const [videoFile, setVideoFile] = useState(null);
  const [videoMode, setVideoMode] = useState("url");

  const [saving, setSaving] = useState(false);

  const [showDetails, setShowDetails] = useState(false);
  const [detailsLesson, setDetailsLesson] = useState(null);

  const [loadingDetails, setLoadingDetails] = useState(false);

  const [processingId, setProcessingId] = useState(null);

  // =========================================
  // LOAD TEACHER CENTERS
  // =========================================

  const fetchCenters = useCallback(async () => {
    try {
      setLoadingCenters(true);
      setError("");

      const response = await api.get(
        "/teacher-dashboard/stats"
      );

      const rawCenters =
        response.data?.data?.centers || [];

      const normalizedCenters = rawCenters
        .map(getCenterData)
        .filter((center) => center._id);

      setCenters(normalizedCenters);

      setSelectedCenter((current) => {
        if (
          current === PERSONAL_WORKSPACE ||
          normalizedCenters.some(
            (center) => center._id === current
          )
        ) {
          return current;
        }

        return PERSONAL_WORKSPACE;
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load your centers."
      );

      setCenters([]);
      setSelectedCenter(PERSONAL_WORKSPACE);
    } finally {
      setLoadingCenters(false);
    }
  }, []);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  // =========================================
  // LOAD LESSONS
  // =========================================

  const fetchLessons = useCallback(async () => {
    try {
      setLoadingLessons(true);
      setError("");

      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      if (isPersonalWorkspace) {
        params.scope = "personal";
      } else if (selectedCenter) {
        params.centerId = selectedCenter;
      }

      if (subjectFilter) {
        params.subject = subjectFilter;
      }

      if (statusFilter) {
        params.status = statusFilter;
      }

      const response = await api.get(
        "/teacher-lessons/my-lessons",
        { params }
      );

      const data = response.data?.data || {};

      setLessons(data.lessons || []);

      setPagination((current) => ({
        ...current,
        page:
          response.data?.pagination?.page ||
          current.page,
        limit:
          response.data?.pagination?.limit ||
          current.limit,
        total:
          response.data?.pagination?.total || 0,
        totalPages: Math.max(
          response.data?.pagination?.totalPages || 1,
          1
        )
      }));
    } catch (err) {
      setLessons([]);

      setError(
        err.response?.data?.message ||
          "Failed to load lessons."
      );
    } finally {
      setLoadingLessons(false);
    }
  }, [
    selectedCenter,
    isPersonalWorkspace,
    subjectFilter,
    statusFilter,
    pagination.page,
    pagination.limit
  ]);

  useEffect(() => {
    if (!loadingCenters && selectedCenter) {
      fetchLessons();
    }
  }, [
    loadingCenters,
    selectedCenter,
    fetchLessons
  ]);

  // =========================================
  // SEARCH
  // =========================================

  const filteredLessons = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return lessons;

    return lessons.filter((lesson) => {
      return (
        lesson.title?.toLowerCase().includes(query) ||
        lesson.description?.toLowerCase().includes(query) ||
        SUBJECT_LABELS[lesson.subject]
          ?.toLowerCase()
          .includes(query)
      );
    });
  }, [lessons, search]);

  // =========================================
  // FORM HANDLERS
  // =========================================

  const handleFormChange = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleVideoFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setVideoFile(null);
      return;
    }

    const allowedTypes = ["video/mp4", "video/webm", "video/quicktime"];
    const maxSize = 1024 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setError("Please choose an MP4, WebM or MOV video.");
      event.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      setError("Video size must not exceed 200 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setVideoFile(file);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 MB";
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // =========================================
  // CREATE LESSON
  // =========================================

  const openCreateModal = () => {
    setSelectedLesson(null);

    setForm({
      ...EMPTY_FORM,
      subject: availableSubjects[0] || ""
    });
    setVideoFile(null);
    setVideoMode("url");

    setModalMode("create");
    setShowModal(true);
    setError("");
  };

  // =========================================
  // EDIT LESSON
  // =========================================

  const openEditModal = async (lesson) => {
    try {
      setLoadingDetails(true);
      setError("");

      const response = await api.get(
        `/teacher-lessons/${lesson._id}`
      );

      const fullLesson =
        response.data?.data?.lesson;

      if (!fullLesson) {
        throw new Error(
          "Lesson data was not returned."
        );
      }

      setSelectedLesson(fullLesson);

      setForm({
        subject: fullLesson.subject || "",
        title: fullLesson.title || "",
        description: fullLesson.description || "",
        content: fullLesson.content || "",
        videoUrl: fullLesson.videoUrl || "",
        order: fullLesson.order ?? 0,
        duration: fullLesson.duration ?? 0,
        status: fullLesson.status || "draft"
      });
      setVideoFile(null);
      setVideoMode("url");

      setModalMode("edit");
      setShowModal(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load lesson details."
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  // =========================================
  // CLOSE MODAL
  // =========================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setSelectedLesson(null);
    setForm(EMPTY_FORM);
    setVideoFile(null);
    setVideoMode("url");
  };

  // =========================================
  // SAVE LESSON
  // =========================================

  const handleSaveLesson = async (event) => {
    event.preventDefault();

    if (!form.subject) {
      setError("Please select a subject.");
      return;
    }

    if (!form.title.trim()) {
      setError("Lesson title is required.");
      return;
    }

    if (
      !Number.isInteger(Number(form.order)) ||
      Number(form.order) < 0 ||
      !Number.isInteger(Number(form.duration)) ||
      Number(form.duration) < 0
    ) {
      setError(
        "Order and duration must be non-negative integers."
      );
      return;
    }

    if (videoMode === "url" && form.videoUrl.trim()) {
      try {
        const parsedVideoUrl = new URL(form.videoUrl.trim());
        if (!["http:", "https:"].includes(parsedVideoUrl.protocol)) {
          throw new Error("Invalid URL protocol");
        }
      } catch {
        setError("Please enter a valid video URL.");
        return;
      }
    }

    const payload = new FormData();
    payload.append("subject", form.subject);
    payload.append("title", form.title.trim());
    payload.append("description", form.description.trim());
    payload.append("content", form.content.trim());
    payload.append("order", String(Number(form.order)));
    payload.append("duration", String(Number(form.duration)));
    payload.append("status", form.status);

    // When a new file is selected, the backend should use req.file
    // instead of the existing/external video URL.
    if (videoFile) {
      payload.append("video", videoFile);
    } else {
      payload.append("videoUrl", form.videoUrl.trim());
    }
//     console.log("VIDEO UPLOAD CHECK:", {
//   videoMode,
//   hasVideoFile: !!videoFile,
//   fileName: videoFile?.name,
//   fileSize: videoFile?.size,
//   formDataHasVideo: payload.has("video")
// });

    try {
      setSaving(true);
      setError("");

      if (modalMode === "create") {
        const endpoint = isPersonalWorkspace
          ? "/teacher-lessons/personal"
          : `/teacher-lessons/${selectedCenter}`;

        await api.post(endpoint, payload);
      } else {
        await api.patch(
          `/teacher-lessons/${selectedLesson._id}`,
          payload
        );
      }

      setShowModal(false);
      setSelectedLesson(null);
      setForm(EMPTY_FORM);
      setVideoFile(null);
      setVideoMode("url");

      await fetchLessons();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save lesson. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // DELETE LESSON
  // =========================================

  const handleDeleteLesson = async (lesson) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${lesson.title}"?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(lesson._id);
      setError("");

      await api.delete(
        `/teacher-lessons/${lesson._id}`
      );

      await fetchLessons();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete lesson."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // =========================================
  // LESSON DETAILS
  // =========================================

  const openDetails = async (lesson) => {
    try {
      setLoadingDetails(true);
      setShowDetails(true);
      setDetailsLesson(null);

      const response = await api.get(
        `/teacher-lessons/${lesson._id}`
      );

      setDetailsLesson(
        response.data?.data?.lesson || lesson
      );
    } catch (err) {
      setShowDetails(false);

      setError(
        err.response?.data?.message ||
          "Failed to load lesson details."
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeDetails = () => {
    setShowDetails(false);
    setDetailsLesson(null);
  };

  // =========================================
  // QUICK STATUS ACTIONS
  // =========================================

  const handleStatusChange = async (lesson, status) => {
    try {
      setProcessingId(lesson._id);
      setError("");

      await api.patch(
        `/teacher-lessons/${lesson._id}`,
        { status }
      );

      await fetchLessons();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update lesson status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // =========================================
  // PAGINATION
  // =========================================

  const changePage = (newPage) => {
    if (
      newPage < 1 ||
      newPage > pagination.totalPages ||
      newPage === pagination.page
    ) {
      return;
    }

    setPagination((current) => ({
      ...current,
      page: newPage
    }));
  };

  // =========================================
  // WORKSPACE CHANGE
  // =========================================

  const handleCenterChange = (value) => {
    setSelectedCenter(value);

    setSubjectFilter("");
    setStatusFilter("");
    setSearch("");

    setPagination((current) => ({
      ...current,
      page: 1,
      total: 0,
      totalPages: 1
    }));

    setLessons([]);
  };

  // =========================================
  // FILTER HANDLERS
  // =========================================

  const handleSubjectFilter = (value) => {
    setSubjectFilter(value);

    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);

    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="teacher-lessons-page">

      {/* HEADER */}

      <div className="teacher-lessons-header">
        <div>
          <span className="teacher-lessons-eyebrow">
            TEACHER WORKSPACE
          </span>

          <h1>My Lessons</h1>

          <p>
            Create, organize and manage your lessons
            across your personal workspace and centers.
          </p>
        </div>

        <button
          type="button"
          className="teacher-lessons-create-btn"
          onClick={openCreateModal}
          disabled={loadingCenters}
        >
          <Plus size={18} />
          Create Lesson
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="teacher-lessons-error">
          <AlertCircle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* WORKSPACE SELECTOR */}

      <div className="teacher-lessons-center-panel">
        <div className="teacher-lessons-center-heading">
          <div className="teacher-lessons-center-icon">
            {isPersonalWorkspace ? (
              <BookOpen size={21} />
            ) : (
              <Building2 size={21} />
            )}
          </div>

          <div>
            <h3>Select Workspace</h3>

            <p>
              Choose your personal workspace or one of
              your teaching centers.
            </p>
          </div>
        </div>

        {loadingCenters ? (
          <div className="teacher-lessons-inline-loading">
            <RefreshCw
              size={17}
              className="spinning"
            />

            Loading workspaces...
          </div>
        ) : (
          <select
            value={selectedCenter}
            onChange={(event) =>
              handleCenterChange(event.target.value)
            }
          >
            <option value={PERSONAL_WORKSPACE}>
              Personal Workspace
            </option>

            {centers.map((center) => (
              <option
                key={center._id}
                value={center._id}
              >
                {center.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* WORKSPACE INFORMATION */}

      <div className="teacher-lessons-center-info">
        <div>
          <span>Current Workspace</span>

          <strong>
            {isPersonalWorkspace
              ? "Personal Workspace"
              : currentCenter?.name || "Center"}
          </strong>
        </div>

        <div>
          <span>Available Subjects</span>

          <strong>
            {availableSubjects.length}
          </strong>
        </div>

        <div>
          <span>Total Lessons</span>

          <strong>
            {pagination.total}
          </strong>
        </div>
      </div>

      {/* FILTERS */}

      <div className="teacher-lessons-toolbar">
        <div className="teacher-lessons-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search lessons by title or subject..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(event) =>
            handleSubjectFilter(event.target.value)
          }
        >
          <option value="">All Subjects</option>

          {availableSubjects.map((subject) => (
            <option key={subject} value={subject}>
              {SUBJECT_LABELS[subject] || subject}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(event) =>
            handleStatusFilter(event.target.value)
          }
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>

        <button
          type="button"
          className="teacher-lessons-refresh-btn"
          onClick={fetchLessons}
          disabled={loadingLessons}
          title="Refresh lessons"
        >
          <RefreshCw
            size={17}
            className={
              loadingLessons ? "spinning" : ""
            }
          />
        </button>
      </div>

      {/* LESSONS */}

      {loadingCenters || loadingLessons ? (
        <div className="teacher-lessons-loading">
          <RefreshCw
            size={28}
            className="spinning"
          />

          <p>Loading lessons...</p>
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="teacher-lessons-empty">
          <div className="teacher-lessons-empty-icon">
            <BookOpen size={30} />
          </div>

          <h3>
            {search || subjectFilter || statusFilter
              ? "No matching lessons"
              : "No lessons yet"}
          </h3>

          <p>
            {search || subjectFilter || statusFilter
              ? "Try changing your search or filters."
              : isPersonalWorkspace
                ? "Start building your personal teaching library by creating your first lesson."
                : "This center has no lessons yet. Create the first lesson to get started."}
          </p>

          {!search &&
            !subjectFilter &&
            !statusFilter && (
              <button
                type="button"
                onClick={openCreateModal}
                className="teacher-lessons-empty-btn"
              >
                <Plus size={17} />
                Create Your First Lesson
              </button>
            )}
        </div>
      ) : (
        <>
          <div className="teacher-lessons-grid">
            {filteredLessons.map((lesson) => {
              const isProcessing =
                processingId === lesson._id;

              return (
                <article
                  className="teacher-lesson-card"
                  key={lesson._id}
                >
                  <div className="teacher-lesson-card-top">
                    <div className="teacher-lesson-subject-icon">
                      <BookMarked size={21} />
                    </div>

                    <span
                      className={`teacher-lesson-status ${getStatusClass(
                        lesson.status
                      )}`}
                    >
                      {lesson.status}
                    </span>
                  </div>

                  <div className="teacher-lesson-card-content">
                    <span className="teacher-lesson-subject">
                      {SUBJECT_LABELS[lesson.subject] ||
                        lesson.subject}
                    </span>

                    <h3>{lesson.title}</h3>

                    <p>
                      {lesson.description ||
                        "No description provided for this lesson."}
                    </p>
                  </div>

                  <div className="teacher-lesson-meta">
                    <span>
                      <Clock size={15} />

                      {lesson.duration || 0} min
                    </span>

                    <span>
                      <CalendarDays size={15} />

                      {formatDate(lesson.createdAt)}
                    </span>
                  </div>

                  <div className="teacher-lesson-card-actions">
                    <button
                      type="button"
                      className="teacher-lesson-view-btn"
                      onClick={() => openDetails(lesson)}
                      title="View lesson"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      type="button"
                      className="teacher-lesson-edit-btn"
                      onClick={() => openEditModal(lesson)}
                      disabled={
                        loadingDetails || isProcessing
                      }
                      title="Edit lesson"
                    >
                      <Edit3 size={16} />
                    </button>

                    {lesson.status === "draft" && (
                      <button
                        type="button"
                        className="teacher-lesson-publish-btn"
                        onClick={() =>
                          handleStatusChange(
                            lesson,
                            "published"
                          )
                        }
                        disabled={isProcessing}
                        title="Publish lesson"
                      >
                        <Send size={16} />
                      </button>
                    )}

                    {lesson.status === "published" && (
                      <button
                        type="button"
                        className="teacher-lesson-archive-btn"
                        onClick={() =>
                          handleStatusChange(
                            lesson,
                            "archived"
                          )
                        }
                        disabled={isProcessing}
                        title="Archive lesson"
                      >
                        <Archive size={16} />
                      </button>
                    )}

                    {lesson.status === "archived" && (
                      <button
                        type="button"
                        className="teacher-lesson-publish-btn"
                        onClick={() =>
                          handleStatusChange(
                            lesson,
                            "published"
                          )
                        }
                        disabled={isProcessing}
                        title="Publish again"
                      >
                        <Send size={16} />
                      </button>
                    )}

                    <button
                      type="button"
                      className="teacher-lesson-delete-btn"
                      onClick={() =>
                        handleDeleteLesson(lesson)
                      }
                      disabled={isProcessing}
                      title="Delete lesson"
                    >
                      {isProcessing ? (
                        <RefreshCw
                          size={16}
                          className="spinning"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* PAGINATION */}

          {pagination.totalPages > 1 && (
            <div className="teacher-lessons-pagination">
              <span>
                Page {pagination.page} of{" "}
                {pagination.totalPages}
              </span>

              <div>
                <button
                  type="button"
                  onClick={() =>
                    changePage(pagination.page - 1)
                  }
                  disabled={pagination.page === 1}
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    changePage(pagination.page + 1)
                  }
                  disabled={
                    pagination.page ===
                    pagination.totalPages
                  }
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* CREATE / EDIT MODAL */}

      {showModal && (
        <div
          className="teacher-lessons-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="teacher-lessons-modal">
            <div className="teacher-lessons-modal-header">
              <div>
                <span>LESSON MANAGEMENT</span>

                <h2>
                  {modalMode === "create"
                    ? "Create New Lesson"
                    : "Edit Lesson"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSaveLesson}>
              <div className="teacher-lessons-form-grid">

                {/* WORKSPACE */}

                <div className="teacher-lessons-form-group full">
                  <label>Workspace</label>

                  <input
                    type="text"
                    value={
                      modalMode === "edit"
                        ? selectedLesson?.center?.name ||
                          "Personal Workspace"
                        : isPersonalWorkspace
                          ? "Personal Workspace"
                          : currentCenter?.name || ""
                    }
                    disabled
                  />

                  <small>
                    {modalMode === "edit"
                      ? "The lesson remains in its original workspace."
                      : isPersonalWorkspace
                        ? "This lesson will belong to your personal teaching library."
                        : "This lesson will belong to the selected center."}
                  </small>
                </div>

                {/* SUBJECT */}

                <div className="teacher-lessons-form-group">
                  <label>
                    Subject <span>*</span>
                  </label>

                  <select
                    value={form.subject}
                    onChange={(event) =>
                      handleFormChange(
                        "subject",
                        event.target.value
                      )
                    }
                    required
                  >
                    <option value="">
                      Select subject
                    </option>

                    {(modalMode === "edit"
                      ? [
                          ...new Set([
                            ...availableSubjects,
                            form.subject
                          ].filter(Boolean))
                        ]
                      : availableSubjects
                    ).map((subject) => (
                      <option
                        key={subject}
                        value={subject}
                      >
                        {SUBJECT_LABELS[subject] ||
                          subject}
                      </option>
                    ))}
                  </select>
                </div>

                {/* TITLE */}

                <div className="teacher-lessons-form-group">
                  <label>
                    Lesson Title <span>*</span>
                  </label>

                  <input
                    type="text"
                    value={form.title}
                    onChange={(event) =>
                      handleFormChange(
                        "title",
                        event.target.value
                      )
                    }
                    placeholder="Enter lesson title"
                    minLength={3}
                    maxLength={200}
                    required
                  />
                </div>

                {/* DESCRIPTION */}

                <div className="teacher-lessons-form-group full">
                  <label>Description</label>

                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      handleFormChange(
                        "description",
                        event.target.value
                      )
                    }
                    placeholder="Write a short description..."
                    rows={3}
                    maxLength={5000}
                  />
                </div>

                {/* CONTENT */}

                <div className="teacher-lessons-form-group full">
                  <label>
                    <FileText size={15} />
                    Lesson Content
                  </label>

                  <textarea
                    value={form.content}
                    onChange={(event) =>
                      handleFormChange(
                        "content",
                        event.target.value
                      )
                    }
                    placeholder="Write your lesson content here..."
                    rows={7}
                  />
                </div>

                {/* VIDEO SOURCE */}

                <div className="teacher-lessons-form-group full">
                  <label>
                    <Video size={15} />
                    Lesson Video
                  </label>

                  <div className="teacher-video-mode-switch">
                    <button
                      type="button"
                      className={videoMode === "url" ? "active" : ""}
                      onClick={() => {
                        setVideoMode("url");
                        setVideoFile(null);
                      }}
                      disabled={saving}
                    >
                      Video URL
                    </button>

                    <button
                      type="button"
                      className={videoMode === "upload" ? "active" : ""}
                      onClick={() => setVideoMode("upload")}
                      disabled={saving}
                    >
                      Upload from device
                    </button>
                  </div>

                  {videoMode === "url" ? (
                    <>
                      <input
                        type="url"
                        value={form.videoUrl}
                        onChange={(event) =>
                          handleFormChange("videoUrl", event.target.value)
                        }
                        placeholder="https://www.youtube.com/..."
                        disabled={saving}
                      />
                      <small>
                        Paste a public video link, or switch to upload a video
                        from your device.
                      </small>
                    </>
                  ) : (
                    <div className="teacher-video-upload-box">
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={handleVideoFileChange}
                        disabled={saving}
                      />

                      <small>
                        Supported formats: MP4, WebM and MOV. Maximum size: 200 MB.
                      </small>

                      {videoFile && (
                        <div className="teacher-video-selected-file">
                          <Video size={17} />
                          <div>
                            <strong>{videoFile.name}</strong>
                            <span>{formatFileSize(videoFile.size)}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setVideoFile(null)}
                            disabled={saving}
                            aria-label="Remove selected video"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}

                      {!videoFile && form.videoUrl && (
                        <p className="teacher-video-current-note">
                          The current video will remain unless you select a
                          replacement or change the video URL.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* ORDER */}

                <div className="teacher-lessons-form-group">
                  <label>Lesson Order</label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.order}
                    onChange={(event) =>
                      handleFormChange(
                        "order",
                        event.target.value
                      )
                    }
                  />
                </div>

                {/* DURATION */}

                <div className="teacher-lessons-form-group">
                  <label>
                    Duration (Minutes)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.duration}
                    onChange={(event) =>
                      handleFormChange(
                        "duration",
                        event.target.value
                      )
                    }
                  />
                </div>

                {/* STATUS */}

                <div className="teacher-lessons-form-group full">
                  <label>Status</label>

                  <select
                    value={form.status}
                    onChange={(event) =>
                      handleFormChange(
                        "status",
                        event.target.value
                      )
                    }
                  >
                    <option value="draft">
                      Draft
                    </option>

                    <option value="published">
                      Published
                    </option>

                    <option value="archived">
                      Archived
                    </option>
                  </select>
                </div>
              </div>

              {/* MODAL ACTIONS */}

              <div className="teacher-lessons-modal-actions">
                <button
                  type="button"
                  className="teacher-lessons-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="teacher-lessons-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="spinning"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      {modalMode === "create"
                        ? "Create Lesson"
                        : "Save Changes"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LESSON DETAILS MODAL */}

      {showDetails && (
        <div
          className="teacher-lessons-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          <div className="teacher-lessons-modal teacher-lessons-details-modal">
            <div className="teacher-lessons-modal-header">
              <div>
                <span>LESSON DETAILS</span>

                <h2>
                  {detailsLesson?.title || "Lesson Details"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            {loadingDetails || !detailsLesson ? (
              <div className="teacher-lessons-loading">
                <RefreshCw
                  size={25}
                  className="spinning"
                />

                <p>Loading lesson details...</p>
              </div>
            ) : (
              <div className="teacher-lessons-details-content">
                <div className="teacher-lessons-details-meta">
                  <span className="teacher-lesson-subject">
                    {SUBJECT_LABELS[
                      detailsLesson.subject
                    ] || detailsLesson.subject}
                  </span>

                  <span
                    className={`teacher-lesson-status ${getStatusClass(
                      detailsLesson.status
                    )}`}
                  >
                    {detailsLesson.status}
                  </span>
                </div>

                <div className="teacher-lessons-details-section">
                  <h3>Workspace</h3>

                  <p>
                    {detailsLesson.center?.name ||
                      "Personal Workspace"}
                  </p>
                </div>

                <div className="teacher-lessons-details-section">
                  <h3>Description</h3>

                  <p>
                    {detailsLesson.description ||
                      "No description provided."}
                  </p>
                </div>

                <div className="teacher-lessons-details-section">
                  <h3>Lesson Content</h3>

                  <p className="teacher-lessons-details-body">
                    {detailsLesson.content ||
                      "No lesson content added yet."}
                  </p>
                </div>

                {detailsLesson.videoUrl && (
                  <div className="teacher-lessons-details-section">
                    <h3>Lesson Video</h3>

                    {(
                      /res\.cloudinary\.com\/.*\/video\/upload\//i.test(
                        detailsLesson.videoUrl
                      ) ||
                      /\.(mp4|webm|mov)(\?.*)?$/i.test(detailsLesson.videoUrl)
                    ) ? (
                      <div className="teacher-lesson-video-player">
                        <video
                          src={detailsLesson.videoUrl}
                          controls
                          preload="metadata"
                        >
                          Your browser does not support video playback.
                        </video>
                      </div>
                    ) : (
                      <a
                        href={detailsLesson.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Video size={16} />
                        Open lesson video
                      </a>
                    )}
                  </div>
                )}

                <div className="teacher-lessons-details-section">
                  <h3>Lesson Information</h3>

                  <p>
                    Duration: {detailsLesson.duration || 0} minutes
                  </p>

                  <p>
                    Order: {detailsLesson.order ?? 0}
                  </p>

                  <p>
                    Created: {formatDate(detailsLesson.createdAt)}
                  </p>
                </div>

                <div className="teacher-lessons-details-footer">
                  <button
                    type="button"
                    className="teacher-lessons-cancel-btn"
                    onClick={closeDetails}
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="teacher-lessons-save-btn"
                    onClick={() => {
                      closeDetails();
                      openEditModal(detailsLesson);
                    }}
                  >
                    <Edit3 size={16} />
                    Edit Lesson
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherLessons;
