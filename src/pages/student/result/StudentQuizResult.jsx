
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Award,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  XCircle,
  Clock3,
  Loader2,
  Target,
  Trophy,
  AlertCircle,
  RefreshCw,
  FileText,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../../../services/api";
import "./StudentQuizResult.css";

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? {};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getPercentage = (value) => {
  const percentage = Number(value);

  if (!Number.isFinite(percentage)) return 0;

  return Math.min(100, Math.max(0, percentage));
};

function StudentQuizResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchResult = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get(
        `/student-quizzes/attempts/${attemptId}/result`
      );

      const data = getResponseData(response);

      setResult(data.result ?? null);
    } catch (err) {
      console.error("Fetch quiz result error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load your quiz result. Please try again."
      );

      setResult(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [attemptId]);

  useEffect(() => {
    fetchResult();
  }, [fetchResult]);

  const handleBack = () => {
    navigate("/student/results");
  };

  if (loading) {
    return (
      <div className="sqr-page">
        <div className="sqr-loading">
          <Loader2 size={35} className="sqr-spin" />
          <p>Loading your quiz result...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="sqr-page">
        <div className="sqr-error-card">
          <div className="sqr-error-icon">
            <AlertCircle size={30} />
          </div>

          <h2>
            {error.includes("waiting for teacher grading")
              ? "Your Quiz Is Under Review"
              : error.includes("not been released")
              ? "Result Not Published Yet"
              : error.includes("must submit")
              ? "Quiz Not Submitted"
              : "Unable to Load Result"}
          </h2>

          <p>
            {error ||
              "We couldn't find the requested quiz result."}
          </p>

          <div className="sqr-error-actions">
            <button
              type="button"
              className="sqr-primary-btn"
              onClick={() => fetchResult(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "sqr-spin" : ""}
              />
              Try Again
            </button>

            <button
              type="button"
              className="sqr-secondary-btn"
              onClick={handleBack}
            >
              <ArrowLeft size={16} />
              Back to Results
            </button>
          </div>
        </div>
      </div>
    );
  }

  const percentage = getPercentage(result.percentage);
  const passed = result.passed === true;
  const questions = Array.isArray(result.questions)
    ? result.questions
    : [];

  const hasQuestions = questions.length > 0;

  return (
    <div className="sqr-page">
      {/* Header */}
      <div className="sqr-header">
        <div>
          <button
            type="button"
            className="sqr-back-btn"
            onClick={handleBack}
          >
            <ArrowLeft size={17} />
            Back to Results
          </button>

          <div className="sqr-eyebrow">
            <Award size={16} />
            QUIZ PERFORMANCE
          </div>

          <h1>Quiz Result</h1>

          <p>
            Review your performance and track your learning progress.
          </p>
        </div>

        <button
          type="button"
          className="sqr-refresh-btn"
          onClick={() => fetchResult(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "sqr-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Main Score */}
      <section className="sqr-score-card">
        <div className="sqr-score-content">
          <div className="sqr-trophy-icon">
            <Trophy size={29} />
          </div>

          <span className="sqr-score-label">
            YOUR FINAL SCORE
          </span>

          <div className="sqr-percentage">
            {Math.round(percentage)}%
          </div>

          <div
            className={`sqr-result-status ${
              passed ? "passed" : "failed"
            }`}
          >
            {passed ? (
              <CheckCircle2 size={17} />
            ) : (
              <XCircle size={17} />
            )}

            {passed ? "Congratulations! You Passed" : "Not Passed"}
          </div>

          <p className="sqr-score-description">
            {passed
              ? "Great work! Keep learning and improving your skills."
              : "Don't give up. Review your mistakes and keep practicing."}
          </p>
        </div>

        <div className="sqr-progress-wrapper">
          <div className="sqr-progress-info">
            <span>Performance</span>
            <strong>{Math.round(percentage)}%</strong>
          </div>

          <div className="sqr-progress-track">
            <div
              className={`sqr-progress-fill ${
                passed ? "passed" : "failed"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="sqr-progress-footer">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <div className="sqr-stats-grid">
        <div className="sqr-stat-card">
          <div className="sqr-stat-icon purple">
            <Target size={21} />
          </div>

          <div>
            <span>Earned Points</span>
            <strong>
              {result.earnedPoints ?? 0}
              <small> / {result.totalPoints ?? 0}</small>
            </strong>
          </div>
        </div>

        <div className="sqr-stat-card">
          <div className="sqr-stat-icon green">
            <Award size={21} />
          </div>

          <div>
            <span>Final Percentage</span>
            <strong>{Math.round(percentage)}%</strong>
          </div>
        </div>

        <div className="sqr-stat-card">
          <div className="sqr-stat-icon blue">
            <FileText size={21} />
          </div>

          <div>
            <span>Questions</span>
            <strong>
              {hasQuestions ? questions.length : "—"}
            </strong>
          </div>
        </div>

        <div className="sqr-stat-card">
          <div className="sqr-stat-icon orange">
            <Clock3 size={21} />
          </div>

          <div>
            <span>Submitted At</span>
            <strong className="sqr-date-value">
              {formatDate(result.submittedAt)}
            </strong>
          </div>
        </div>
      </div>

      {/* Attempt Information */}
      <section className="sqr-info-card">
        <div className="sqr-section-heading">
          <div className="sqr-section-icon">
            <BookOpen size={19} />
          </div>

          <div>
            <h2>Attempt Information</h2>
            <p>Details about your quiz attempt.</p>
          </div>
        </div>

        <div className="sqr-info-grid">
          <div>
            <span>Attempt Status</span>
            <strong>
              {result.status === "submitted"
                ? "Submitted"
                : result.status || "Completed"}
            </strong>
          </div>

          <div>
            <span>Grading Status</span>
            <strong>Completed</strong>
          </div>

          <div>
            <span>Started At</span>
            <strong>{formatDate(result.startedAt)}</strong>
          </div>

          <div>
            <span>Submitted At</span>
            <strong>{formatDate(result.submittedAt)}</strong>
          </div>

          <div>
            <span>Auto Submitted</span>
            <strong>
              {result.autoSubmitted ? "Yes" : "No"}
            </strong>
          </div>
        </div>
      </section>

      {/* Questions Review */}
      <section className="sqr-questions-section">
        <div className="sqr-section-heading">
          <div className="sqr-section-icon">
            <FileText size={19} />
          </div>

          <div>
            <h2>Questions Review</h2>
            <p>
              Review your answers and understand your mistakes.
            </p>
          </div>
        </div>

        {hasQuestions ? (
          <div className="sqr-questions-list">
            {questions.map((question, index) => {
              const correct = question.isCorrect === true;

              return (
                <article
                  className="sqr-question-card"
                  key={question.questionId || index}
                >
                  <div className="sqr-question-header">
                    <div className="sqr-question-number">
                      Question {index + 1}
                    </div>

                    <div
                      className={`sqr-question-status ${
                        correct ? "correct" : "incorrect"
                      }`}
                    >
                      {correct ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        <XCircle size={15} />
                      )}

                      {correct ? "Correct" : "Incorrect"}
                    </div>
                  </div>

                  <h3>{question.questionText}</h3>

                  {question.questionImage && (
                    <img
                      src={question.questionImage}
                      alt={`Question ${index + 1}`}
                      className="sqr-question-image"
                    />
                  )}

                  {Array.isArray(question.options) &&
                    question.options.length > 0 && (
                      <div className="sqr-options">
                        {question.options.map((option, optionIndex) => {
                          const optionText =
                            typeof option === "object"
                              ? option.text ?? option.label ?? ""
                              : option;

                          return (
                            <div
                              className="sqr-option"
                              key={option._id || optionIndex}
                            >
                              {String(optionText)}
                            </div>
                          );
                        })}
                      </div>
                    )}

                  <div className="sqr-answer-grid">
                    <div className="sqr-answer-box student">
                      <span>Your Answer</span>
                      <strong>
                        {question.studentAnswer == null ||
                        question.studentAnswer === ""
                          ? "No answer"
                          : typeof question.studentAnswer === "object"
                          ? JSON.stringify(question.studentAnswer)
                          : String(question.studentAnswer)}
                      </strong>
                    </div>

                    <div className="sqr-answer-box correct-answer">
                      <span>Correct Answer</span>
                      <strong>
                        {question.correctAnswer == null
                          ? "Not available"
                          : typeof question.correctAnswer === "object"
                          ? JSON.stringify(question.correctAnswer)
                          : String(question.correctAnswer)}
                      </strong>
                    </div>
                  </div>

                  {question.explanation && (
                    <div className="sqr-explanation">
                      <strong>Explanation</strong>
                      <p>{question.explanation}</p>
                    </div>
                  )}

                  <div className="sqr-question-points">
                    <span>Points Earned</span>
                    <strong>
                      {question.earnedPoints ?? 0} /{" "}
                      {question.points ?? 0}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="sqr-no-questions">
            <div>
              <EyeOff size={25} />
            </div>

            <h3>Answer Review Unavailable</h3>

            <p>
              Your teacher has not enabled the display of correct
              answers for this quiz. You can still review your final
              score and performance above.
            </p>
          </div>
        )}
      </section>

      {/* Footer */}
      <div className="sqr-footer">
        <div className="sqr-footer-icon">
          <Trophy size={21} />
        </div>

        <div>
          <h3>Keep Learning, Keep Growing!</h3>
          <p>
            Every attempt helps you get better. Keep practicing!
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentQuizResult;
