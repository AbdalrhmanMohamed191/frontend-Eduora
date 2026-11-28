
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  RefreshCw,
  Filter,
  Clock3,
  CalendarDays,
  GraduationCap,
  FileText,
  CheckCircle2,
  Archive,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  PlayCircle,
  Paperclip,
  Bell,
  MessageSquare,
  ClipboardList,
  Users,
  CalendarClock
} from "lucide-react";

import api from "../../../services/api";
import "./CenterContent.css";

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const STATUSES = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "archived", label: "Archived" }
];

const QUIZ_STATUSES = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "closed", label: "Closed" },
  { value: "archived", label: "Archived" }
];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const getSubjectLabel = (subject) =>
  SUBJECTS.find((item) => item.value === subject)?.label ||
  subject ||
  "General";

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatDateTime = (date) => {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatDuration = (minutes) => {
  if (!minutes) return "Not specified";

  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes
    ? `${hours}h ${remainingMinutes}m`
    : `${hours}h`;
};

const getAudienceLabel = (audience) => {
  if (audience === "selected_students") {
    return "Selected students";
  }

  return "All center students";
};

function CenterContent() {
  const [centers, setCenters] = useState([]);
  const [selectedCenterId, setSelectedCenterId] = useState("");

  const [activeTab, setActiveTab] = useState("lessons");

  // LESSONS
  const [lessons, setLessons] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [search, setSearch] = useState("");

  // POSTS
  const [posts, setPosts] = useState([]);
  const [postPagination, setPostPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  const [postStatusFilter, setPostStatusFilter] = useState("all");
  const [postSubjectFilter, setPostSubjectFilter] = useState("all");
  const [postSearch, setPostSearch] = useState("");

  // QUIZZES
  const [quizzes, setQuizzes] = useState([]);
  const [quizPagination, setQuizPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });

  const [quizStatusFilter, setQuizStatusFilter] = useState("all");
  const [quizSubjectFilter, setQuizSubjectFilter] = useState("all");
  const [quizSearch, setQuizSearch] = useState("");

  // LOADING AND ERRORS
  const [loadingCenters, setLoadingCenters] = useState(true);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [pageError, setPageError] = useState("");

  // DETAILS
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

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
        getErrorMessage(error, "Failed to load centers.")
      );
    } finally {
      setLoadingCenters(false);
    }
  }, []);

  // ============================================
  // LOAD LESSONS
  // ============================================

  const fetchLessons = useCallback(async () => {
    if (!selectedCenterId) return;

    try {
      setLoadingLessons(true);
      setPageError("");

      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (subjectFilter !== "all") {
        params.subject = subjectFilter;
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      const response = await api.get(
        `/center-content/${selectedCenterId}/lessons`,
        { params }
      );

      const data = response.data?.data || {};

      setLessons(data.lessons || []);

      setPagination((current) => ({
        ...current,
        ...(data.pagination || {})
      }));
    } catch (error) {
      setLessons([]);

      setPageError(
        getErrorMessage(error, "Failed to load center lessons.")
      );
    } finally {
      setLoadingLessons(false);
    }
  }, [
    selectedCenterId,
    pagination.page,
    pagination.limit,
    statusFilter,
    subjectFilter,
    search
  ]);

  // ============================================
  // LOAD POSTS
  // ============================================

  const fetchPosts = useCallback(async () => {
    if (!selectedCenterId) return;

    try {
      setLoadingPosts(true);
      setPageError("");

      const params = {
        page: postPagination.page,
        limit: postPagination.limit
      };

      if (postStatusFilter !== "all") {
        params.status = postStatusFilter;
      }

      if (postSubjectFilter !== "all") {
        params.subject = postSubjectFilter;
      }

      if (postSearch.trim()) {
        params.search = postSearch.trim();
      }

      const response = await api.get(
        `/center-content/${selectedCenterId}/posts`,
        { params }
      );

      const data = response.data?.data || {};

      setPosts(data.posts || []);

      setPostPagination((current) => ({
        ...current,
        ...(data.pagination || {})
      }));
    } catch (error) {
      setPosts([]);

      setPageError(
        getErrorMessage(error, "Failed to load center posts.")
      );
    } finally {
      setLoadingPosts(false);
    }
  }, [
    selectedCenterId,
    postPagination.page,
    postPagination.limit,
    postStatusFilter,
    postSubjectFilter,
    postSearch
  ]);

  // ============================================
  // LOAD QUIZZES
  // ============================================

  const fetchQuizzes = useCallback(async () => {
    if (!selectedCenterId) return;

    try {
      setLoadingQuizzes(true);
      setPageError("");

      const params = {
        page: quizPagination.page,
        limit: quizPagination.limit
      };

      if (quizStatusFilter !== "all") {
        params.status = quizStatusFilter;
      }

      if (quizSubjectFilter !== "all") {
        params.subject = quizSubjectFilter;
      }

      if (quizSearch.trim()) {
        params.search = quizSearch.trim();
      }

      const response = await api.get(
        `/center-content/${selectedCenterId}/quizzes`,
        { params }
      );

      const data = response.data?.data || {};

      setQuizzes(data.quizzes || []);

      setQuizPagination((current) => ({
        ...current,
        ...(data.pagination || {})
      }));
    } catch (error) {
      setQuizzes([]);

      setPageError(
        getErrorMessage(error, "Failed to load center quizzes.")
      );
    } finally {
      setLoadingQuizzes(false);
    }
  }, [
    selectedCenterId,
    quizPagination.page,
    quizPagination.limit,
    quizStatusFilter,
    quizSubjectFilter,
    quizSearch
  ]);

  // ============================================
  // INITIAL LOAD
  // ============================================

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  // ============================================
  // LOAD ACTIVE TAB DATA
  // ============================================

  useEffect(() => {
    if (!selectedCenterId) {
      setLessons([]);
      setPosts([]);
      setQuizzes([]);
      return;
    }

    if (activeTab === "lessons") {
      fetchLessons();
    } else if (activeTab === "posts") {
      fetchPosts();
    } else if (activeTab === "quizzes") {
      fetchQuizzes();
    }
  }, [
    selectedCenterId,
    activeTab,
    fetchLessons,
    fetchPosts,
    fetchQuizzes
  ]);

  // ============================================
  // LESSON FILTER HANDLERS
  // ============================================

  const handleStatusChange = (value) => {
    setStatusFilter(value);

    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handleSubjectChange = (value) => {
    setSubjectFilter(value);

    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handleSearchChange = (value) => {
    setSearch(value);

    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  // ============================================
  // POST FILTER HANDLERS
  // ============================================

  const handlePostStatusChange = (value) => {
    setPostStatusFilter(value);

    setPostPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handlePostSubjectChange = (value) => {
    setPostSubjectFilter(value);

    setPostPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handlePostSearchChange = (value) => {
    setPostSearch(value);

    setPostPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  // ============================================
  // QUIZ FILTER HANDLERS
  // ============================================

  const handleQuizStatusChange = (value) => {
    setQuizStatusFilter(value);

    setQuizPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handleQuizSubjectChange = (value) => {
    setQuizSubjectFilter(value);

    setQuizPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const handleQuizSearchChange = (value) => {
    setQuizSearch(value);

    setQuizPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  // ============================================
  // LESSON STATISTICS
  // ============================================

  const stats = useMemo(() => ({
    total: pagination.total,
    published: lessons.filter(
      (lesson) => lesson.status === "published"
    ).length,
    drafts: lessons.filter(
      (lesson) => lesson.status === "draft"
    ).length,
    archived: lessons.filter(
      (lesson) => lesson.status === "archived"
    ).length
  }), [lessons, pagination.total]);

  // ============================================
  // POST STATISTICS
  // ============================================

  const postStats = useMemo(() => ({
    total: postPagination.total,
    published: posts.filter(
      (post) => post.status === "published"
    ).length,
    drafts: posts.filter(
      (post) => post.status === "draft"
    ).length,
    archived: posts.filter(
      (post) => post.status === "archived"
    ).length
  }), [posts, postPagination.total]);

  // ============================================
  // QUIZ STATISTICS
  // ============================================

  const quizStats = useMemo(() => ({
    total: quizPagination.total,
    published: quizzes.filter(
      (quiz) => quiz.status === "published"
    ).length,
    drafts: quizzes.filter(
      (quiz) => quiz.status === "draft"
    ).length,
    closed: quizzes.filter(
      (quiz) => quiz.status === "closed"
    ).length,
    archived: quizzes.filter(
      (quiz) => quiz.status === "archived"
    ).length
  }), [quizzes, quizPagination.total]);

  // ============================================
  // REFRESH ACTIVE TAB
  // ============================================

  const refreshActiveTab = () => {
    if (activeTab === "lessons") {
      fetchLessons();
    } else if (activeTab === "posts") {
      fetchPosts();
    } else {
      fetchQuizzes();
    }
  };

  const isRefreshing =
    loadingLessons || loadingPosts || loadingQuizzes;

  // ============================================
  // LOADING STATES
  // ============================================

  if (loadingCenters) {
    return (
      <div className="cc-page">
        <div className="cc-loading">
          <RefreshCw className="cc-spin" size={28} />
          <p>Loading your centers...</p>
        </div>
      </div>
    );
  }

  if (centers.length === 0) {
    return (
      <div className="cc-page">
        <div className="cc-empty-state">
          <div className="cc-empty-icon">
            <GraduationCap size={35} />
          </div>

          <h3>No Approved Centers</h3>

          <p>
            You need an approved center before you can manage its content.
          </p>

          {pageError && (
            <div className="cc-alert cc-alert-error">
              <AlertCircle size={18} />
              {pageError}
            </div>
          )}

          <button
            className="cc-btn cc-btn-outline"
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
    <div className="cc-page">

      {/* HEADER */}
      <div className="cc-header">
        <div>
          <span className="cc-eyebrow">CENTER MANAGEMENT</span>
          <h1>Learning Content</h1>
          <p>
            Monitor lessons, posts and quizzes across your center.
          </p>
        </div>

        <button
          className="cc-btn cc-btn-outline"
          onClick={refreshActiveTab}
          disabled={isRefreshing}
        >
          <RefreshCw
            size={17}
            className={isRefreshing ? "cc-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* CENTER SELECTOR */}
      <div className="cc-center-selector">
        <div className="cc-selector-icon">
          <GraduationCap size={22} />
        </div>

        <div className="cc-selector-content">
          <label htmlFor="cc-center-select">
            Selected Center
          </label>

          <select
            id="cc-center-select"
            value={selectedCenterId}
            onChange={(event) => {
              setSelectedCenterId(event.target.value);

              setPagination((current) => ({
                ...current,
                page: 1
              }));

              setPostPagination((current) => ({
                ...current,
                page: 1
              }));

              setQuizPagination((current) => ({
                ...current,
                page: 1
              }));

              setSelectedLesson(null);
              setSelectedPost(null);
              setSelectedQuiz(null);
            }}
          >
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>

        <span className="cc-status status-approved">
          Approved
        </span>
      </div>

      {/* ERROR */}
      {pageError && (
        <div className="cc-alert cc-alert-error">
          <AlertCircle size={18} />
          <span>{pageError}</span>

          <button
            onClick={() => setPageError("")}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* CONTENT TABS */}
      <div
        className="cc-tabs"
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "24px",
          borderBottom: "1px solid #e9eaf0",
          paddingBottom: "12px",
          flexWrap: "wrap"
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab("lessons")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "11px 20px",
            borderRadius: "10px",
            border: activeTab === "lessons"
              ? "1px solid #6c63ff"
              : "1px solid #e5e7eb",
            background: activeTab === "lessons"
              ? "#f0efff"
              : "#fff",
            color: activeTab === "lessons"
              ? "#5b52d5"
              : "#64748b",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          <BookOpen size={18} />
          Lessons
          <span>({pagination.total})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("posts")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "11px 20px",
            borderRadius: "10px",
            border: activeTab === "posts"
              ? "1px solid #6c63ff"
              : "1px solid #e5e7eb",
            background: activeTab === "posts"
              ? "#f0efff"
              : "#fff",
            color: activeTab === "posts"
              ? "#5b52d5"
              : "#64748b",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          <Bell size={18} />
          Posts
          <span>({postPagination.total})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("quizzes")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            padding: "11px 20px",
            borderRadius: "10px",
            border: activeTab === "quizzes"
              ? "1px solid #6c63ff"
              : "1px solid #e5e7eb",
            background: activeTab === "quizzes"
              ? "#f0efff"
              : "#fff",
            color: activeTab === "quizzes"
              ? "#5b52d5"
              : "#64748b",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          <ClipboardList size={18} />
          Quizzes
          <span>({quizPagination.total})</span>
        </button>
      </div>

      {/* ========================================
          LESSONS TAB
      ======================================== */}

      {activeTab === "lessons" && (
        <>
          <div className="cc-stats-grid">
            <div className="cc-stat-card">
              <div className="cc-stat-icon purple">
                <BookOpen size={22} />
              </div>
              <div>
                <span>Total Lessons</span>
                <h3>{stats.total}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon green">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <span>Published (current page)</span>
                <h3>{stats.published}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon orange">
                <FileText size={22} />
              </div>
              <div>
                <span>Drafts (current page)</span>
                <h3>{stats.drafts}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon gray">
                <Archive size={22} />
              </div>
              <div>
                <span>Archived (current page)</span>
                <h3>{stats.archived}</h3>
              </div>
            </div>
          </div>

          <div className="cc-toolbar">
            <div className="cc-filter-heading">
              <Filter size={18} />
              <span>Filter Lessons</span>
            </div>

            <div className="cc-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search lesson title..."
                value={search}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
              />
            </div>

            <select
              value={subjectFilter}
              onChange={(event) =>
                handleSubjectChange(event.target.value)
              }
            >
              <option value="all">All Subjects</option>

              {(selectedCenter?.subjects || []).map((subject) => (
                <option key={subject} value={subject}>
                  {getSubjectLabel(subject)}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                handleStatusChange(event.target.value)
              }
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div className="cc-content-panel">
            <div className="cc-panel-header">
              <div>
                <h3>Center Lessons</h3>
                <p>
                  {selectedCenter?.name} · {pagination.total} lessons
                </p>
              </div>

              <span className="cc-results-count">
                Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
              </span>
            </div>

            {loadingLessons ? (
              <div className="cc-loading">
                <RefreshCw className="cc-spin" size={27} />
                <p>Loading lessons...</p>
              </div>
            ) : lessons.length === 0 ? (
              <div className="cc-empty-inline">
                <div className="cc-empty-icon">
                  <BookOpen size={30} />
                </div>

                <h3>No Lessons Found</h3>

                <p>
                  {search || statusFilter !== "all" || subjectFilter !== "all"
                    ? "Try changing your filters or search term."
                    : "Lessons created by your center teachers will appear here."}
                </p>

                {(search ||
                  statusFilter !== "all" ||
                  subjectFilter !== "all") && (
                  <button
                    className="cc-btn cc-btn-outline"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("all");
                      setSubjectFilter("all");

                      setPagination((current) => ({
                        ...current,
                        page: 1
                      }));
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="cc-lessons-list">
                {lessons.map((lesson) => (
                  <div className="cc-lesson-card" key={lesson._id}>
                    <div className="cc-lesson-icon">
                      <BookOpen size={24} />
                    </div>

                    <div className="cc-lesson-info">
                      <div className="cc-lesson-title-row">
                        <h4>{lesson.title}</h4>

                        <span className={`cc-status status-${lesson.status}`}>
                          {lesson.status}
                        </span>
                      </div>

                      <p className="cc-lesson-description">
                        {lesson.description || "No description provided."}
                      </p>

                      <div className="cc-lesson-meta">
                        <span>
                          <GraduationCap size={15} />
                          {lesson.teacher?.fullName || "Unknown teacher"}
                        </span>

                        <span>
                          <BookOpen size={15} />
                          {getSubjectLabel(lesson.subject)}
                        </span>

                        <span>
                          <Clock3 size={15} />
                          {formatDuration(lesson.duration)}
                        </span>

                        <span>
                          <CalendarDays size={15} />
                          {formatDate(lesson.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="cc-lesson-actions">
                      <button
                        className="cc-view-btn"
                        onClick={() => setSelectedLesson(lesson)}
                        title="View lesson details"
                      >
                        <Eye size={17} />
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loadingLessons && pagination.totalPages > 1 && (
              <div className="cc-pagination">
                <span>
                  Showing page {pagination.page} of {pagination.totalPages}
                </span>

                <div>
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setPagination((current) => ({
                        ...current,
                        page: current.page - 1
                      }))
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPagination((current) => ({
                        ...current,
                        page: current.page + 1
                      }))
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ========================================
          POSTS TAB
      ======================================== */}

      {activeTab === "posts" && (
        <>
          <div className="cc-stats-grid">
            <div className="cc-stat-card">
              <div className="cc-stat-icon purple">
                <Bell size={22} />
              </div>
              <div>
                <span>Total Posts</span>
                <h3>{postStats.total}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon green">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <span>Published (current page)</span>
                <h3>{postStats.published}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon orange">
                <FileText size={22} />
              </div>
              <div>
                <span>Drafts (current page)</span>
                <h3>{postStats.drafts}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon gray">
                <Archive size={22} />
              </div>
              <div>
                <span>Archived (current page)</span>
                <h3>{postStats.archived}</h3>
              </div>
            </div>
          </div>

          <div className="cc-toolbar">
            <div className="cc-filter-heading">
              <Filter size={18} />
              <span>Filter Posts</span>
            </div>

            <div className="cc-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search posts..."
                value={postSearch}
                onChange={(event) =>
                  handlePostSearchChange(event.target.value)
                }
              />
            </div>

            <select
              value={postSubjectFilter}
              onChange={(event) =>
                handlePostSubjectChange(event.target.value)
              }
            >
              <option value="all">All Subjects</option>

              {(selectedCenter?.subjects || []).map((subject) => (
                <option key={subject} value={subject}>
                  {getSubjectLabel(subject)}
                </option>
              ))}
            </select>

            <select
              value={postStatusFilter}
              onChange={(event) =>
                handlePostStatusChange(event.target.value)
              }
            >
              {STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div className="cc-content-panel">
            <div className="cc-panel-header">
              <div>
                <h3>Center Posts</h3>
                <p>
                  {selectedCenter?.name} · {postPagination.total} posts
                </p>
              </div>

              <span className="cc-results-count">
                Page {postPagination.page} of{" "}
                {Math.max(postPagination.totalPages, 1)}
              </span>
            </div>

            {loadingPosts ? (
              <div className="cc-loading">
                <RefreshCw className="cc-spin" size={27} />
                <p>Loading posts...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="cc-empty-inline">
                <div className="cc-empty-icon">
                  <Bell size={30} />
                </div>

                <h3>No Posts Found</h3>

                <p>
                  {postSearch ||
                  postStatusFilter !== "all" ||
                  postSubjectFilter !== "all"
                    ? "Try changing your filters or search term."
                    : "Posts created by your center teachers will appear here."}
                </p>

                {(postSearch ||
                  postStatusFilter !== "all" ||
                  postSubjectFilter !== "all") && (
                  <button
                    className="cc-btn cc-btn-outline"
                    onClick={() => {
                      setPostSearch("");
                      setPostStatusFilter("all");
                      setPostSubjectFilter("all");

                      setPostPagination((current) => ({
                        ...current,
                        page: 1
                      }));
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="cc-lessons-list">
                {posts.map((post) => (
                  <div className="cc-lesson-card" key={post._id}>
                    <div className="cc-lesson-icon">
                      <MessageSquare size={24} />
                    </div>

                    <div className="cc-lesson-info">
                      <div className="cc-lesson-title-row">
                        <h4>{post.title}</h4>

                        <span className={`cc-status status-${post.status}`}>
                          {post.status}
                        </span>
                      </div>

                      <p className="cc-lesson-description">
                        {post.content?.length > 180
                          ? `${post.content.slice(0, 180)}...`
                          : post.content}
                      </p>

                      <div className="cc-lesson-meta">
                        <span>
                          <GraduationCap size={15} />
                          {post.teacher?.fullName || "Unknown teacher"}
                        </span>

                        <span>
                          <BookOpen size={15} />
                          {getSubjectLabel(post.subject)}
                        </span>

                        <span>
                          <CalendarDays size={15} />
                          {formatDate(post.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="cc-lesson-actions">
                      <button
                        className="cc-view-btn"
                        onClick={() => setSelectedPost(post)}
                        title="View post details"
                      >
                        <Eye size={17} />
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loadingPosts && postPagination.totalPages > 1 && (
              <div className="cc-pagination">
                <span>
                  Showing page {postPagination.page} of{" "}
                  {postPagination.totalPages}
                </span>

                <div>
                  <button
                    disabled={postPagination.page <= 1}
                    onClick={() =>
                      setPostPagination((current) => ({
                        ...current,
                        page: current.page - 1
                      }))
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    disabled={
                      postPagination.page >= postPagination.totalPages
                    }
                    onClick={() =>
                      setPostPagination((current) => ({
                        ...current,
                        page: current.page + 1
                      }))
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ========================================
          QUIZZES TAB
      ======================================== */}

      {activeTab === "quizzes" && (
        <>
          <div className="cc-stats-grid">
            <div className="cc-stat-card">
              <div className="cc-stat-icon purple">
                <ClipboardList size={22} />
              </div>
              <div>
                <span>Total Quizzes</span>
                <h3>{quizStats.total}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon green">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <span>Published (current page)</span>
                <h3>{quizStats.published}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon orange">
                <FileText size={22} />
              </div>
              <div>
                <span>Drafts (current page)</span>
                <h3>{quizStats.drafts}</h3>
              </div>
            </div>

            <div className="cc-stat-card">
              <div className="cc-stat-icon gray">
                <Archive size={22} />
              </div>
              <div>
                <span>Closed / Archived (current page)</span>
                <h3>{quizStats.closed + quizStats.archived}</h3>
              </div>
            </div>
          </div>

          <div className="cc-toolbar">
            <div className="cc-filter-heading">
              <Filter size={18} />
              <span>Filter Quizzes</span>
            </div>

            <div className="cc-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search quiz title..."
                value={quizSearch}
                onChange={(event) =>
                  handleQuizSearchChange(event.target.value)
                }
              />
            </div>

            <select
              value={quizSubjectFilter}
              onChange={(event) =>
                handleQuizSubjectChange(event.target.value)
              }
            >
              <option value="all">All Subjects</option>

              {(selectedCenter?.subjects || []).map((subject) => (
                <option key={subject} value={subject}>
                  {getSubjectLabel(subject)}
                </option>
              ))}
            </select>

            <select
              value={quizStatusFilter}
              onChange={(event) =>
                handleQuizStatusChange(event.target.value)
              }
            >
              {QUIZ_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div className="cc-content-panel">
            <div className="cc-panel-header">
              <div>
                <h3>Center Quizzes</h3>
                <p>
                  {selectedCenter?.name} · {quizPagination.total} quizzes
                </p>
              </div>

              <span className="cc-results-count">
                Page {quizPagination.page} of{" "}
                {Math.max(quizPagination.totalPages, 1)}
              </span>
            </div>

            {loadingQuizzes ? (
              <div className="cc-loading">
                <RefreshCw className="cc-spin" size={27} />
                <p>Loading quizzes...</p>
              </div>
            ) : quizzes.length === 0 ? (
              <div className="cc-empty-inline">
                <div className="cc-empty-icon">
                  <ClipboardList size={30} />
                </div>

                <h3>No Quizzes Found</h3>

                <p>
                  {quizSearch ||
                  quizStatusFilter !== "all" ||
                  quizSubjectFilter !== "all"
                    ? "Try changing your filters or search term."
                    : "Quizzes created by your center teachers will appear here."}
                </p>

                {(quizSearch ||
                  quizStatusFilter !== "all" ||
                  quizSubjectFilter !== "all") && (
                  <button
                    className="cc-btn cc-btn-outline"
                    onClick={() => {
                      setQuizSearch("");
                      setQuizStatusFilter("all");
                      setQuizSubjectFilter("all");

                      setQuizPagination((current) => ({
                        ...current,
                        page: 1
                      }));
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="cc-lessons-list">
                {quizzes.map((quiz) => (
                  <div className="cc-lesson-card" key={quiz._id}>
                    <div className="cc-lesson-icon">
                      <ClipboardList size={24} />
                    </div>

                    <div className="cc-lesson-info">
                      <div className="cc-lesson-title-row">
                        <h4>{quiz.title}</h4>

                        <span className={`cc-status status-${quiz.status}`}>
                          {quiz.status}
                        </span>
                      </div>

                      <p className="cc-lesson-description">
                        {quiz.description || "No description provided."}
                      </p>

                      <div className="cc-lesson-meta">
                        <span>
                          <GraduationCap size={15} />
                          {quiz.teacher?.fullName || "Unknown teacher"}
                        </span>

                        <span>
                          <BookOpen size={15} />
                          {getSubjectLabel(quiz.subject)}
                        </span>

                        <span>
                          <FileText size={15} />
                          {quiz.questionCount ?? quiz.questions?.length ?? 0} questions
                        </span>

                        <span>
                          <Clock3 size={15} />
                          {formatDuration(quiz.duration)}
                        </span>

                        <span>
                          <CalendarDays size={15} />
                          {formatDate(quiz.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="cc-lesson-actions">
                      <button
                        className="cc-view-btn"
                        onClick={() => setSelectedQuiz(quiz)}
                        title="View quiz details"
                      >
                        <Eye size={17} />
                        <span>Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loadingQuizzes && quizPagination.totalPages > 1 && (
              <div className="cc-pagination">
                <span>
                  Showing page {quizPagination.page} of{" "}
                  {quizPagination.totalPages}
                </span>

                <div>
                  <button
                    disabled={quizPagination.page <= 1}
                    onClick={() =>
                      setQuizPagination((current) => ({
                        ...current,
                        page: current.page - 1
                      }))
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    disabled={
                      quizPagination.page >= quizPagination.totalPages
                    }
                    onClick={() =>
                      setQuizPagination((current) => ({
                        ...current,
                        page: current.page + 1
                      }))
                    }
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ========================================
          LESSON DETAILS MODAL
      ======================================== */}

      {selectedLesson && (
        <div
          className="cc-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedLesson(null);
            }
          }}
        >
          <div className="cc-modal">
            <div className="cc-modal-header">
              <div>
                <span className="cc-eyebrow">LESSON DETAILS</span>
                <h3>{selectedLesson.title}</h3>
              </div>

              <button
                className="cc-icon-btn"
                onClick={() => setSelectedLesson(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="cc-modal-body">
              <div className="cc-detail-badges">
                <span className="cc-subject-badge">
                  {getSubjectLabel(selectedLesson.subject)}
                </span>

                <span className={`cc-status status-${selectedLesson.status}`}>
                  {selectedLesson.status}
                </span>
              </div>

              <div className="cc-detail-grid">
                <div>
                  <label>Teacher</label>
                  <strong>
                    {selectedLesson.teacher?.fullName || "Unknown"}
                  </strong>
                </div>

                <div>
                  <label>Duration</label>
                  <strong>
                    {formatDuration(selectedLesson.duration)}
                  </strong>
                </div>

                <div>
                  <label>Created At</label>
                  <strong>{formatDate(selectedLesson.createdAt)}</strong>
                </div>

                <div>
                  <label>Published At</label>
                  <strong>{formatDate(selectedLesson.publishedAt)}</strong>
                </div>
              </div>

              <div className="cc-detail-section">
                <label>Description</label>
                <p>
                  {selectedLesson.description || "No description provided."}
                </p>
              </div>

              {selectedLesson.content && (
                <div className="cc-detail-section">
                  <label>Lesson Content</label>
                  <p className="cc-lesson-content">
                    {selectedLesson.content}
                  </p>
                </div>
              )}

              {selectedLesson.videoUrl && (
                <div className="cc-detail-section">
                  <label>Lesson Video</label>
                  <a
                    href={selectedLesson.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cc-resource-link"
                  >
                    <PlayCircle size={17} />
                    Open Video
                  </a>
                </div>
              )}

              {selectedLesson.attachments?.length > 0 && (
                <div className="cc-detail-section">
                  <label>Attachments</label>

                  <div className="cc-attachments">
                    {selectedLesson.attachments.map((file, index) => (
                      <a
                        key={`${file.url}-${index}`}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="cc-attachment"
                      >
                        <Paperclip size={17} />
                        <span>{file.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="cc-modal-footer">
              <button
                className="cc-btn cc-btn-outline"
                onClick={() => setSelectedLesson(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          POST DETAILS MODAL
      ======================================== */}

      {selectedPost && (
        <div
          className="cc-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPost(null);
            }
          }}
        >
          <div className="cc-modal">
            <div className="cc-modal-header">
              <div>
                <span className="cc-eyebrow">POST DETAILS</span>
                <h3>{selectedPost.title}</h3>
              </div>

              <button
                className="cc-icon-btn"
                onClick={() => setSelectedPost(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="cc-modal-body">
              <div className="cc-detail-badges">
                <span className="cc-subject-badge">
                  {getSubjectLabel(selectedPost.subject)}
                </span>

                <span className={`cc-status status-${selectedPost.status}`}>
                  {selectedPost.status}
                </span>
              </div>

              <div className="cc-detail-grid">
                <div>
                  <label>Teacher</label>
                  <strong>
                    {selectedPost.teacher?.fullName || "Unknown"}
                  </strong>
                </div>

                <div>
                  <label>Subject</label>
                  <strong>
                    {getSubjectLabel(selectedPost.subject)}
                  </strong>
                </div>

                <div>
                  <label>Created At</label>
                  <strong>{formatDate(selectedPost.createdAt)}</strong>
                </div>

                <div>
                  <label>Published At</label>
                  <strong>{formatDate(selectedPost.publishedAt)}</strong>
                </div>
              </div>

              <div className="cc-detail-section">
                <label>Post Content</label>
                <p className="cc-lesson-content">
                  {selectedPost.content}
                </p>
              </div>
            </div>

            <div className="cc-modal-footer">
              <button
                className="cc-btn cc-btn-outline"
                onClick={() => setSelectedPost(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================
          QUIZ DETAILS MODAL
      ======================================== */}

      {selectedQuiz && (
        <div
          className="cc-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedQuiz(null);
            }
          }}
        >
          <div className="cc-modal">
            <div className="cc-modal-header">
              <div>
                <span className="cc-eyebrow">QUIZ DETAILS</span>
                <h3>{selectedQuiz.title}</h3>
              </div>

              <button
                className="cc-icon-btn"
                onClick={() => setSelectedQuiz(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="cc-modal-body">
              <div className="cc-detail-badges">
                <span className="cc-subject-badge">
                  {getSubjectLabel(selectedQuiz.subject)}
                </span>

                <span className={`cc-status status-${selectedQuiz.status}`}>
                  {selectedQuiz.status}
                </span>
              </div>

              <div className="cc-detail-grid">
                <div>
                  <label>Teacher</label>
                  <strong>
                    {selectedQuiz.teacher?.fullName || "Unknown"}
                  </strong>
                </div>

                <div>
                  <label>Subject</label>
                  <strong>
                    {getSubjectLabel(selectedQuiz.subject)}
                  </strong>
                </div>

                <div>
                  <label>Questions</label>
                  <strong>
                    {selectedQuiz.questionCount ??
                      selectedQuiz.questions?.length ??
                      0}
                  </strong>
                </div>

                <div>
                  <label>Total Points</label>
                  <strong>
                    {selectedQuiz.totalPoints ?? 0}
                  </strong>
                </div>

                <div>
                  <label>Duration</label>
                  <strong>
                    {formatDuration(selectedQuiz.duration)}
                  </strong>
                </div>

                <div>
                  <label>Passing Score</label>
                  <strong>
                    {selectedQuiz.passingScore ?? 50}%
                  </strong>
                </div>

                <div>
                  <label>Maximum Attempts</label>
                  <strong>
                    {selectedQuiz.maxAttempts ?? 1}
                  </strong>
                </div>

                <div>
                  <label>Target Audience</label>
                  <strong>
                    {getAudienceLabel(selectedQuiz.targetAudience)}
                  </strong>
                </div>

                <div>
                  <label>Created At</label>
                  <strong>{formatDate(selectedQuiz.createdAt)}</strong>
                </div>

                <div>
                  <label>Published At</label>
                  <strong>{formatDate(selectedQuiz.publishedAt)}</strong>
                </div>
              </div>

              <div className="cc-detail-section">
                <label>Description</label>
                <p>
                  {selectedQuiz.description || "No description provided."}
                </p>
              </div>

              {selectedQuiz.lesson && (
                <div className="cc-detail-section">
                  <label>Related Lesson</label>
                  <p>
                    {selectedQuiz.lesson.title || "Linked lesson"}
                  </p>
                </div>
              )}

              <div className="cc-detail-section">
                <label>
                  <CalendarClock
                    size={16}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "6px"
                    }}
                  />
                  Quiz Schedule
                </label>

                <div className="cc-detail-grid">
                  <div>
                    <label>Start At</label>
                    <strong>
                      {formatDateTime(selectedQuiz.startAt)}
                    </strong>
                  </div>

                  <div>
                    <label>End At</label>
                    <strong>
                      {formatDateTime(selectedQuiz.endAt)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="cc-detail-section">
                <label>Quiz Settings</label>

                <div className="cc-detail-grid">
                  <div>
                    <label>Shuffle Questions</label>
                    <strong>
                      {selectedQuiz.shuffleQuestions ? "Enabled" : "Disabled"}
                    </strong>
                  </div>

                  <div>
                    <label>Shuffle Options</label>
                    <strong>
                      {selectedQuiz.shuffleOptions ? "Enabled" : "Disabled"}
                    </strong>
                  </div>

                  <div>
                    <label>Show Result Immediately</label>
                    <strong>
                      {selectedQuiz.showResultImmediately ? "Yes" : "No"}
                    </strong>
                  </div>

                  <div>
                    <label>Show Correct Answers</label>
                    <strong>
                      {selectedQuiz.showCorrectAnswers ? "Yes" : "No"}
                    </strong>
                  </div>
                </div>
              </div>

              {selectedQuiz.targetAudience === "selected_students" && (
                <div className="cc-detail-section">
                  <label>
                    <Users
                      size={16}
                      style={{
                        display: "inline",
                        verticalAlign: "middle",
                        marginRight: "6px"
                      }}
                    />
                    Selected Students
                  </label>

                  <p>
                    {selectedQuiz.studentCount || 0} students selected
                  </p>
                </div>
              )}
            </div>

            <div className="cc-modal-footer">
              <button
                className="cc-btn cc-btn-outline"
                onClick={() => setSelectedQuiz(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CenterContent;
