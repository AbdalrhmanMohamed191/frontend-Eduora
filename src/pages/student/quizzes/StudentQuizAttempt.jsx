
import React, {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Clock,
  AlertCircle,
  CheckCircle2,
  Circle,
  Flag,
  Send,
  X,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Cloud,
  CloudOff
} from "lucide-react";

import api from "../../../services/api";
import "./StudentQuizAttempt.css";

// ============================================
// HELPERS
// ============================================

const formatTime = (seconds) => {
  const safeSeconds = Math.max(0, seconds);
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
};

const getQuestionType = (type) => {
  const types = {
    mcq: "Multiple Choice",
    true_false: "True / False",
    short_answer: "Short Answer",
    essay: "Essay"
  };

  return types[type] || "Question";
};

const isAnswered = (answer) => {
  return (
    answer !== undefined &&
    answer !== null &&
    String(answer).trim() !== ""
  );
};

// ============================================
// COMPONENT
// ============================================

const StudentQuizAttempt = ({
  quiz,
  attempt,
  onClose,
  onSubmitted
}) => {
  const navigate = useNavigate();

  const attemptId = attempt?.attemptId;

  const questions = useMemo(
    () =>
      [...(attempt?.questions || [])].sort(
        (a, b) => (a.order || 0) - (b.order || 0)
      ),
    [attempt]
  );

  // ==========================================
  // RESTORE SAVED ANSWERS
  // ==========================================

  const [answers, setAnswers] = useState(() => {
    const initialAnswers = {};

    (attempt?.answers || []).forEach((item) => {
      initialAnswers[String(item.questionId)] = item.answer;
    });

    return initialAnswers;
  });

  const answersRef = useRef(answers);

  // ==========================================
  // STATES
  // ==========================================

  const [currentIndex, setCurrentIndex] = useState(0);

  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    if (!attempt?.expiresAt) return 0;

    return Math.max(
      0,
      Math.floor(
        (new Date(attempt.expiresAt).getTime() - Date.now()) / 1000
      )
    );
  });

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const [saveStatus, setSaveStatus] = useState(() => {
    const initialStatus = {};

    (attempt?.answers || []).forEach((item) => {
      initialStatus[String(item.questionId)] = "saved";
    });

    return initialStatus;
  });

  // ==========================================
  // REFS FOR AUTOSAVE
  // ==========================================

  const submitLock = useRef(false);

  const saveTimersRef = useRef(new Map());

  const saveChainsRef = useRef(new Map());

  const dirtyQuestionsRef = useRef(new Set());

  const answerVersionsRef = useRef(new Map());

  // ==========================================
  // CURRENT QUESTION
  // ==========================================

  const currentQuestion = questions[currentIndex];

  const currentQuestionId = currentQuestion
    ? String(currentQuestion.questionId)
    : null;

  // ==========================================
  // ANSWER COUNTS
  // ==========================================

  const answeredCount = questions.filter((question) => {
    const answer = answers[String(question.questionId)];
    return isAnswered(answer);
  }).length;

  const unansweredCount = questions.length - answeredCount;

  // ==========================================
  // AUTOSAVE STATUS
  // ==========================================

  const currentSaveStatus = currentQuestionId
    ? saveStatus[currentQuestionId]
    : null;

  const getSaveStatusText = () => {
    if (currentSaveStatus === "saving") {
      return "Saving answer...";
    }

    if (currentSaveStatus === "saved") {
      return "All changes saved";
    }

    if (currentSaveStatus === "failed") {
      return "Save failed. Will retry on submit.";
    }

    if (
      currentQuestionId &&
      dirtyQuestionsRef.current.has(currentQuestionId)
    ) {
      return "Unsaved changes";
    }

    return "Auto-save enabled";
  };

  // ==========================================
  // SAVE ONE ANSWER
  // ==========================================

  const saveQuestion = (questionId) => {
    const id = String(questionId);

    if (!attemptId || submitted) {
      return Promise.resolve(false);
    }

    const answer = answersRef.current[id];

    const version = answerVersionsRef.current.get(id) || 0;

    const previousRequest =
      saveChainsRef.current.get(id) || Promise.resolve();

    setSaveStatus((previous) => ({
      ...previous,
      [id]: "saving"
    }));

    const currentRequest = previousRequest
      .catch(() => false)
      .then(async () => {
        try {
          const response = await api.patch(
            `/student-quizzes/attempts/${attemptId}/answers`,
            {
              questionId: id,
              answer:
                answer === undefined || answer === null
                  ? null
                  : answer
            }
          );

          const latestVersion =
            answerVersionsRef.current.get(id) || 0;

          if (latestVersion === version) {
            dirtyQuestionsRef.current.delete(id);

            setSaveStatus((previous) => ({
              ...previous,
              [id]: "saved"
            }));
          }

          return response.data;
        } catch (err) {
          const latestVersion =
            answerVersionsRef.current.get(id) || 0;

          if (latestVersion === version) {
            setSaveStatus((previous) => ({
              ...previous,
              [id]: "failed"
            }));
          }

          const statusCode = err.response?.status;

          if (statusCode === 410) {
            setRemainingSeconds(0);

            setError(
              "Quiz time has expired. Your attempt is being submitted."
            );
          } else {
            setError(
              err.response?.data?.message ||
                "Unable to save your answer. It will be retried when you submit."
            );
          }

          return false;
        }
      });

    saveChainsRef.current.set(id, currentRequest);

    return currentRequest;
  };

  // ==========================================
  // SCHEDULE AUTOSAVE
  // ==========================================

  const scheduleSave = (questionId) => {
    const id = String(questionId);

    const existingTimer = saveTimersRef.current.get(id);

    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const timer = setTimeout(() => {
      saveTimersRef.current.delete(id);
      saveQuestion(id);
    }, 500);

    saveTimersRef.current.set(id, timer);
  };

  // ==========================================
  // FLUSH ALL PENDING SAVES
  // ==========================================

  const flushPendingSaves = async () => {
    const dirtyQuestionIds = [
      ...dirtyQuestionsRef.current
    ];

    dirtyQuestionIds.forEach((id) => {
      const timer = saveTimersRef.current.get(id);

      if (timer) {
        clearTimeout(timer);
        saveTimersRef.current.delete(id);
      }
    });

    await Promise.all(
      dirtyQuestionIds.map((id) => saveQuestion(id))
    );
  };

  // ==========================================
  // UPDATE ANSWER
  // ==========================================

  const updateAnswer = (questionId, answer) => {
    if (submitting || submitted || closing) return;

    const id = String(questionId);

    const updatedAnswers = {
      ...answersRef.current,
      [id]: answer
    };

    answersRef.current = updatedAnswers;

    setAnswers(updatedAnswers);

    const nextVersion =
      (answerVersionsRef.current.get(id) || 0) + 1;

    answerVersionsRef.current.set(id, nextVersion);

    dirtyQuestionsRef.current.add(id);

    setSaveStatus((previous) => ({
      ...previous,
      [id]: "saving"
    }));

    setError("");

    scheduleSave(id);
  };

  // ==========================================
  // NAVIGATION BETWEEN QUESTIONS
  // ==========================================

  const goToQuestion = (index) => {
    if (
      index < 0 ||
      index >= questions.length ||
      submitting ||
      closing
    ) {
      return;
    }

    setCurrentIndex(index);
  };

  // ==========================================
  // CLOSE ATTEMPT SAFELY
  // ==========================================

  const handleClose = async () => {
    if (submitting || closing || submitted) return;

    setClosing(true);
    setError("");

    try {
      await flushPendingSaves();

      const pendingRequests = [
        ...saveChainsRef.current.values()
      ];

      await Promise.all(pendingRequests);

      if (dirtyQuestionsRef.current.size > 0) {
        throw new Error("Some answers could not be saved.");
      }

      if (onClose) {
        onClose();
      }
    } catch (err) {
      setError(
        "Some answers could not be saved. Please try again before leaving."
      );
    } finally {
      setClosing(false);
    }
  };

  // ==========================================
  // SUBMIT QUIZ
  // ==========================================

  const handleSubmit = async () => {
    if (submitLock.current || submitted) return;

    if (!attemptId) {
      setError("Attempt ID is missing. Please reload the quiz.");
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setShowSubmitModal(false);
    setError("");

    try {
      // Save latest answers first.
      await flushPendingSaves();

      // Wait for remaining requests.
      const pendingRequests = [
        ...saveChainsRef.current.values()
      ];

      await Promise.all(pendingRequests);

      // Prepare latest answers.
      const formattedAnswers = questions
        .filter((question) => {
          const answer =
            answersRef.current[String(question.questionId)];

          return isAnswered(answer);
        })
        .map((question) => ({
          questionId: question.questionId,
          answer:
            answersRef.current[String(question.questionId)]
        }));

      // Submit to backend.
      const response = await api.post(
        `/student-quizzes/attempts/${attemptId}/submit`,
        {
          answers: formattedAnswers
        }
      );

      setSubmitted(true);

      // Clear autosave timers.
      saveTimersRef.current.forEach((timer) => {
        clearTimeout(timer);
      });

      saveTimersRef.current.clear();
      dirtyQuestionsRef.current.clear();

      // Navigate using the real attempt ID.
      navigate(
        `/student/quizzes/${attemptId}/result`,
        { replace: true }
      );

      // Notify parent.
      if (onSubmitted) {
        onSubmitted(response.data?.data || response.data);
      }

    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while submitting your quiz.";

      setError(message);

      submitLock.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // TIMER
  // ==========================================

  useEffect(() => {
    if (
      submitted ||
      submitting ||
      !attempt?.expiresAt
    ) {
      return;
    }

    const updateTimer = () => {
      const seconds = Math.max(
        0,
        Math.floor(
          (new Date(attempt.expiresAt).getTime() - Date.now()) / 1000
        )
      );

      setRemainingSeconds(seconds);
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [
    attempt?.expiresAt,
    submitted,
    submitting
  ]);

  // ==========================================
  // AUTO SUBMIT WHEN TIME EXPIRES
  // ==========================================

  useEffect(() => {
    if (
      remainingSeconds === 0 &&
      attempt?.expiresAt &&
      !submitted &&
      !submitting &&
      !submitLock.current
    ) {
      handleSubmit();
    }
  }, [
    remainingSeconds,
    attempt?.expiresAt,
    submitted,
    submitting
  ]);

  // ==========================================
  // CLEANUP TIMERS
  // ==========================================

  useEffect(() => {
    return () => {
      saveTimersRef.current.forEach((timer) => {
        clearTimeout(timer);
      });

      saveTimersRef.current.clear();
    };
  }, []);

  // ==========================================
  // INVALID ATTEMPT
  // ==========================================

  if (!attempt || !questions.length) {
    return (
      <div className="student-attempt-overlay">
        <div className="student-attempt-error">
          <AlertCircle size={35} />

          <h3>Unable to load quiz</h3>

          <p>
            No questions were found for this attempt.
          </p>

          <button onClick={onClose}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // UI HELPERS
  // ==========================================

  const isLastQuestion =
    currentIndex === questions.length - 1;

  const isFirstQuestion =
    currentIndex === 0;

  const isTimeCritical =
    remainingSeconds <= 60;

  return (
    <div className="student-attempt-overlay">
      <div className="student-attempt-container">

        {/* HEADER */}
        <header className="student-attempt-header">

          <div className="student-attempt-brand">
            <div className="student-attempt-brand-icon">
              <BookOpen size={21} />
            </div>

            <div>
              <span>EDUORA ASSESSMENT</span>
              <h2>{quiz?.title || "Quiz Attempt"}</h2>
            </div>
          </div>

          <div
            className={`student-attempt-timer ${
              isTimeCritical ? "critical" : ""
            }`}
          >
            <Clock size={18} />

            <div>
              <small>Time Remaining</small>
              <strong>{formatTime(remainingSeconds)}</strong>
            </div>
          </div>

          <button
            className="student-attempt-close"
            onClick={handleClose}
            disabled={submitting || closing}
            title="Close"
          >
            {closing ? (
              <Loader2
                size={20}
                className="student-attempt-spin"
              />
            ) : (
              <X size={20} />
            )}
          </button>
        </header>

        {/* PROGRESS */}
        <div className="student-attempt-progress-section">

          <div className="student-attempt-progress-info">
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>

            <span>
              {answeredCount} answered
            </span>
          </div>

          <div className="student-attempt-progress-track">
            <div
              className="student-attempt-progress-fill"
              style={{
                width: `${
                  ((currentIndex + 1) / questions.length) * 100
                }%`
              }}
            />
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="student-attempt-content">

          {/* QUESTION NAVIGATION */}
          <aside className="student-attempt-sidebar">

            <h3>Questions</h3>

            <p>
              Select a question to navigate
            </p>

            <div className="student-attempt-question-nav">
              {questions.map((question, index) => {
                const questionId = String(question.questionId);

                const answered = isAnswered(
                  answers[questionId]
                );

                return (
                  <button
                    key={questionId}
                    className={[
                      "student-attempt-question-number",
                      currentIndex === index ? "active" : "",
                      answered ? "answered" : ""
                    ].join(" ")}
                    onClick={() => goToQuestion(index)}
                    disabled={submitting || closing}
                  >
                    {index + 1}

                    {answered && (
                      <CheckCircle2 size={12} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="student-attempt-legend">

              <span>
                <i className="current" />
                Current
              </span>

              <span>
                <i className="done" />
                Answered
              </span>

              <span>
                <i className="not-done" />
                Unanswered
              </span>

            </div>

            <div className="student-attempt-sidebar-summary">

              <div>
                <span>Answered</span>
                <strong>{answeredCount}</strong>
              </div>

              <div>
                <span>Remaining</span>
                <strong>{unansweredCount}</strong>
              </div>

            </div>
          </aside>

          {/* QUESTION AREA */}
          <main className="student-attempt-question-area">

            <div className="student-attempt-question-top">

              <span className="student-attempt-question-type">
                {getQuestionType(currentQuestion.type)}
              </span>

              <span className="student-attempt-question-points">
                {currentQuestion.points} Points
              </span>

            </div>

            {/* QUESTION BODY */}
            <div className="student-attempt-question-body">

              <span className="student-attempt-question-label">
                QUESTION {currentIndex + 1}
              </span>

              <h2>{currentQuestion.questionText}</h2>

              {currentQuestion.questionImage && (
                <img
                  src={currentQuestion.questionImage}
                  alt="Question"
                  className="student-attempt-question-image"
                />
              )}

            </div>

            {/* MCQ */}
            {currentQuestion.type === "mcq" && (
              <div className="student-attempt-options">

                {currentQuestion.options?.map((option, index) => {
                  const selected =
                    answers[currentQuestionId] === index;

                  return (
                    <button
                      key={index}
                      className={`student-attempt-option ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        updateAnswer(currentQuestionId, index)
                      }
                      disabled={submitting || closing}
                    >
                      <span className="student-attempt-option-letter">
                        {String.fromCharCode(65 + index)}
                      </span>

                      <span className="student-attempt-option-text">
                        {option.text}
                      </span>

                      <span className="student-attempt-option-radio">
                        {selected ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <Circle size={20} />
                        )}
                      </span>
                    </button>
                  );
                })}

              </div>
            )}

            {/* TRUE / FALSE */}
            {currentQuestion.type === "true_false" && (
              <div className="student-attempt-options">

                {[
                  { value: "true", label: "True" },
                  { value: "false", label: "False" }
                ].map((option) => {
                  const selected =
                    answers[currentQuestionId] === option.value;

                  return (
                    <button
                      key={option.value}
                      className={`student-attempt-option ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() =>
                        updateAnswer(
                          currentQuestionId,
                          option.value
                        )
                      }
                      disabled={submitting || closing}
                    >
                      <span className="student-attempt-option-text">
                        {option.label}
                      </span>

                      <span className="student-attempt-option-radio">
                        {selected ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <Circle size={20} />
                        )}
                      </span>
                    </button>
                  );
                })}

              </div>
            )}

            {/* SHORT ANSWER */}
            {currentQuestion.type === "short_answer" && (
              <div className="student-attempt-text-answer">

                <label>Your Answer</label>

                <input
                  type="text"
                  placeholder="Write your answer here..."
                  value={answers[currentQuestionId] ?? ""}
                  onChange={(e) =>
                    updateAnswer(
                      currentQuestionId,
                      e.target.value
                    )
                  }
                  disabled={submitting || closing}
                  maxLength={1000}
                />

              </div>
            )}

            {/* ESSAY */}
            {currentQuestion.type === "essay" && (
              <div className="student-attempt-text-answer">

                <label>Your Answer</label>

                <textarea
                  rows={7}
                  placeholder="Write your answer here..."
                  value={answers[currentQuestionId] ?? ""}
                  onChange={(e) =>
                    updateAnswer(
                      currentQuestionId,
                      e.target.value
                    )
                  }
                  disabled={submitting || closing}
                  maxLength={5000}
                />

              </div>
            )}

            {/* AUTOSAVE STATUS */}
            <div
              className={`student-attempt-save-status ${
                currentSaveStatus || ""
              }`}
            >
              {currentSaveStatus === "saving" ? (
                <Loader2
                  size={15}
                  className="student-attempt-spin"
                />
              ) : currentSaveStatus === "failed" ? (
                <CloudOff size={15} />
              ) : (
                <Cloud size={15} />
              )}

              <span>{getSaveStatusText()}</span>
            </div>

            {/* ERROR */}
            {error && (
              <div className="student-attempt-error-message">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {/* FOOTER */}
            <div className="student-attempt-footer">

              <button
                className="student-attempt-nav-btn secondary"
                onClick={() => goToQuestion(currentIndex - 1)}
                disabled={
                  isFirstQuestion ||
                  submitting ||
                  closing
                }
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <div className="student-attempt-footer-center">
                <span>
                  {answeredCount} / {questions.length} answered
                </span>
              </div>

              {!isLastQuestion ? (
                <button
                  className="student-attempt-nav-btn primary"
                  onClick={() => goToQuestion(currentIndex + 1)}
                  disabled={submitting || closing}
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              ) : (
                <button
                  className="student-attempt-nav-btn submit"
                  onClick={() => setShowSubmitModal(true)}
                  disabled={submitting || closing}
                >
                  <Send size={16} />
                  Submit Quiz
                </button>
              )}

            </div>
          </main>
        </div>

        {/* SUBMIT CONFIRMATION */}
        {showSubmitModal && (
          <div className="student-attempt-modal-overlay">

            <div className="student-attempt-modal">

              <div className="student-attempt-modal-icon">
                <Flag size={25} />
              </div>

              <h3>Submit Your Quiz?</h3>

              <p>
                Are you sure you want to submit your answers?
                You cannot change them after submission.
              </p>

              {unansweredCount > 0 && (
                <div className="student-attempt-warning">
                  <AlertCircle size={17} />

                  You still have {unansweredCount} unanswered questions.
                </div>
              )}

              <div className="student-attempt-modal-actions">

                <button
                  className="student-attempt-modal-cancel"
                  onClick={() => setShowSubmitModal(false)}
                  disabled={submitting}
                >
                  Continue Quiz
                </button>

                <button
                  className="student-attempt-modal-submit"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2
                        size={16}
                        className="student-attempt-spin"
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Confirm Submit
                    </>
                  )}
                </button>

              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default StudentQuizAttempt;
