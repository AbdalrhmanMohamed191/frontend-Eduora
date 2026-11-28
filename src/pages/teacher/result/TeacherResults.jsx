
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  Eye,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Send,
  User,
  Users,
  X,
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherResults.css";

const PAGE_LIMIT = 10;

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

const getAttemptId = (attempt) =>
  attempt?._id || attempt?.id || attempt?.attemptId || "";

const getQuestionId = (question) =>
  getId(question?.questionId || question?._id || question?.question);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? {};

const getQuizTitle = (quiz) =>
  quiz?.title || quiz?.name || "Untitled Quiz";

const getStudentName = (attempt) =>
  attempt?.student?.fullName ||
  attempt?.student?.name ||
  attempt?.studentName ||
  "Unknown Student";

const getStatusLabel = (status) => {
  const statuses = {
    submitted: "Submitted",
    expired: "Expired",
    in_progress: "In Progress",
    pending: "Pending",
    pending_review: "Needs Review",
    completed: "Completed",
  };

  return statuses[status] || status || "Unknown";
};

const getGradingLabel = (status) => {
  if (status === "completed") return "Graded";
  if (status === "pending_review") return "Needs Manual Grading";
  return "Pending";
};

const getAnswerText = (answer) => {
  if (answer === null || answer === undefined || answer === "") {
    return "No answer";
  }

  if (typeof answer === "string" || typeof answer === "number") {
    return String(answer);
  }

  if (typeof answer === "boolean") {
    return answer ? "True" : "False";
  }

  if (Array.isArray(answer)) {
    return answer.map((item) => getAnswerText(item)).join(", ");
  }

  if (typeof answer === "object") {
    return (
      answer.text ||
      answer.value ||
      answer.label ||
      answer.optionText ||
      JSON.stringify(answer)
    );
  }

  return String(answer);
};

