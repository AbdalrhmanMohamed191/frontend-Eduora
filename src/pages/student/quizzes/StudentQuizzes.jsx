
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  ClipboardList,
  Search,
  RefreshCw,
  PlayCircle,
  Clock,
  CalendarDays,
  GraduationCap,
  Building2,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Filter,
  Trophy,
  RotateCcw,
  Hourglass,
  ArrowRight,
  Timer,
  CircleCheck,
  LockKeyhole
} from "lucide-react";

import api from "../../../services/api";
import StudentQuizAttempt from "./StudentQuizAttempt";
import "./StudentQuizzes.css";

// ============================================
// CONSTANTS
// ============================================

const SUBJECTS = [
  { value: "", label: "All Subjects" },
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const PAGE_LIMIT = 9;

// ============================================
// HELPERS
// ============================================

const getSubjectLabel = (subject) =>
  SUBJECTS.find((item) => item.value === subject)?.label ||
  subject ||
  "General";

const formatDate = (date) => {
  if (!date) return "No deadline";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatDuration = (duration) =>
  Number(duration) > 0
    ? `${duration} min`
    : "Not specified";

const getWorkspaceLabel = (quiz) =>
  quiz.center ? "Center Quiz" : "Personal Quiz";

const getAttemptsRemaining = (quiz) => {
  const remaining = Number(quiz.attemptsRemaining);

  if (Number.isFinite(remaining)) {
    return Math.max(remaining, 0);
  }

  return Math.max(Number(quiz.maxAttempts) || 1, 0);
};

const getQuizAvailability = (quiz) => {
  const now = new Date();

  if (quiz.hasActiveAttempt) {
    return {
      label: "In Progress",
      className: "in-progress"
    };
  }

  if (getAttemptsRemaining(quiz) <= 0) {
    return {
      label: "Completed",
      className: "completed"
    };
  }

  if (quiz.startAt && new Date(quiz.startAt) > now) {
    return {
      label: "Upcoming",
      className: "upcoming"
    };
  }

  if (quiz.endAt && new Date(quiz.endAt) <= now) {
    return {
      label: "Closed",
      className: "closed"
    };
  }

  return {
    label: "Available",
    className: "available"
  };
};

// ============================================
// COMPONENT
// ============================================

const StudentQuizzes = () => {
  // DATA
  const [quizzes, setQuizzes] = useState([]);

  // FILTERS
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // LOADING / ERRORS
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // QUIZ FLOW
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [showStartModal, setShowStartModal] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");

  // PAGINATION
  const [page, setPage] = useState(1);

  // ============================================
  // FETCH QUIZZES
  // ============================================

  const fetchQuizzes = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      const response = await api.get(
        "/student-quizzes/available"
      );

      const data = response.data?.data || {};

      setQuizzes(
        Array.isArray(data.quizzes) ? data.quizzes : []
      );
    } catch (err) {
      console.error("Fetch Student Quizzes Error:", err);

      setError(
        err.response?.data?.message ||
        "Failed to load quizzes. Please try again."
      );
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  // ============================================
  // FILTER QUIZZES
  // ============================================

  const filteredQuizzes = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return quizzes.filter((quiz) => {
      const teacher =
        quiz.teacher?.fullName?.toLowerCase() || "";

      const center =
        quiz.center?.name?.toLowerCase() || "";

      const title =
        quiz.title?.toLowerCase() || "";

      const description =
        quiz.description?.toLowerCase() || "";

      const subject =
        getSubjectLabel(quiz.subject).toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        title.includes(normalizedSearch) ||
        description.includes(normalizedSearch) ||
        teacher.includes(normalizedSearch) ||
        center.includes(normalizedSearch) ||
        subject.includes(normalizedSearch);

      const matchesSubject =
        !selectedSubject ||
        quiz.subject === selectedSubject;

      const workspace = getWorkspaceLabel(quiz);

      const matchesWorkspace =
        !selectedWorkspace ||
        (selectedWorkspace === "center" &&
          workspace === "Center Quiz") ||
        (selectedWorkspace === "personal" &&
          workspace === "Personal Quiz");

      const availability = getQuizAvailability(quiz);

      const matchesStatus =
        !selectedStatus ||
        availability.className === selectedStatus;

      return (
        matchesSearch &&
        matchesSubject &&
        matchesWorkspace &&
        matchesStatus
      );
    });
  }, [
    quizzes,
    searchTerm,
    selectedSubject,
    selectedWorkspace,
    selectedStatus
  ]);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [
    searchTerm,
    selectedSubject,
    selectedWorkspace,
    selectedStatus
  ]);

  // ============================================
  // STATISTICS
  // ============================================

  const stats = useMemo(() => {
    return {
      total: quizzes.length,

      available: quizzes.filter(
        (quiz) =>
          getQuizAvailability(quiz).className === "available"
      ).length,

      inProgress: quizzes.filter(
        (quiz) => quiz.hasActiveAttempt
      ).length,

      completed: quizzes.filter(
        (quiz) =>
          !quiz.hasActiveAttempt &&
          getAttemptsRemaining(quiz) <= 0
      ).length
    };
  }, [quizzes]);

  // ============================================
  // PAGINATION
  // ============================================

  const totalPages = Math.ceil(
    filteredQuizzes.length / PAGE_LIMIT
  );

  const paginatedQuizzes = filteredQuizzes.slice(
    (page - 1) * PAGE_LIMIT,
    page * PAGE_LIMIT
  );

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) {
      return;
    }

    setPage(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // ============================================
  // START / CONTINUE QUIZ
  // ============================================

  const handleStartQuiz = async (quiz) => {
    if (!quiz?._id || actionLoading) {
      return;
    }

    try {
      setActionLoading(quiz._id);
      setError("");
      setSubmissionMessage("");

      const response = await api.post(
        `/student-quizzes/${quiz._id}/start`
      );

      const attempt = response.data?.data?.attempt;

      if (!attempt) {
        throw new Error(
          "The server did not return a quiz attempt."
        );
      }

      if (
        !attempt.attemptId ||
        !Array.isArray(attempt.questions)
      ) {
        throw new Error(
          "The returned quiz attempt has an invalid format."
        );
      }

      // Open the actual quiz screen
      setActiveQuiz({
        quiz,
        attempt
      });

      setShowStartModal(false);
    } catch (err) {
      console.error("Start Student Quiz Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to start quiz. Please try again."
      );

      await fetchQuizzes(false);
    } finally {
      setActionLoading("");
    }
  };

  // ============================================
  // QUIZ CARD ACTION
  // ============================================

  const handleQuizAction = (quiz) => {
    if (quiz.hasActiveAttempt) {
      // Existing attempt: continue directly
      handleStartQuiz(quiz);
      return;
    }

    // New attempt: ask for confirmation
    setActiveQuiz({
      quiz,
      attempt: null
    });

    setShowStartModal(true);
  };

  // ============================================
  // QUIZ SUBMITTED
  // ============================================

  const handleQuizSubmitted = async () => {
    setActiveQuiz(null);
    setShowStartModal(false);

    setSubmissionMessage(
      "Your quiz has been submitted successfully. Your results will be available when released."
    );

    await fetchQuizzes(false);
  };

  // ============================================
  // CLOSE MODAL
  // ============================================

  const closeStartModal = () => {
    if (actionLoading) return;

    setShowStartModal(false);
    setActiveQuiz(null);
  };

  // ============================================
  // CLEAR FILTERS
  // ============================================

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedSubject("");
    setSelectedWorkspace("");
    setSelectedStatus("");
  };

  // ============================================
  // QUIZ CARD
  // ============================================

  const renderQuizCard = (quiz) => {
    const availability = getQuizAvailability(quiz);

    const isActive = Boolean(quiz.hasActiveAttempt);

    const attemptsRemaining = getAttemptsRemaining(quiz);

    const isUpcoming =
      availability.className === "upcoming";

    const isClosed =
      availability.className === "closed";

    // Active attempts must always be resumable
    const disabled =
      !isActive &&
      (attemptsRemaining <= 0 || isUpcoming || isClosed);

    const isActionLoading =
      actionLoading === quiz._id;

    return (
      <article
        className="student-quiz-card"
        key={quiz._id}
      >
        {/* CARD TOP */}
        <div className="student-quiz-card-top">
          <span className="student-quiz-subject">
            {getSubjectLabel(quiz.subject)}
          </span>

          <span
            className={`student-quiz-status ${availability.className}`}
          >
            <span className="student-status-dot" />
            {availability.label}
          </span>
        </div>

        {/* ICON */}
        <div className="student-quiz-card-icon">
          <ClipboardList size={29} />
        </div>

        {/* CONTENT */}
        <div className="student-quiz-card-content">
          <h3>{quiz.title}</h3>

          <p>
            {quiz.description ||
              "Complete this assessment and test your understanding."}
          </p>

          {/* TEACHER */}
          <div className="student-quiz-teacher">
            <div className="student-quiz-avatar">
              {quiz.teacher?.avatar ? (
                <img
                  src={quiz.teacher.avatar}
                  alt={quiz.teacher.fullName || "Teacher"}
                />
              ) : (
                <GraduationCap size={17} />
              )}
            </div>

            <div>
              <span>Created by</span>
              <strong>
                {quiz.teacher?.fullName || "Teacher"}
              </strong>
            </div>
          </div>

          {/* WORKSPACE */}
          <div className="student-quiz-workspace">
            <Building2 size={15} />

            <span>
              {quiz.center?.name || "Personal Workspace"}
            </span>

            <small>{getWorkspaceLabel(quiz)}</small>
          </div>

          {/* META */}
          <div className="student-quiz-meta">
            <span>
              <Clock size={15} />
              {formatDuration(quiz.duration)}
            </span>

            <span>
              <Trophy size={15} />
              {quiz.totalPoints || 0} Points
            </span>
          </div>

          {/* DETAILS */}
          <div className="student-quiz-details">
            <div>
              <span>Passing Score</span>
              <strong>
                {quiz.passingScore ?? 0}%
              </strong>
            </div>

            <div>
              <span>Attempts Left</span>
              <strong>
                {isActive ? "Active" : attemptsRemaining}
              </strong>
            </div>

            <div>
              <span>Max Attempts</span>
              <strong>
                {quiz.maxAttempts || 1}
              </strong>
            </div>
          </div>

          {/* SCHEDULE */}
          {(quiz.startAt || quiz.endAt) && (
            <div className="student-quiz-schedule">
              {quiz.startAt && (
                <div>
                  <CalendarDays size={14} />
                  <span>
                    Starts: {formatDate(quiz.startAt)}
                  </span>
                </div>
              )}

              {quiz.endAt && (
                <div>
                  <Hourglass size={14} />
                  <span>
                    Ends: {formatDate(quiz.endAt)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ACTION */}
          <button
            type="button"
            className={`student-quiz-action ${
              isActive ? "continue" : ""
            }`}
            onClick={() => handleQuizAction(quiz)}
            disabled={disabled || Boolean(actionLoading)}
          >
            {isActionLoading ? (
              <>
                <RefreshCw
                  size={17}
                  className="student-quiz-spin"
                />
                Please wait...
              </>
            ) : isActive ? (
              <>
                <RotateCcw size={17} />
                Continue Quiz
                <ArrowRight size={17} />
              </>
            ) : disabled ? (
              <>
                <LockKeyhole size={17} />
                {isUpcoming
                  ? "Not Started Yet"
                  : isClosed
                  ? "Quiz Closed"
                  : "Attempts Completed"}
              </>
            ) : (
              <>
                <PlayCircle size={18} />
                Start Quiz
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </article>
    );
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="student-quizzes-page">

      {/* ======================================
          HEADER
      ====================================== */}

      <div className="student-quizzes-header">
        <div>
          <div className="student-quizzes-eyebrow">
            <GraduationCap size={16} />
            Learning Space
          </div>

          <h1>My Quizzes</h1>

          <p>
            Challenge yourself, test your knowledge,
            and track your academic progress.
          </p>
        </div>

        <button
          type="button"
          className="student-quizzes-refresh"
          onClick={() => fetchQuizzes()}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={
              loading ? "student-quiz-spin" : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* ======================================
          SUBMISSION SUCCESS
      ====================================== */}

      {submissionMessage && (
        <div className="student-quizzes-success">
          <CheckCircle2 size={19} />

          <span>{submissionMessage}</span>

          <button
            type="button"
            onClick={() => setSubmissionMessage("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ======================================
          STATS
      ====================================== */}

      <div className="student-quizzes-stats">

        <div className="student-quiz-stat-card">
          <div className="student-quiz-stat-icon purple">
            <ClipboardList size={22} />
          </div>

          <div>
            <span>Total Quizzes</span>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="student-quiz-stat-card">
          <div className="student-quiz-stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Available</span>
            <strong>{stats.available}</strong>
          </div>
        </div>

        <div className="student-quiz-stat-card">
          <div className="student-quiz-stat-icon blue">
            <Timer size={22} />
          </div>

          <div>
            <span>In Progress</span>
            <strong>{stats.inProgress}</strong>
          </div>
        </div>

        <div className="student-quiz-stat-card">
          <div className="student-quiz-stat-icon orange">
            <Trophy size={22} />
          </div>

          <div>
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>
        </div>

      </div>

      {/* ======================================
          FILTERS
      ====================================== */}

      <div className="student-quizzes-filters">

        {/* SEARCH */}
        <div className="student-quizzes-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search quizzes, teachers, subjects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
        </div>

        {/* SUBJECT */}
        <div className="student-quiz-filter-select">
          <Filter size={17} />

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            {SUBJECTS.map((subject) => (
              <option
                key={subject.value}
                value={subject.value}
              >
                {subject.label}
              </option>
            ))}
          </select>
        </div>

        {/* WORKSPACE */}
        <div className="student-quiz-filter-select">
          <Building2 size={17} />

          <select
            value={selectedWorkspace}
            onChange={(e) =>
              setSelectedWorkspace(e.target.value)
            }
          >
            <option value="">All Workspaces</option>
            <option value="center">Center Quizzes</option>
            <option value="personal">Personal Quizzes</option>
          </select>
        </div>

        {/* STATUS */}
        <div className="student-quiz-filter-select">
          <CircleCheck size={17} />

          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(e.target.value)
            }
          >
            <option value="">All Statuses</option>
            <option value="available">Available</option>
            <option value="in-progress">In Progress</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
            <option value="closed">Closed</option>
          </select>
        </div>

      </div>

      {/* ======================================
          ERROR
      ====================================== */}

      {error && (
        <div className="student-quizzes-error">
          <AlertCircle size={19} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => fetchQuizzes()}
          >
            Try Again
          </button>
        </div>
      )}

      {/* ======================================
          LOADING
      ====================================== */}

      {loading ? (
        <div className="student-quizzes-loading">
          <div className="student-quizzes-loader" />
          <p>Loading your quizzes...</p>
        </div>
      ) : filteredQuizzes.length === 0 ? (

        /* ====================================
           EMPTY STATE
        ==================================== */

        <div className="student-quizzes-empty">
          <div className="student-quiz-empty-icon">
            <ClipboardList size={37} />
          </div>

          <h3>
            {quizzes.length === 0
              ? "No quizzes available yet"
              : "No quizzes found"}
          </h3>

          <p>
            {quizzes.length === 0
              ? "Published quizzes from your teachers will appear here."
              : "Try changing your search or filters."}
          </p>

          {quizzes.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>

      ) : (

        /* ====================================
           QUIZZES CONTENT
        ==================================== */

        <>
          <div className="student-quizzes-results-heading">
            <div>
              <h2>Available Assessments</h2>

              <p>
                Showing {paginatedQuizzes.length} of{" "}
                {filteredQuizzes.length} quizzes
              </p>
            </div>
          </div>

          <div className="student-quizzes-grid">
            {paginatedQuizzes.map(renderQuizCard)}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="student-quizzes-pagination">

              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <div>
                Page <strong>{page}</strong> of{" "}
                <strong>{totalPages}</strong>
              </div>

              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
              >
                Next
                <ChevronRight size={18} />
              </button>

            </div>
          )}
        </>
      )}

      {/* ======================================
          START QUIZ MODAL
      ====================================== */}

      {showStartModal && activeQuiz && (
        <div
          className="student-quiz-modal-overlay"
          onClick={closeStartModal}
        >
          <div
            className="student-quiz-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="student-quiz-modal-header">
              <div className="student-quiz-modal-icon">
                <ClipboardList size={25} />
              </div>

              <button
                type="button"
                onClick={closeStartModal}
                className="student-quiz-modal-close"
                disabled={Boolean(actionLoading)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="student-quiz-modal-body">
              <span className="student-quiz-modal-eyebrow">
                READY TO BEGIN?
              </span>

              <h2>{activeQuiz.quiz.title}</h2>

              <p>
                Make sure you're ready before starting.
                Your timer will begin as soon as you continue.
              </p>

              <div className="student-quiz-modal-info">

                <div>
                  <Clock size={17} />
                  <span>
                    {formatDuration(activeQuiz.quiz.duration)}
                  </span>
                </div>

                <div>
                  <Trophy size={17} />
                  <span>
                    {activeQuiz.quiz.totalPoints || 0} Total Points
                  </span>
                </div>

                <div>
                  <RotateCcw size={17} />
                  <span>
                    {getAttemptsRemaining(activeQuiz.quiz)} Attempts Remaining
                  </span>
                </div>

              </div>
            </div>

            <div className="student-quiz-modal-footer">

              <button
                type="button"
                className="student-quiz-cancel-btn"
                onClick={closeStartModal}
                disabled={Boolean(actionLoading)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="student-quiz-confirm-btn"
                onClick={() =>
                  handleStartQuiz(activeQuiz.quiz)
                }
                disabled={Boolean(actionLoading)}
              >
                {actionLoading === activeQuiz.quiz._id ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="student-quiz-spin"
                    />
                    Starting...
                  </>
                ) : (
                  <>
                    Start Now
                    <ArrowRight size={17} />
                  </>
                )}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* ======================================
          QUIZ ATTEMPT SCREEN
      ====================================== */}

      {activeQuiz?.attempt && (
        <StudentQuizAttempt
          quiz={activeQuiz.quiz}
          attempt={activeQuiz.attempt}
          onClose={() => setActiveQuiz(null)}
          onSubmitted={handleQuizSubmitted}
        />
      )}

    </div>
  );
};

export default StudentQuizzes;
