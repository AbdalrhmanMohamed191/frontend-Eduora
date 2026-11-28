
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";

import api from "../../../services/api";
import "./StudentResults.css";

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? {};

const getList = (data, keys = []) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }

  return String(value);
};

const getQuiz = (attempt) =>
  attempt?.quiz && typeof attempt.quiz === "object"
    ? attempt.quiz
    : {};

const getQuizTitle = (attempt) => {
  const quiz = getQuiz(attempt);

  return (
    quiz.title ||
    quiz.name ||
    attempt.quizTitle ||
    attempt.title ||
    "Quiz"
  );
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const isResultAvailable = (attempt) => {
  return (
    attempt?.gradingStatus === "completed" &&
    attempt?.percentage !== null &&
    attempt?.percentage !== undefined
  );
};

const getAttemptState = (attempt) => {
  if (attempt?.status === "in_progress") {
    return {
      key: "in-progress",
      label: "In Progress",
      description: "You haven't submitted this quiz yet.",
    };
  }

  if (attempt?.gradingStatus === "pending_review") {
    return {
      key: "pending",
      label: "Under Review",
      description: "Your written answers are waiting for grading.",
    };
  }

  if (attempt?.gradingStatus !== "completed") {
    return {
      key: "pending",
      label: "Waiting for Result",
      description: "Your result is not available yet.",
    };
  }

  if (!isResultAvailable(attempt)) {
    return {
      key: "waiting",
      label: "Waiting for Publication",
      description: "Your teacher hasn't published this result yet.",
    };
  }

  return {
    key: "completed",
    label: "Result Available",
    description: "Your quiz result is ready.",
  };
};

function StudentResults() {
  const navigate = useNavigate();

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchAttempts = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/student-quizzes/my-attempts");
      const data = getResponseData(response);

      const list = getList(data, [
        "attempts",
        "results",
        "items",
        "myAttempts",
      ]);

      setAttempts(list);
    } catch (err) {
      console.error("Fetch student attempts error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load your quiz results. Please try again."
      );
      setAttempts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAttempts();
  }, [fetchAttempts]);

  const stats = useMemo(() => {
    const available = attempts.filter(isResultAvailable);

    const average =
      available.length > 0
        ? available.reduce(
            (sum, attempt) => sum + Number(attempt.percentage || 0),
            0
          ) / available.length
        : 0;

    const passed = available.filter(
      (attempt) => attempt.passed === true
    ).length;

    const pending = attempts.filter((attempt) => {
      const state = getAttemptState(attempt);
      return (
        state.key === "pending" ||
        state.key === "waiting"
      );
    }).length;

    return {
      total: attempts.length,
      available: available.length,
      average,
      passed,
      pending,
    };
  }, [attempts]);

  const filteredAttempts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return attempts.filter((attempt) => {
      const title = getQuizTitle(attempt).toLowerCase();
      const subject = String(
        getQuiz(attempt).subject || attempt.subject || ""
      ).toLowerCase();

      const matchesSearch =
        !query ||
        title.includes(query) ||
        subject.includes(query);

      const state = getAttemptState(attempt);

      let matchesFilter = true;

      if (filter === "available") {
        matchesFilter = state.key === "completed";
      } else if (filter === "pending") {
        matchesFilter =
          state.key === "pending" || state.key === "waiting";
      } else if (filter === "progress") {
        matchesFilter = state.key === "in-progress";
      }

      return matchesSearch && matchesFilter;
    });
  }, [attempts, search, filter]);

  const handleOpenResult = (attempt) => {
    const attemptId = getId(attempt);

    if (!attemptId || !isResultAvailable(attempt)) return;

    navigate(`/student/quizzes/${attemptId}/result`);
  };

  const handleContinueQuiz = (attempt) => {
    const quizId = getId(attempt.quiz);

    if (!quizId) return;

    navigate(`/student/quizzes/${quizId}`);
  };

  return (
    <div className="student-results-page">
      <div className="sr-header">
        <div>
          <div className="sr-eyebrow">
            <Award size={16} />
            YOUR LEARNING PROGRESS
          </div>

          <h1>My Results</h1>

          <p>
            Track your quiz performance and review your results.
          </p>
        </div>

        <button
          type="button"
          className="sr-refresh-btn"
          onClick={() => fetchAttempts(true)}
          disabled={loading || refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "sr-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="sr-alert">
          <XCircle size={18} />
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

      <div className="sr-stats-grid">
        <div className="sr-stat-card">
          <div className="sr-stat-icon purple">
            <FileText size={21} />
          </div>

          <div>
            <span>Total Attempts</span>
            <strong>{loading ? "—" : stats.total}</strong>
          </div>
        </div>

        <div className="sr-stat-card">
          <div className="sr-stat-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Available Results</span>
            <strong>{loading ? "—" : stats.available}</strong>
          </div>
        </div>

        <div className="sr-stat-card">
          <div className="sr-stat-icon blue">
            <Target size={21} />
          </div>

          <div>
            <span>Average Score</span>
            <strong>
              {loading ? "—" : `${Math.round(stats.average)}%`}
            </strong>
          </div>
        </div>

        <div className="sr-stat-card">
          <div className="sr-stat-icon orange">
            <Clock3 size={21} />
          </div>

          <div>
            <span>Waiting Results</span>
            <strong>{loading ? "—" : stats.pending}</strong>
          </div>
        </div>
      </div>

      <section className="sr-results-section">
        <div className="sr-section-heading">
          <div>
            <h2>Quiz History</h2>
            <p>
              All your quiz attempts and their latest status.
            </p>
          </div>

          <div className="sr-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search quizzes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="sr-filters">
          <button
            type="button"
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All Attempts
          </button>

          <button
            type="button"
            className={filter === "available" ? "active" : ""}
            onClick={() => setFilter("available")}
          >
            Results Available
          </button>

          <button
            type="button"
            className={filter === "pending" ? "active" : ""}
            onClick={() => setFilter("pending")}
          >
            Waiting
          </button>

          <button
            type="button"
            className={filter === "progress" ? "active" : ""}
            onClick={() => setFilter("progress")}
          >
            In Progress
          </button>
        </div>

        {loading ? (
          <div className="sr-loading">
            <Loader2 size={30} className="sr-spinning" />
            <span>Loading your results...</span>
          </div>
        ) : filteredAttempts.length === 0 ? (
          <div className="sr-empty">
            <div className="sr-empty-icon">
              <BarChart3 size={30} />
            </div>

            <h3>
              {attempts.length === 0
                ? "No quiz attempts yet"
                : "No results found"}
            </h3>

            <p>
              {attempts.length === 0
                ? "Your quiz attempts and scores will appear here."
                : "Try changing the search or filter."}
            </p>
          </div>
        ) : (
          <div className="sr-results-list">
            {filteredAttempts.map((attempt, index) => {
              const attemptId = getId(attempt);
              const quiz = getQuiz(attempt);
              const state = getAttemptState(attempt);
              const available = isResultAvailable(attempt);

              const percentage = available
                ? Number(attempt.percentage)
                : null;

              const passed = available
                ? attempt.passed
                : null;

              return (
                <article
                  className="sr-result-card"
                  key={attemptId || index}
                >
                  <div className="sr-result-main">
                    <div className="sr-quiz-icon">
                      <BookOpen size={22} />
                    </div>

                    <div className="sr-quiz-info">
                      <div className="sr-quiz-title-row">
                        <h3>{getQuizTitle(attempt)}</h3>

                        <span className={`sr-status ${state.key}`}>
                          {state.label}
                        </span>
                      </div>

                      <div className="sr-quiz-meta">
                        <span>
                          <BookOpen size={14} />
                          {quiz.subject ||
                            attempt.subject ||
                            "General"}
                        </span>

                        <span>
                          <Clock3 size={14} />
                          {formatDate(
                            attempt.submittedAt ||
                              attempt.startedAt ||
                              attempt.createdAt
                          )}
                        </span>

                        {attempt.attemptNumber && (
                          <span>
                            Attempt #{attempt.attemptNumber}
                          </span>
                        )}
                      </div>

                      <p className="sr-state-description">
                        {state.description}
                      </p>
                    </div>
                  </div>

                  <div className="sr-result-score">
                    {available ? (
                      <>
                        <div className="sr-score-number">
                          <strong>{Math.round(percentage)}%</strong>
                          <span>
                            {attempt.earnedPoints ?? 0} /{" "}
                            {attempt.totalPoints ?? 0} Points
                          </span>
                        </div>

                        <div
                          className={`sr-pass-state ${
                            passed ? "passed" : "failed"
                          }`}
                        >
                          {passed ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <XCircle size={15} />
                          )}

                          {passed ? "Passed" : "Not Passed"}
                        </div>
                      </>
                    ) : (
                      <div className="sr-no-score">
                        <Clock3 size={19} />
                        <span>Score unavailable</span>
                      </div>
                    )}
                  </div>

                  <div className="sr-result-action">
                    {available ? (
                      <button
                        type="button"
                        className="sr-view-btn"
                        onClick={() => handleOpenResult(attempt)}
                      >
                        View Result
                        <ChevronRight size={17} />
                      </button>
                    ) : state.key === "in-progress" ? (
                      <button
                        type="button"
                        className="sr-continue-btn"
                        onClick={() => handleContinueQuiz(attempt)}
                      >
                        Continue Quiz
                        <ChevronRight size={17} />
                      </button>
                    ) : (
                      <span className="sr-waiting-label">
                        <Clock3 size={15} />
                        Not available yet
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {!loading && stats.available > 0 && (
        <div className="sr-motivation">
          <div className="sr-motivation-icon">
            <Trophy size={22} />
          </div>

          <div>
            <h3>Keep up the great work!</h3>
            <p>
              Every quiz is a new opportunity to learn and improve.
              Keep practicing and track your progress here.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentResults;