function TeacherResults() {
  const [workspace, setWorkspace] = useState("personal");
  const [centers, setCenters] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  const [attempts, setAttempts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [attemptDetails, setAttemptDetails] = useState(null);

  const [loadingCenters, setLoadingCenters] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [loadingAttempts, setLoadingAttempts] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [grading, setGrading] = useState(false);
  const [releasing, setReleasing] = useState(false);

  const [grades, setGrades] = useState({});
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isCenterWorkspace = workspace !== "personal";

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const fetchCenters = useCallback(async () => {
    setLoadingCenters(true);

    try {
      const response = await api.get("/teacher-dashboard/stats");
      const data = getResponseData(response);

      setCenters(
        getList(data, ["centers", "myCenters", "teacherCenters"])
      );
    } catch (err) {
      console.error("Fetch centers error:", err);
      setCenters([]);
    } finally {
      setLoadingCenters(false);
    }
  }, []);

  const fetchQuizzes = useCallback(async () => {
    setLoadingQuizzes(true);
    setError("");

    try {
      const params = {
        page: 1,
        limit: 100,
        status: "all",
      };

      if (workspace === "personal") {
        params.scope = "personal";
      } else {
        params.centerId = workspace;
      }

      const response = await api.get("/teacher-quizzes/my-quizzes", {
        params,
      });

      const data = getResponseData(response);
      const list = getList(data, [
        "quizzes",
        "items",
        "results",
        "data",
      ]);

      setQuizzes(list);
      setSelectedQuiz((current) => {
        if (!current) return null;

        return (
          list.find((quiz) => getId(quiz) === getId(current)) || null
        );
      });
    } catch (err) {
      console.error("Fetch quizzes error:", err);
      setQuizzes([]);
      setError(
        err.response?.data?.message || "Failed to load quizzes."
      );
    } finally {
      setLoadingQuizzes(false);
    }
  }, [workspace]);

  const fetchQuizAttempts = useCallback(
    async (quiz, page = 1) => {
      if (!quiz?._id && !quiz?.id) return;

      clearMessages();
      setLoadingAttempts(true);
      setSelectedQuiz(quiz);
      setSelectedAttempt(null);
      setAttemptDetails(null);
      setGrades({});

      try {
        const response = await api.get(
          `/teacher-quiz-results/${getId(quiz)}`,
          {
            params: {
              page,
              limit: PAGE_LIMIT,
            },
          }
        );

        const data = getResponseData(response);

        const attemptsList = getList(data, [
          "attempts",
          "results",
          "items",
        ]);

        setAttempts(attemptsList);

        const pageInfo = data?.pagination || data?.meta || {};

        setPagination({
          page: Number(pageInfo.page || page),
          totalPages: Number(
            pageInfo.totalPages ||
              pageInfo.pages ||
              data?.totalPages ||
              1
          ),
          total: Number(
            pageInfo.total ||
              pageInfo.totalItems ||
              data?.total ||
              attemptsList.length
          ),
        });
      } catch (err) {
        console.error("Fetch attempts error:", err);
        setAttempts([]);
        setError(
          err.response?.data?.message || "Failed to load quiz attempts."
        );
      } finally {
        setLoadingAttempts(false);
      }
    },
    []
  );

  const fetchAttemptDetails = useCallback(
    async (attempt) => {
      if (!selectedQuiz || !getAttemptId(attempt)) return;

      clearMessages();
      setSelectedAttempt(attempt);
      setAttemptDetails(null);
      setGrades({});
      setLoadingDetails(true);

      try {
        const response = await api.get(
          `/teacher-quiz-results/${getId(selectedQuiz)}/${getAttemptId(
            attempt
          )}`
        );

        const data = getResponseData(response);
        const details = data?.attempt || data?.result || data;

        setAttemptDetails(details);

        const initialGrades = {};
        const questions = details?.questions || [];
        const answers = details?.answers || [];

        questions.forEach((question) => {
          if (question?.type !== "essay") return;

          const questionId = getQuestionId(question);
          const answer = answers.find(
            (item) =>
              getId(item?.questionSnapshotId) === questionId ||
              getId(item?.questionId) === questionId
          );

          initialGrades[questionId] = {
            earnedPoints:
              answer?.earnedPoints !== null &&
              answer?.earnedPoints !== undefined
                ? String(answer.earnedPoints)
                : "",
            feedback: answer?.manualFeedback || "",
          };
        });

        setGrades(initialGrades);
      } catch (err) {
        console.error("Fetch attempt details error:", err);
        setError(
          err.response?.data?.message ||
            "Failed to load student attempt details."
        );
      } finally {
        setLoadingDetails(false);
      }
    },
    [selectedQuiz]
  );

  const handleGradeChange = (questionId, field, value) => {
    setGrades((current) => ({
      ...current,
      [questionId]: {
        ...current[questionId],
        [field]: value,
      },
    }));
  };

  const handleGradeAttempt = async () => {
    if (!selectedQuiz || !selectedAttempt || !attemptDetails) return;

    clearMessages();

    const essayQuestions = (attemptDetails.questions || []).filter(
      (question) => question.type === "essay"
    );

    const gradesPayload = [];

    for (const question of essayQuestions) {
      const questionId = getQuestionId(question);
      const grade = grades[questionId] || {};
      const earnedPoints = Number(grade.earnedPoints);

      if (
        grade.earnedPoints === "" ||
        !Number.isFinite(earnedPoints) ||
        earnedPoints < 0 ||
        earnedPoints > Number(question.points || 0)
      ) {
        setError(
          `Enter a valid grade for: ${
            question.questionText || "Essay question"
          }. Maximum points: ${question.points || 0}`
        );
        return;
      }

      gradesPayload.push({
        questionId,
        earnedPoints,
        feedback: grade.feedback || "",
      });
    }

    if (!gradesPayload.length) {
      setError("There are no essay questions to grade.");
      return;
    }

    setGrading(true);

    try {
      await api.patch(
        `/teacher-quiz-results/${getId(selectedQuiz)}/${getAttemptId(
          selectedAttempt
        )}/grade`,
        {
          grades: gradesPayload,
        }
      );

      setSuccess("Student answers have been graded successfully.");

      await fetchQuizAttempts(selectedQuiz, pagination.page);

      const updatedAttempt =
        attempts.find(
          (item) =>
            getAttemptId(item) === getAttemptId(selectedAttempt)
        ) || selectedAttempt;

      await fetchAttemptDetails(updatedAttempt);
    } catch (err) {
      console.error("Grade attempt error:", err);
      setError(
        err.response?.data?.message || "Failed to save grades."
      );
    } finally {
      setGrading(false);
    }
  };

  const handleReleaseResults = async () => {
    if (!selectedQuiz) return;

    const confirmed = window.confirm(
      "Are you sure you want to publish the available results to students?"
    );

    if (!confirmed) return;

    clearMessages();
    setReleasing(true);

    try {
      await api.patch(
        `/teacher-quiz-results/${getId(selectedQuiz)}/release`
      );

      setSuccess("Results have been published successfully.");
      await fetchQuizAttempts(selectedQuiz, pagination.page);
    } catch (err) {
      console.error("Release results error:", err);
      setError(
        err.response?.data?.message ||
          "Could not publish results. Make sure all attempts are graded."
      );
    } finally {
      setReleasing(false);
    }
  };

  const handleBackToQuizzes = () => {
    setSelectedQuiz(null);
    setAttempts([]);
    setSelectedAttempt(null);
    setAttemptDetails(null);
    setGrades({});
    clearMessages();
  };

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  useEffect(() => {
    setSelectedQuiz(null);
    setAttempts([]);
    setSelectedAttempt(null);
    setAttemptDetails(null);
    fetchQuizzes();
  }, [workspace, fetchQuizzes]);

  const filteredQuizzes = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return quizzes;

    return quizzes.filter((quiz) =>
      `${getQuizTitle(quiz)} ${quiz.subject || ""}`
        .toLowerCase()
        .includes(value)
    );
  }, [quizzes, search]);

  const attemptStats = useMemo(() => {
    const submitted = attempts.filter(
      (attempt) =>
        attempt.status === "submitted" || attempt.status === "expired"
    );

    const completed = submitted.filter(
      (attempt) => attempt.gradingStatus === "completed"
    );

    const pending = submitted.filter(
      (attempt) => attempt.gradingStatus !== "completed"
    );

    const released = completed.filter(
      (attempt) => Boolean(attempt.resultsReleasedAt)
    );

    return {
      total: attempts.length,
      submitted: submitted.length,
      completed: completed.length,
      pending: pending.length,
      released: released.length,
    };
  }, [attempts]);

  const questions = attemptDetails?.questions || [];
  const answers = attemptDetails?.answers || [];

  const getQuestionAnswer = (question) => {
    const questionId = getQuestionId(question);

    return answers.find(
      (answer) =>
        getId(answer?.questionSnapshotId) === questionId ||
        getId(answer?.questionId) === questionId
    );
  };

  const allResultsGraded =
    attempts.length > 0 &&
    attempts
      .filter(
        (attempt) =>
          attempt.status === "submitted" || attempt.status === "expired"
      )
      .every((attempt) => attempt.gradingStatus === "completed");

  const resultsAlreadyReleased = attempts.some(
    (attempt) => Boolean(attempt.resultsReleasedAt)
  );

  return (
    <div className="teacher-results-page">
      <div className="teacher-results-header">
        <div>
          <div className="teacher-results-eyebrow">
            <BarChart3 size={16} />
            Assessment Management
          </div>

          <h1>Quiz Results</h1>

          <p>
            Review student attempts, grade written answers, and publish
            results.
          </p>
        </div>

        <button
          type="button"
          className="tr-refresh-btn"
          onClick={() =>
            selectedQuiz
              ? fetchQuizAttempts(selectedQuiz, pagination.page)
              : fetchQuizzes()
          }
          disabled={loadingQuizzes || loadingAttempts}
        >
          <RefreshCw
            size={17}
            className={
              loadingQuizzes || loadingAttempts ? "tr-spinning" : ""
            }
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="tr-alert tr-alert-error">
          <X size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="tr-alert tr-alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {!selectedQuiz ? (
        <>
          <div className="tr-workspace-bar">
            <div className="tr-workspace-title">
              <Building2 size={19} />
              <span>Choose Workspace</span>
            </div>

            <div className="tr-workspace-control">
              <button
                type="button"
                className={
                  workspace === "personal" ? "active" : ""
                }
                onClick={() => setWorkspace("personal")}
              >
                <User size={16} />
                Personal Quizzes
              </button>

              <div className="tr-center-select-wrap">
                <Building2 size={16} />

                <select
                  value={isCenterWorkspace ? workspace : ""}
                  onChange={(event) =>
                    setWorkspace(event.target.value || "personal")
                  }
                  disabled={loadingCenters || centers.length === 0}
                >
                  <option value="">Center Quizzes</option>
                  {centers.map((center) => (
                    <option
                      key={getId(center)}
                      value={getId(center)}
                    >
                      {center.name || center.center?.name || "Center"}
                    </option>
                  ))}
                </select>

                <ChevronDown size={15} />
              </div>
            </div>
          </div>

          <div className="tr-section-heading">
            <div>
              <h2>Select a Quiz</h2>
              <p>
                Choose a quiz to view its student attempts and results.
              </p>
            </div>

            <div className="tr-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search quizzes..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {loadingQuizzes ? (
            <div className="tr-loading">
              <Loader2 className="tr-spinning" size={30} />
              <span>Loading quizzes...</span>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="tr-empty">
              <div className="tr-empty-icon">
                <ClipboardList size={30} />
              </div>
              <h3>No quizzes found</h3>
              <p>
                {search
                  ? "Try another search term."
                  : "There are no quizzes in this workspace yet."}
              </p>
            </div>
          ) : (
            <div className="tr-quiz-grid">
              {filteredQuizzes.map((quiz) => (
                <button
                  type="button"
                  className="tr-quiz-card"
                  key={getId(quiz)}
                  onClick={() => fetchQuizAttempts(quiz)}
                >
                  <div className="tr-quiz-card-top">
                    <div className="tr-quiz-icon">
                      <FileText size={22} />
                    </div>

                    <span
                      className={`tr-status tr-status-${(
                        quiz.status || "draft"
                      ).toLowerCase()}`}
                    >
                      {quiz.status || "Draft"}
                    </span>
                  </div>

                  <h3>{getQuizTitle(quiz)}</h3>

                  <div className="tr-quiz-meta">
                    <span>
                      <BookOpen size={15} />
                      {quiz.subject || "General"}
                    </span>

                    <span>
                      <ClipboardList size={15} />
                      {quiz.questionsCount ??
                        quiz.questions?.length ??
                        0}{" "}
                      Questions
                    </span>
                  </div>

                  <div className="tr-quiz-card-footer">
                    <span>View student results</span>
                    <ArrowRight size={17} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="tr-breadcrumb">
            <button type="button" onClick={handleBackToQuizzes}>
              <ArrowLeft size={17} />
              All Quizzes
            </button>
            <span>/</span>
            <strong>{getQuizTitle(selectedQuiz)}</strong>
          </div>

          <div className="tr-selected-quiz">
            <div className="tr-selected-quiz-icon">
              <ClipboardList size={25} />
            </div>

            <div className="tr-selected-quiz-info">
              <span>QUIZ RESULTS</span>
              <h2>{getQuizTitle(selectedQuiz)}</h2>
              <p>
                {selectedQuiz.subject || "General"}{" "}
                <span>•</span>{" "}
                {selectedQuiz.questionsCount ??
                  selectedQuiz.questions?.length ??
                  0}{" "}
                Questions
              </p>
            </div>

            <button
              type="button"
              className="tr-back-btn"
              onClick={handleBackToQuizzes}
            >
              <ArrowLeft size={16} />
              Back to Quizzes
            </button>
          </div>

          {loadingAttempts ? (
            <div className="tr-loading">
              <Loader2 className="tr-spinning" size={30} />
              <span>Loading student attempts...</span>
            </div>
          ) : (
            <>
              <div className="tr-stats-grid">
                <div className="tr-stat-card">
                  <div className="tr-stat-icon purple">
                    <Users size={20} />
                  </div>
                  <div>
                    <span>Total Attempts</span>
                    <strong>{attemptStats.total}</strong>
                  </div>
                </div>

                <div className="tr-stat-card">
                  <div className="tr-stat-icon blue">
                    <Send size={20} />
                  </div>
                  <div>
                    <span>Submitted</span>
                    <strong>{attemptStats.submitted}</strong>
                  </div>
                </div>

                <div className="tr-stat-card">
                  <div className="tr-stat-icon green">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <span>Graded</span>
                    <strong>{attemptStats.completed}</strong>
                  </div>
                </div>

                <div className="tr-stat-card">
                  <div className="tr-stat-icon orange">
                    <Clock3 size={20} />
                  </div>
                  <div>
                    <span>Needs Review</span>
                    <strong>{attemptStats.pending}</strong>
                  </div>
                </div>
              </div>

              <div className="tr-attempts-layout">
                <section className="tr-attempts-panel">
                  <div className="tr-panel-heading">
                    <div>
                      <h3>Student Attempts</h3>
                      <p>
                        Select a student to inspect their answers.
                      </p>
                    </div>

                    <span className="tr-count">
                      {pagination.total} Attempts
                    </span>
                  </div>

                  {attempts.length === 0 ? (
                    <div className="tr-empty tr-empty-small">
                      <Users size={28} />
                      <h3>No attempts yet</h3>
                      <p>Students haven't submitted this quiz yet.</p>
                    </div>
                  ) : (
                    <div className="tr-attempt-list">
                      {attempts.map((attempt) => {
                        const attemptId = getAttemptId(attempt);
                        const isSelected =
                          getAttemptId(selectedAttempt) === attemptId;

                        return (
                          <button
                            type="button"
                            key={attemptId}
                            className={`tr-attempt-item ${
                              isSelected ? "selected" : ""
                            }`}
                            onClick={() =>
                              fetchAttemptDetails(attempt)
                            }
                          >
                            <div className="tr-student-avatar">
                              {attempt.student?.avatar ? (
                                <img
                                  src={attempt.student.avatar}
                                  alt={getStudentName(attempt)}
                                />
                              ) : (
                                <User size={19} />
                              )}
                            </div>

                            <div className="tr-attempt-main">
                              <strong>{getStudentName(attempt)}</strong>
                              <span>
                                {attempt.student?.email ||
                                  attempt.studentEmail ||
                                  "Student"}
                              </span>
                              <small>
                                Submitted:{" "}
                                {formatDate(attempt.submittedAt)}
                              </small>
                            </div>

                            <div className="tr-attempt-status">
                              <span
                                className={`tr-status tr-status-${(
                                  attempt.gradingStatus || "pending"
                                ).toLowerCase()}`}
                              >
                                {getGradingLabel(
                                  attempt.gradingStatus
                                )}
                              </span>

                              {attempt.gradingStatus === "completed" &&
                                (attempt.showResultImmediately ||
                                  attempt.resultsReleasedAt) && (
                                  <small className="tr-released-label">
                                    <Check size={12} />
                                    Available to student
                                  </small>
                                )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {pagination.totalPages > 1 && (
                    <div className="tr-pagination">
                      <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() =>
                          fetchQuizAttempts(
                            selectedQuiz,
                            pagination.page - 1
                          )
                        }
                      >
                        <ArrowLeft size={16} />
                        Previous
                      </button>

                      <span>
                        Page {pagination.page} of{" "}
                        {pagination.totalPages}
                      </span>

                      <button
                        type="button"
                        disabled={
                          pagination.page >= pagination.totalPages
                        }
                        onClick={() =>
                          fetchQuizAttempts(
                            selectedQuiz,
                            pagination.page + 1
                          )
                        }
                      >
                        Next
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  )}
                </section>

                <section className="tr-details-panel">
                  {!selectedAttempt ? (
                    <div className="tr-details-placeholder">
                      <div>
                        <Eye size={30} />
                      </div>
                      <h3>Student Details</h3>
                      <p>
                        Select an attempt from the list to view answers
                        and grade written questions.
                      </p>
                    </div>
                  ) : loadingDetails ? (
                    <div className="tr-loading">
                      <Loader2 className="tr-spinning" size={28} />
                      <span>Loading answers...</span>
                    </div>
                  ) : attemptDetails ? (
                    <>
                      <div className="tr-details-heading">
                        <div>
                          <span>ATTEMPT DETAILS</span>
                          <h3>{getStudentName(selectedAttempt)}</h3>
                          <p>
                            {selectedAttempt.student?.email ||
                              selectedAttempt.studentEmail ||
                              ""}
                          </p>
                        </div>

                        <span
                          className={`tr-status tr-status-${(
                            attemptDetails.gradingStatus || "pending"
                          ).toLowerCase()}`}
                        >
                          {getGradingLabel(
                            attemptDetails.gradingStatus
                          )}
                        </span>
                      </div>

                      <div className="tr-result-summary">
                        <div>
                          <span>Score</span>
                          <strong>
                            {attemptDetails.earnedPoints ?? "—"}
                            <small>
                              {" "}
                              / {attemptDetails.totalPoints ?? "—"}
                            </small>
                          </strong>
                        </div>

                        <div>
                          <span>Percentage</span>
                          <strong>
                            {attemptDetails.percentage !== null &&
                            attemptDetails.percentage !== undefined
                              ? `${attemptDetails.percentage}%`
                              : "—"}
                          </strong>
                        </div>

                        <div>
                          <span>Submitted</span>
                          <strong className="tr-date-value">
                            {formatDate(attemptDetails.submittedAt)}
                          </strong>
                        </div>
                      </div>

                      <div className="tr-questions-heading">
                        <h4>Student Answers</h4>
                        <span>{questions.length} Questions</span>
                      </div>

                      <div className="tr-answer-list">
                        {questions.map((question, index) => {
                          const questionId = getQuestionId(question);
                          const answer = getQuestionAnswer(question);
                          const isEssay = question.type === "essay";
                          const grade = grades[questionId] || {};

                          return (
                            <article
                              className="tr-answer-card"
                              key={questionId || index}
                            >
                              <div className="tr-question-top">
                                <span className="tr-question-number">
                                  Question {index + 1}
                                </span>

                                <span className="tr-question-points">
                                  {question.points ?? 0} Points
                                </span>
                              </div>

                              <h5>
                                {question.questionText ||
                                  question.text ||
                                  "Question"}
                              </h5>

                              {question.image && (
                                <img
                                  className="tr-question-image"
                                  src={question.image}
                                  alt="Question"
                                />
                              )}

                              <div className="tr-student-answer">
                                <span>Student Answer</span>
                                <p>
                                  {getAnswerText(answer?.answer)}
                                </p>
                              </div>

                              {!isEssay &&
                                answer?.isCorrect !== null &&
                                answer?.isCorrect !== undefined && (
                                  <div
                                    className={`tr-auto-grade ${
                                      answer.isCorrect
                                        ? "correct"
                                        : "incorrect"
                                    }`}
                                  >
                                    {answer.isCorrect ? (
                                      <CheckCircle2 size={16} />
                                    ) : (
                                      <X size={16} />
                                    )}
                                    {answer.isCorrect
                                      ? "Correct Answer"
                                      : "Incorrect Answer"}
                                    <strong>
                                      {answer.earnedPoints ?? 0} /{" "}
                                      {question.points ?? 0}
                                    </strong>
                                  </div>
                                )}

                              {isEssay && (
                                <div className="tr-manual-grade">
                                  <div className="tr-manual-grade-title">
                                    <FileText size={16} />
                                    Manual Grading
                                  </div>

                                  {attemptDetails.gradingStatus ===
                                    "completed" && (
                                    <div className="tr-saved-grade">
                                      <CheckCircle2 size={15} />
                                      This attempt has been graded.
                                    </div>
                                  )}

                                  <label>
                                    Earned Points
                                    <div className="tr-grade-input-wrap">
                                      <input
                                        type="number"
                                        min="0"
                                        max={question.points ?? 0}
                                        step="0.5"
                                        value={grade.earnedPoints ?? ""}
                                        onChange={(event) =>
                                          handleGradeChange(
                                            questionId,
                                            "earnedPoints",
                                            event.target.value
                                          )
                                        }
                                        disabled={
                                          attemptDetails.gradingStatus ===
                                            "completed" ||
                                          Boolean(
                                            attemptDetails.resultsReleasedAt
                                          )
                                        }
                                        placeholder="Enter score"
                                      />
                                      <span>
                                        / {question.points ?? 0}
                                      </span>
                                    </div>
                                  </label>

                                  <label>
                                    Feedback for Student
                                    <textarea
                                      rows="3"
                                      value={grade.feedback ?? ""}
                                      onChange={(event) =>
                                        handleGradeChange(
                                          questionId,
                                          "feedback",
                                          event.target.value
                                        )
                                      }
                                      disabled={
                                        attemptDetails.gradingStatus ===
                                          "completed" ||
                                        Boolean(
                                          attemptDetails.resultsReleasedAt
                                        )
                                      }
                                      placeholder="Write feedback..."
                                      maxLength={2000}
                                    />
                                  </label>

                                  {answer?.manualFeedback && (
                                    <div className="tr-existing-feedback">
                                      <strong>Saved feedback:</strong>
                                      <p>{answer.manualFeedback}</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>

                      {questions.some(
                        (question) => question.type === "essay"
                      ) &&
                        attemptDetails.gradingStatus !== "completed" &&
                        !attemptDetails.resultsReleasedAt && (
                          <button
                            type="button"
                            className="tr-save-grades-btn"
                            onClick={handleGradeAttempt}
                            disabled={grading}
                          >
                            {grading ? (
                              <Loader2
                                size={18}
                                className="tr-spinning"
                              />
                            ) : (
                              <CheckCircle2 size={18} />
                            )}
                            {grading ? "Saving Grades..." : "Save Grades"}
                          </button>
                        )}
                    </>
                  ) : null}
                </section>
              </div>

              <div className="tr-release-panel">
                <div className="tr-release-info">
                  <div className="tr-release-icon">
                    <Send size={20} />
                  </div>
                  <div>
                    <h3>Publish Quiz Results</h3>
                    <p>
                      Students can access their results after they are
                      published, unless immediate results are enabled
                      for this quiz.
                    </p>
                  </div>
                </div>

                <div className="tr-release-action">
                  {resultsAlreadyReleased ? (
                    <span className="tr-published-state">
                      <CheckCircle2 size={17} />
                      Results Published
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleReleaseResults}
                      disabled={
                        releasing ||
                        !allResultsGraded ||
                        attemptStats.submitted === 0
                      }
                    >
                      {releasing ? (
                        <Loader2
                          size={17}
                          className="tr-spinning"
                        />
                      ) : (
                        <Send size={17} />
                      )}
                      {releasing ? "Publishing..." : "Publish Results"}
                    </button>
                  )}
                </div>

                {!allResultsGraded && attemptStats.submitted > 0 && (
                  <p className="tr-release-hint">
                    Complete grading all submitted attempts before
                    publishing results.
                  </p>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default TeacherResults;
