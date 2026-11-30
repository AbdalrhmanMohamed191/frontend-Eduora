
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus, Search, RefreshCw, BookOpen, Building2, UserRound,
  Edit3, Trash2, X, ChevronLeft, ChevronRight, CheckCircle2,
  Circle, Filter, ClipboardList, Eye, Clock, Users, CalendarDays,
  Archive, Send, Settings2, FileQuestion, AlertCircle, Check,
  GraduationCap, MessageSquareText, Award
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherQuizzes.css";

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const EMPTY_FORM = {
  title: "",
  description: "",
  subject: "chemistry",
  lesson: "",
  questions: [],
  duration: 30,
  passingScore: 50,
  maxAttempts: 1,
  startAt: "",
  endAt: "",
  shuffleQuestions: false,
  shuffleOptions: false,
  showResultImmediately: true,
  showCorrectAnswers: false,
  targetAudience: "all_students",
  studentsText: ""
};

const PAGE_LIMIT = 10;
const RESULTS_LIMIT = 10;

// ==========================================
// HELPERS
// ==========================================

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
        timeStyle: "short"
      });
};

const toDateTimeLocal = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

// ==========================================
// COMPONENT
// ==========================================

const TeacherQuizzes = () => {
  // Main data
  const [quizzes, setQuizzes] = useState([]);
  const [centers, setCenters] = useState([]);

  // Workspace and filters
  const [workspace, setWorkspace] = useState("personal");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1
  });

  // Loading and errors
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [error, setError] = useState("");

  // Create / edit / view
  const [showForm, setShowForm] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [viewingQuiz, setViewingQuiz] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  // Question bank
  const [bankQuestions, setBankQuestions] = useState([]);
  const [questionSearch, setQuestionSearch] = useState("");
  const [showQuestionPicker, setShowQuestionPicker] = useState(false);

  // Results and grading
  const [showResults, setShowResults] = useState(false);
  const [resultsQuiz, setResultsQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [attemptsLoading, setAttemptsLoading] = useState(false);
  const [attemptsError, setAttemptsError] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [attemptDetails, setAttemptDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [grades, setGrades] = useState({});
  const [grading, setGrading] = useState(false);
  const [releasing, setReleasing] = useState(false);

  const [resultsPagination, setResultsPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1
  });

  // ==========================================
  // CENTERS
  // ==========================================

const fetchCenters = async () => {
  try {
    const response = await api.get("/teacher-dashboard/stats");

    const data = response.data?.data || response.data || {};

    const centersList = Array.isArray(data.centers)
      ? data.centers
      : [];

    // Extract actual center data from relationship objects
    const normalizedCenters = centersList
      .map((item) => item.center || item)
      .filter((center) => center && (center._id || center.id));

    // console.log("NORMALIZED CENTERS:", normalizedCenters);

    setCenters(normalizedCenters);
  } catch (error) {
    console.error("Fetch centers error:", error);
    setCenters([]);
  }
};

  const getCurrentCenterId = () => {
    if (workspace === "personal") return "";

    const selectedCenter = centers.find(
      (center) => getId(center) === workspace
    );

    return getId(selectedCenter);
  };

const getCenterName = () => {
  const selectedCenter = centers.find(
    (center) => getId(center) === workspace
  );

  return selectedCenter?.name || "Center";
};

  // ==========================================
  // QUIZZES
  // ==========================================

  const fetchQuizzes = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = {
        page,
        limit: PAGE_LIMIT,
        status
      };

      if (workspace === "personal") {
        params.scope = "personal";
      } else {
        if (!workspace) {
          setQuizzes([]);
          return;
        }

        params.centerId = workspace;
      }

      if (subject) params.subject = subject;

      const response = await api.get(
        "/teacher-quizzes/my-quizzes",
        { params }
      );

      const data = response.data?.data || {};

      setQuizzes(
        getList(data, ["quizzes", "items"])
      );

      setPagination(
        data.pagination ||
        response.data?.pagination || {
          total: 0,
          totalPages: 1
        }
      );
    } catch (err) {
      console.error("Fetch quizzes:", err);

      setQuizzes([]);

      setError(
        err.response?.data?.message ||
        "Failed to load quizzes."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, status, subject, workspace]);

  useEffect(() => {
    fetchCenters();
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  // ==========================================
  // QUESTION BANK
  // ==========================================

  const fetchBankQuestions = async (selectedSubject = form.subject) => {
    try {
      setQuestionsLoading(true);

      const params = {
        page: 1,
        limit: 100,
        status: "active",
        subject: selectedSubject
      };

      if (workspace === "personal") {
        params.scope = "personal";
      } else {
        if (!workspace) {
          setBankQuestions([]);
          return;
        }

        params.centerId = workspace;
      }

      const response = await api.get(
        "/teacher-questions/my-questions",
        { params }
      );

      const data = response.data?.data || {};

      setBankQuestions(
        getList(data, ["questions", "items"])
      );
    } catch (err) {
      console.error("Fetch question bank:", err);

      setBankQuestions([]);

      setError(
        err.response?.data?.message ||
        "Failed to load your question bank."
      );
    } finally {
      setQuestionsLoading(false);
    }
  };

  // ==========================================
  // FORM HELPERS
  // ==========================================

  const updateForm = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const openCreateForm = () => {
    setEditingQuiz(null);

    setForm({
      ...EMPTY_FORM,
      targetAudience:
        workspace === "personal"
          ? "all_students"
          : "all_center_students"
    });

    setBankQuestions([]);
    setQuestionSearch("");
    setShowQuestionPicker(false);
    setError("");
    setShowForm(true);
  };

  const openEditForm = async (quiz) => {
    setEditingQuiz(quiz);

    const selectedQuestions = (quiz.questions || []).map(
      (item, index) => ({
        question: getId(item.question),
        points: Number(item.points || 1),
        order: Number(item.order ?? index + 1)
      })
    );

    setForm({
      title: quiz.title || "",
      description: quiz.description || "",
      subject: quiz.subject || "chemistry",
      lesson: getId(quiz.lesson),
      questions: selectedQuestions,
      duration: quiz.duration || 30,
      passingScore: quiz.passingScore ?? 50,
      maxAttempts: quiz.maxAttempts || 1,
      startAt: toDateTimeLocal(quiz.startAt),
      endAt: toDateTimeLocal(quiz.endAt),
      shuffleQuestions: Boolean(quiz.shuffleQuestions),
      shuffleOptions: Boolean(quiz.shuffleOptions),
      showResultImmediately: Boolean(quiz.showResultImmediately),
      showCorrectAnswers: Boolean(quiz.showCorrectAnswers),
      targetAudience:
        quiz.targetAudience ||
        (workspace === "personal"
          ? "all_students"
          : "all_center_students"),
      studentsText: (quiz.students || [])
        .map((student) => getId(student))
        .filter(Boolean)
        .join("\n")
    });

    setShowForm(true);
    setError("");

    await fetchBankQuestions(quiz.subject || "chemistry");
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingQuiz(null);
    setForm({ ...EMPTY_FORM });
    setBankQuestions([]);
    setShowQuestionPicker(false);
    setError("");
  };

  const handleSubjectChange = async (value) => {
    setForm((prev) => ({
      ...prev,
      subject: value,
      lesson: "",
      questions: []
    }));

    setBankQuestions([]);
    setQuestionSearch("");

    await fetchBankQuestions(value);
  };

  // ==========================================
  // QUESTION SELECTION
  // ==========================================

  const filteredBankQuestions = useMemo(() => {
    return bankQuestions.filter((question) =>
      (question.questionText || "")
        .toLowerCase()
        .includes(questionSearch.toLowerCase())
    );
  }, [bankQuestions, questionSearch]);

  const selectedQuestionPoints = useMemo(() => {
    return form.questions.reduce(
      (sum, item) => sum + Number(item.points || 0),
      0
    );
  }, [form.questions]);

  const isQuestionSelected = (id) =>
    form.questions.some(
      (item) => item.question === id
    );

  const toggleQuestion = (question) => {
    setForm((prev) => {
      const exists = prev.questions.some(
        (item) => item.question === question._id
      );

      if (exists) {
        return {
          ...prev,
          questions: prev.questions
            .filter((item) => item.question !== question._id)
            .map((item, index) => ({
              ...item,
              order: index + 1
            }))
        };
      }

      return {
        ...prev,
        questions: [
          ...prev.questions,
          {
            question: question._id,
            points: Number(question.points || 1),
            order: prev.questions.length + 1
          }
        ]
      };
    });
  };

  const updateQuestionPoints = (questionId, value) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((item) =>
        item.question === questionId
          ? { ...item, points: value }
          : item
      )
    }));
  };

  const removeSelectedQuestion = (questionId) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions
        .filter((item) => item.question !== questionId)
        .map((item, index) => ({
          ...item,
          order: index + 1
        }))
    }));
  };

  const openQuestionPicker = async () => {
    setShowQuestionPicker(true);

    if (!bankQuestions.length) {
      await fetchBankQuestions(form.subject);
    }
  };

  // ==========================================
  // VALIDATION AND PAYLOAD
  // ==========================================

  const validateForm = () => {
    if (form.title.trim().length < 3) {
      return "Quiz title must be at least 3 characters.";
    }

    if (!form.questions.length) {
      return "Please select at least one question.";
    }

    if (
      form.questions.some(
        (item) =>
          !Number.isFinite(Number(item.points)) ||
          Number(item.points) <= 0
      )
    ) {
      return "Every question must have a valid point value.";
    }

    if (Number(form.duration) < 1) {
      return "Duration must be at least one minute.";
    }

    if (
      Number(form.passingScore) < 0 ||
      Number(form.passingScore) > 100
    ) {
      return "Passing score must be between 0 and 100.";
    }

    if (Number(form.maxAttempts) < 1) {
      return "Maximum attempts must be at least one.";
    }

    if (
      form.startAt &&
      form.endAt &&
      new Date(form.endAt) <= new Date(form.startAt)
    ) {
      return "End date must be after start date.";
    }

    if (form.targetAudience === "selected_students") {
      const ids = form.studentsText
        .split(/[\n,]+/)
        .map((id) => id.trim())
        .filter(Boolean);

      if (!ids.length) {
        return "Enter at least one student ID.";
      }
    }

    return "";
  };

  const buildPayload = () => {
    const students =
      form.targetAudience === "selected_students"
        ? [
            ...new Set(
              form.studentsText
                .split(/[\n,]+/)
                .map((id) => id.trim())
                .filter(Boolean)
            )
          ]
        : [];

    return {
      title: form.title.trim(),
      description: form.description.trim(),
      subject: form.subject,
      lesson: form.lesson || null,

      questions: form.questions.map((item, index) => ({
        question: item.question,
        points: Number(item.points),
        order: index + 1
      })),

      duration: Number(form.duration),
      passingScore: Number(form.passingScore),
      maxAttempts: Number(form.maxAttempts),

      startAt: form.startAt
        ? new Date(form.startAt).toISOString()
        : null,

      endAt: form.endAt
        ? new Date(form.endAt).toISOString()
        : null,

      shuffleQuestions: form.shuffleQuestions,
      shuffleOptions: form.shuffleOptions,
      showResultImmediately: form.showResultImmediately,
      showCorrectAnswers: form.showCorrectAnswers,
      targetAudience: form.targetAudience,
      students
    };
  };

  // ==========================================
  // WORKSPACE VALIDATION
  // ==========================================

  const getCreateEndpoint = () => {
    if (workspace === "personal") {
      return "/teacher-quizzes/personal";
    }

    const centerId = getCurrentCenterId();

    if (!centerId) {
      throw new Error(
        "Please select a valid center before creating a quiz."
      );
    }

    return `/teacher-quizzes/${centerId}`;
  };

  // ==========================================
  // SAVE QUIZ AS DRAFT
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = buildPayload();

      if (editingQuiz) {
        await api.patch(
          `/teacher-quizzes/${editingQuiz._id}`,
          payload
        );
      } else {
        const endpoint = getCreateEndpoint();

        // console.log("Creating quiz endpoint:", endpoint);
        // console.log("Selected workspace:", workspace);

        await api.post(endpoint, payload);
      }

      setShowForm(false);
      setEditingQuiz(null);
      setForm({ ...EMPTY_FORM });
      setBankQuestions([]);
      setShowQuestionPicker(false);

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchQuizzes(true);
      }
    } catch (err) {
      console.error("Save quiz:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to save quiz."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // CREATE AND PUBLISH QUIZ
  // ==========================================

  const handleCreateAndPublish = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");

      const endpoint = getCreateEndpoint();

      // console.log("Creating and publishing quiz:", {
      //   endpoint,
      //   workspace,
      //   centerId: getCurrentCenterId()
      // });

      const response = await api.post(
        endpoint,
        buildPayload()
      );

      const data = response.data?.data || {};
      const createdQuiz = data.quiz || data;

      if (!createdQuiz?._id) {
        throw new Error(
          "Created quiz ID was not returned by the server."
        );
      }

      await api.patch(
        `/teacher-quizzes/${createdQuiz._id}/publish`
      );

      setShowForm(false);
      setEditingQuiz(null);
      setForm({ ...EMPTY_FORM });
      setBankQuestions([]);
      setShowQuestionPicker(false);

      setPage(1);

      await fetchQuizzes(true);
    } catch (err) {
      console.error("Create and publish:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to publish quiz."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // QUIZ ACTIONS
  // ==========================================

  const handlePublish = async (quizId) => {
    if (!window.confirm("Publish this quiz?")) return;

    try {
      await api.patch(
        `/teacher-quizzes/${quizId}/publish`
      );

      await fetchQuizzes(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to publish quiz."
      );
    }
  };

  const handleArchive = async (quizId) => {
    if (!window.confirm("Archive this quiz?")) return;

    try {
      await api.patch(
        `/teacher-quizzes/${quizId}/archive`
      );

      await fetchQuizzes(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to archive quiz."
      );
    }
  };

  const handleDelete = async (quiz) => {
    if (quiz.status !== "draft") {
      window.alert("Only draft quizzes can be deleted.");
      return;
    }

    if (!window.confirm("Delete this draft quiz?")) return;

    try {
      await api.delete(
        `/teacher-quizzes/${quiz._id}`
      );

      if (quizzes.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchQuizzes(true);
      }
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
        "Failed to delete quiz."
      );
    }
  };

  // ==========================================
  // RESULTS: ATTEMPTS
  // ==========================================

  const fetchQuizAttempts = async (quiz, currentPage = 1) => {
    try {
      setAttemptsLoading(true);
      setAttemptsError("");
      setResultsQuiz(quiz);
      setShowResults(true);
      setSelectedAttempt(null);
      setAttemptDetails(null);
      setAttempts([]);

      const response = await api.get(
        `/teacher-quiz-results/${quiz._id}`,
        {
          params: {
            page: currentPage,
            limit: RESULTS_LIMIT
          }
        }
      );

      const data = response.data?.data || {};

      setAttempts(
        getList(data, ["attempts"])
      );

      setResultsPagination(
        data.pagination || {
          total: 0,
          page: currentPage,
          totalPages: 1
        }
      );
    } catch (err) {
      console.error("Fetch attempts:", err);

      setAttemptsError(
        err.response?.data?.message ||
        "Failed to load student attempts."
      );
    } finally {
      setAttemptsLoading(false);
    }
  };

  // ==========================================
  // RESULTS: ATTEMPT DETAILS
  // ==========================================

  const fetchAttemptDetails = async (attempt) => {
    if (!resultsQuiz || !getAttemptId(attempt)) return;

    try {
      setDetailsLoading(true);
      setAttemptsError("");
      setSelectedAttempt(attempt);
      setAttemptDetails(null);
      setGrades({});

      const response = await api.get(
        `/teacher-quiz-results/${resultsQuiz._id}/${getAttemptId(attempt)}`
      );

      const details = response.data?.data?.attempt;

      if (!details) {
        throw new Error(
          "Attempt details were not returned."
        );
      }

      setAttemptDetails(details);

      const initialGrades = {};

      (details.questions || []).forEach((question) => {
        if (question.type !== "essay") return;

        const questionId = getQuestionId(question);

        if (!questionId) return;

        initialGrades[questionId] = {
          earnedPoints: question.earnedPoints ?? 0,
          feedback: question.manualFeedback || ""
        };
      });

      setGrades(initialGrades);
    } catch (err) {
      console.error("Fetch attempt details:", err);

      setAttemptsError(
        err.response?.data?.message ||
        err.message ||
        "Failed to load attempt details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // ==========================================
  // ESSAY GRADING
  // ==========================================

  const updateEssayGrade = (questionId, field, value) => {
    setGrades((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        [field]: value
      }
    }));
  };

  const handleGradeAttempt = async () => {
    if (!attemptDetails || !selectedAttempt) return;

    const essayQuestions = (
      attemptDetails.questions || []
    ).filter((question) => question.type === "essay");

    const gradeItems = essayQuestions.map((question) => {
      const questionId = getQuestionId(question);
      const grade = grades[questionId] || {};

      return {
        questionId,
        earnedPoints: Number(grade.earnedPoints ?? 0),
        feedback: grade.feedback || ""
      };
    });

    const invalid = essayQuestions.find((question) => {
      const questionId = getQuestionId(question);

      const value = Number(
        grades[questionId]?.earnedPoints ?? 0
      );

      return (
        !Number.isFinite(value) ||
        value < 0 ||
        value > Number(question.points || 0)
      );
    });

    if (invalid) {
      setAttemptsError(
        "Essay grades must be between zero and the maximum points."
      );
      return;
    }

    try {
      setGrading(true);
      setAttemptsError("");

      await api.patch(
        `/teacher-quiz-results/${resultsQuiz._id}/${getAttemptId(selectedAttempt)}/grade`,
        { grades: gradeItems }
      );

      const currentAttemptId = getAttemptId(selectedAttempt);

      const response = await api.get(
        `/teacher-quiz-results/${resultsQuiz._id}`,
        {
          params: {
            page: resultsPagination.page,
            limit: RESULTS_LIMIT
          }
        }
      );

      const data = response.data?.data || {};

      const updatedAttempts = getList(
        data,
        ["attempts"]
      );

      setAttempts(updatedAttempts);

      setResultsPagination(
        data.pagination || resultsPagination
      );

      const updatedAttempt =
        updatedAttempts.find(
          (item) => getAttemptId(item) === currentAttemptId
        ) || selectedAttempt;

      await fetchAttemptDetails(updatedAttempt);
    } catch (err) {
      console.error("Grade attempt:", err);

      setAttemptsError(
        err.response?.data?.message ||
        "Failed to save essay grades."
      );
    } finally {
      setGrading(false);
    }
  };

  // ==========================================
  // RELEASE RESULTS
  // ==========================================

  const handleReleaseResults = async () => {
    if (!resultsQuiz) return;

    if (!window.confirm(
      "Release the quiz results to students? This cannot be undone."
    )) {
      return;
    }

    try {
      setReleasing(true);
      setAttemptsError("");

      await api.patch(
        `/teacher-quiz-results/${resultsQuiz._id}/release`
      );

      await fetchQuizAttempts(
        resultsQuiz,
        resultsPagination.page
      );

      window.alert(
        "Quiz results released successfully."
      );
    } catch (err) {
      console.error("Release results:", err);

      setAttemptsError(
        err.response?.data?.message ||
        "Failed to release quiz results."
      );
    } finally {
      setReleasing(false);
    }
  };

  const closeResults = () => {
    if (grading || releasing) return;

    setShowResults(false);
    setResultsQuiz(null);
    setAttempts([]);
    setSelectedAttempt(null);
    setAttemptDetails(null);
    setGrades({});
    setAttemptsError("");
  };

  // ==========================================
  // DISPLAY HELPERS
  // ==========================================

  const getSubjectLabel = (value) =>
    SUBJECTS.find((item) => item.value === value)?.label || value;

  const getAudienceLabel = (audience) => ({
    all_students: "All Platform Students",
    all_center_students: "All Center Students",
    selected_students: "Selected Students"
  }[audience] || audience);

  const filteredQuizzes = quizzes.filter((quiz) =>
    (quiz.title || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPoints = (quiz) =>
    quiz.totalPoints ??
    (quiz.questions || []).reduce(
      (sum, question) =>
        sum + Number(question.points || 0),
      0
    );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="teacher-quizzes-page">

      {/* HEADER */}
      <header className="quizzes-header">
        <div>
          <span className="quizzes-eyebrow">
            TEACHER WORKSPACE
          </span>

          <h1>Quizzes & Exams</h1>

          <p>
            Create, organize and manage your online assessments.
          </p>
        </div>

        <div className="quizzes-header-actions">
          <button
            type="button"
            className="quizzes-refresh-btn"
            onClick={() => fetchQuizzes(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "quizzes-spinning" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className="quizzes-add-btn"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Create Quiz
          </button>
        </div>
      </header>

    
      {/* WORKSPACE */}
<div className="quizzes-workspace">

  <button
    type="button"
    className={`workspace-option ${
      workspace === "personal" ? "active" : ""
    }`}
    onClick={() => {
      setWorkspace("personal");
      setPage(1);
      setSearch("");
      setSubject("");
      setStatus("all");
    }}
  >
    <UserRound size={18} />
    Personal Workspace
  </button>

  <div className="quizzes-center-select">
    <Building2 size={18} />

    <select
      value={workspace === "personal" ? "" : workspace}
      onChange={(e) => {
        const centerId = e.target.value;

        setWorkspace(centerId || "personal");
        setPage(1);
        setSearch("");
        setSubject("");
        setStatus("all");
      }}
      disabled={centers.length === 0}
    >
      <option value="">
        {centers.length === 0
          ? "No Centers Available"
          : "Choose Center"}
      </option>

      {centers.map((center) => {
        const centerId = getId(center);

        if (!centerId) return null;

        return (
          <option key={centerId} value={centerId}>
            {center.name || center.center?.name || "Center"}
          </option>
        );
      })}
    </select>
  </div>

</div>

      {/* SUMMARY */}
      <div className="quizzes-summary">
        <div className="quizzes-summary-icon">
          <ClipboardList size={23} />
        </div>

        <div>
          <span>Total Quizzes</span>
          <strong>{pagination.total || 0}</strong>
        </div>

        <div className="quizzes-summary-workspace">
          {workspace === "personal" ? (
            <>
              <UserRound size={15} />
              Personal Quizzes
            </>
          ) : (
            <>
              <Building2 size={15} />
              {getCenterName()}
            </>
          )}
        </div>
      </div>

      {/* FILTERS */}
      <div className="quizzes-filters">
        <div className="quizzes-search">
          <Search size={18} />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quizzes..."
          />
        </div>

        <div className="quizzes-filter-select">
          <Filter size={16} />

          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Subjects</option>

            {SUBJECTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {error && !showForm && (
        <div className="quizzes-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* QUIZ LIST */}
      <div className="quizzes-list">
        {loading ? (
          <div className="quizzes-state">
            <RefreshCw
              size={27}
              className="quizzes-spinning"
            />
            <p>Loading quizzes...</p>
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="quizzes-empty">
            <div className="quizzes-empty-icon">
              <ClipboardList size={35} />
            </div>

            <h3>No quizzes found</h3>

            <p>
              {search
                ? "Try another search term."
                : "Start creating your first quiz for your students."}
            </p>

            {!search && (
              <button
                type="button"
                className="quizzes-add-btn"
                onClick={openCreateForm}
              >
                <Plus size={17} />
                Create First Quiz
              </button>
            )}
          </div>
        ) : (
          filteredQuizzes.map((quiz) => (
            <article className="quiz-card" key={quiz._id}>
              <div className="quiz-card-top">
                <div className="quiz-card-tags">
                  <span className="quiz-subject-tag">
                    {getSubjectLabel(quiz.subject)}
                  </span>

                  <span className="quiz-questions-tag">
                    <FileQuestion size={14} />
                    {quiz.questions?.length || 0} Questions
                  </span>
                </div>

                <span className={`quiz-status ${quiz.status}`}>
                  {quiz.status}
                </span>
              </div>

              <div className="quiz-card-content">
                <h3>{quiz.title}</h3>
                {quiz.description && <p>{quiz.description}</p>}
              </div>

              <div className="quiz-card-meta">
                <span>
                  <Clock size={15} />
                  {quiz.duration} Minutes
                </span>

                <span>
                  <BookOpen size={15} />
                  {totalPoints(quiz)} Points
                </span>

                <span>
                  <Users size={15} />
                  {getAudienceLabel(quiz.targetAudience)}
                </span>

                <span>
                  <CalendarDays size={15} />
                  {quiz.createdAt
                    ? new Date(quiz.createdAt).toLocaleDateString("en-GB")
                    : "—"}
                </span>
              </div>

              {(quiz.startAt || quiz.endAt) && (
                <div className="quiz-schedule">
                  {quiz.startAt && (
                    <span>
                      Starts: {formatDate(quiz.startAt)}
                    </span>
                  )}

                  {quiz.endAt && (
                    <span>
                      Ends: {formatDate(quiz.endAt)}
                    </span>
                  )}
                </div>
              )}

              <div className="quiz-card-footer">
                <div className="quiz-card-passing">
                  Passing score:{" "}
                  <strong>{quiz.passingScore}%</strong>
                </div>

                <div className="quiz-card-actions">
                  <button
                    type="button"
                    title="View quiz"
                    onClick={() => setViewingQuiz(quiz)}
                  >
                    <Eye size={17} />
                  </button>

                  {quiz.status !== "draft" && (
                    <button
                      type="button"
                      title="Student results"
                      className="results"
                      onClick={() => fetchQuizAttempts(quiz)}
                    >
                      <GraduationCap size={17} />
                    </button>
                  )}

                  {quiz.status === "draft" && (
                    <>
                      <button
                        type="button"
                        title="Edit quiz"
                        onClick={() => openEditForm(quiz)}
                      >
                        <Edit3 size={17} />
                      </button>

                      <button
                        type="button"
                        title="Publish"
                        className="publish"
                        onClick={() => handlePublish(quiz._id)}
                      >
                        <Send size={16} />
                      </button>

                      <button
                        type="button"
                        title="Delete"
                        className="delete"
                        onClick={() => handleDelete(quiz)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}

                  {quiz.status === "published" && (
                    <button
                      type="button"
                      title="Archive"
                      onClick={() => handleArchive(quiz._id)}
                    >
                      <Archive size={17} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* MAIN PAGINATION */}
      {!loading && pagination.totalPages > 1 && (
        <div className="quizzes-pagination">
          <span>
            Page {page} of {pagination.totalPages}
          </span>

          <div>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div
          className="quizzes-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="quizzes-modal">
            <div className="quizzes-modal-header">
              <div>
                <span>QUIZ MANAGEMENT</span>

                <h2>
                  {editingQuiz ? "Edit Quiz" : "Create New Quiz"}
                </h2>

                <p>
                  Configure your quiz and choose its questions.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form className="quizzes-form" onSubmit={handleSubmit}>
              {error && (
                <div className="quizzes-error">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              {/* BASIC INFORMATION */}
              <section className="quizzes-form-section">
                <div className="quizzes-section-title">
                  <BookOpen size={19} />

                  <div>
                    <h3>Basic Information</h3>
                    <p>Set your quiz title and subject.</p>
                  </div>
                </div>

                <div className="quizzes-form-group">
                  <label>Quiz Title</label>

                  <input
                    value={form.title}
                    onChange={(e) =>
                      updateForm("title", e.target.value)
                    }
                    placeholder="e.g. Chapter 1 Assessment"
                    required
                  />
                </div>

                <div className="quizzes-form-group">
                  <label>Description</label>

                  <textarea
                    rows="3"
                    value={form.description}
                    onChange={(e) =>
                      updateForm("description", e.target.value)
                    }
                    placeholder="Write a short description..."
                  />
                </div>

                <div className="quizzes-form-grid">
                  <div className="quizzes-form-group">
                    <label>Subject</label>

                    <select
                      value={form.subject}
                      onChange={(e) =>
                        handleSubjectChange(e.target.value)
                      }
                    >
                      {SUBJECTS.map((item) => (
                        <option
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* QUESTIONS */}
              <section className="quizzes-form-section">
                <div className="quizzes-section-title">
                  <FileQuestion size={19} />

                  <div>
                    <h3>Quiz Questions</h3>
                    <p>
                      Select questions from your question bank.
                    </p>
                  </div>
                </div>

                <div className="quizzes-selected-summary">
                  <div>
                    <strong>{form.questions.length}</strong>
                    <span>Selected Questions</span>
                  </div>

                  <div>
                    <strong>{selectedQuestionPoints}</strong>
                    <span>Total Points</span>
                  </div>

                  <button
                    type="button"
                    onClick={openQuestionPicker}
                    disabled={questionsLoading}
                  >
                    <Plus size={16} />
                    Add Questions
                  </button>
                </div>

                {!form.questions.length ? (
                  <div className="quizzes-no-questions">
                    <FileQuestion size={28} />
                    <strong>No questions selected</strong>
                    <span>
                      Add questions from your question bank.
                    </span>
                  </div>
                ) : (
                  <div className="quizzes-selected-questions">
                    {form.questions.map((item, index) => {
                      const question = bankQuestions.find(
                        (q) => q._id === item.question
                      );

                      return (
                        <div
                          className="quizzes-selected-question"
                          key={item.question}
                        >
                          <div className="selected-question-number">
                            {index + 1}
                          </div>

                          <div className="selected-question-content">
                            <strong>
                              {question?.questionText ||
                                `Question ${index + 1}`}
                            </strong>

                            <span>
                              {question?.type?.replace("_", " ") ||
                                "Question"}
                            </span>
                          </div>

                          <div className="selected-question-points">
                            <label>Points</label>

                            <input
                              type="number"
                              min="0.5"
                              step="0.5"
                              value={item.points}
                              onChange={(e) =>
                                updateQuestionPoints(
                                  item.question,
                                  e.target.value
                                )
                              }
                            />
                          </div>

                          <button
                            type="button"
                            className="selected-question-remove"
                            onClick={() =>
                              removeSelectedQuestion(item.question)
                            }
                          >
                            <X size={17} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* QUESTION PICKER */}
                {showQuestionPicker && (
                  <div className="quizzes-question-picker">
                    <div className="question-picker-header">
                      <div>
                        <h4>Question Bank</h4>
                        <p>
                          Choose the questions you want to include.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setShowQuestionPicker(false)
                        }
                      >
                        <X size={19} />
                      </button>
                    </div>

                    <div className="question-picker-search">
                      <Search size={17} />

                      <input
                        value={questionSearch}
                        onChange={(e) =>
                          setQuestionSearch(e.target.value)
                        }
                        placeholder="Search questions..."
                      />
                    </div>

                    {questionsLoading ? (
                      <div className="question-picker-state">
                        <RefreshCw
                          size={23}
                          className="quizzes-spinning"
                        />
                        Loading questions...
                      </div>
                    ) : !filteredBankQuestions.length ? (
                      <div className="question-picker-state">
                        <FileQuestion size={25} />
                        No active questions found.
                      </div>
                    ) : (
                      <div className="question-picker-list">
                        {filteredBankQuestions.map((question) => {
                          const selected = isQuestionSelected(
                            question._id
                          );

                          return (
                            <button
                              type="button"
                              key={question._id}
                              className={`question-picker-item ${
                                selected ? "selected" : ""
                              }`}
                              onClick={() =>
                                toggleQuestion(question)
                              }
                            >
                              <span className="picker-checkbox">
                                {selected ? (
                                  <CheckCircle2 size={19} />
                                ) : (
                                  <Circle size={19} />
                                )}
                              </span>

                              <span className="picker-question-text">
                                <strong>
                                  {question.questionText}
                                </strong>

                                <small>
                                  {question.type?.replace("_", " ")}
                                  {" · "}
                                  {question.points || 1} points
                                </small>
                              </span>

                              {selected && <Check size={17} />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="question-picker-footer">
                      <span>
                        {form.questions.length} selected
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setShowQuestionPicker(false)
                        }
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </section>

              {/* QUIZ SETTINGS */}
              <section className="quizzes-form-section">
                <div className="quizzes-section-title">
                  <Settings2 size={19} />

                  <div>
                    <h3>Quiz Settings</h3>
                    <p>
                      Control time, attempts and grading.
                    </p>
                  </div>
                </div>

                <div className="quizzes-form-grid">
                  <div className="quizzes-form-group">
                    <label>Duration (Minutes)</label>

                    <input
                      type="number"
                      min="1"
                      value={form.duration}
                      onChange={(e) =>
                        updateForm("duration", e.target.value)
                      }
                    />
                  </div>

                  <div className="quizzes-form-group">
                    <label>Passing Score (%)</label>

                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={form.passingScore}
                      onChange={(e) =>
                        updateForm("passingScore", e.target.value)
                      }
                    />
                  </div>

                  <div className="quizzes-form-group">
                    <label>Maximum Attempts</label>

                    <input
                      type="number"
                      min="1"
                      value={form.maxAttempts}
                      onChange={(e) =>
                        updateForm("maxAttempts", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="quizzes-form-grid">
                  <div className="quizzes-form-group">
                    <label>Start Date & Time</label>

                    <input
                      type="datetime-local"
                      value={form.startAt}
                      onChange={(e) =>
                        updateForm("startAt", e.target.value)
                      }
                    />
                  </div>

                  <div className="quizzes-form-group">
                    <label>End Date & Time</label>

                    <input
                      type="datetime-local"
                      value={form.endAt}
                      onChange={(e) =>
                        updateForm("endAt", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="quizzes-settings-list">
                  {[
                    [
                      "shuffleQuestions",
                      "Shuffle Questions",
                      "Display questions in a random order."
                    ],
                    [
                      "shuffleOptions",
                      "Shuffle Answer Options",
                      "Randomize answer options for each student."
                    ],
                    [
                      "showResultImmediately",
                      "Show Results Immediately",
                      "Allow students to see results after submission."
                    ],
                    [
                      "showCorrectAnswers",
                      "Show Correct Answers",
                      "Display correct answers when results are available."
                    ]
                  ].map(([field, title, description]) => (
                    <label
                      className="quiz-setting-option"
                      key={field}
                    >
                      <input
                        type="checkbox"
                        checked={form[field]}
                        onChange={(e) =>
                          updateForm(field, e.target.checked)
                        }
                      />

                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </section>

              {/* TARGET AUDIENCE */}
              <section className="quizzes-form-section">
                <div className="quizzes-section-title">
                  <Users size={19} />

                  <div>
                    <h3>Target Audience</h3>
                    <p>
                      Choose which students can take this quiz.
                    </p>
                  </div>
                </div>

                <div className="quizzes-audience-options">
                  {workspace === "personal" ? (
                    <label
                      className={`quizzes-audience-option ${
                        form.targetAudience === "all_students"
                          ? "selected"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="targetAudience"
                        value="all_students"
                        checked={
                          form.targetAudience === "all_students"
                        }
                        onChange={(e) =>
                          updateForm(
                            "targetAudience",
                            e.target.value
                          )
                        }
                      />

                      <div>
                        <strong>All Platform Students</strong>
                        <span>
                          Make this quiz available to active platform students.
                        </span>
                      </div>
                    </label>
                  ) : (
                    <label
                      className={`quizzes-audience-option ${
                        form.targetAudience === "all_center_students"
                          ? "selected"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="targetAudience"
                        value="all_center_students"
                        checked={
                          form.targetAudience === "all_center_students"
                        }
                        onChange={(e) =>
                          updateForm(
                            "targetAudience",
                            e.target.value
                          )
                        }
                      />

                      <div>
                        <strong>All Center Students</strong>
                        <span>
                          Make this quiz available to enrolled students in this center.
                        </span>
                      </div>
                    </label>
                  )}

                  <label
                    className={`quizzes-audience-option ${
                      form.targetAudience === "selected_students"
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="targetAudience"
                      value="selected_students"
                      checked={
                        form.targetAudience === "selected_students"
                      }
                      onChange={(e) =>
                        updateForm(
                          "targetAudience",
                          e.target.value
                        )
                      }
                    />

                    <div>
                      <strong>Selected Students</strong>
                      <span>
                        Make this quiz available only to specific students.
                      </span>
                    </div>
                  </label>
                </div>

                {form.targetAudience === "selected_students" && (
                  <div className="quizzes-form-group quizzes-student-ids">
                    <label>Student IDs</label>

                    <textarea
                      rows="4"
                      value={form.studentsText}
                      onChange={(e) =>
                        updateForm("studentsText", e.target.value)
                      }
                      placeholder="Paste student IDs, one per line or separated by commas..."
                    />

                    <small>
                      The server will validate the students' eligibility.
                    </small>
                  </div>
                )}
              </section>

              {/* FORM ACTIONS */}
              <div className="quizzes-modal-actions">
                <button
                  type="button"
                  className="quizzes-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="quizzes-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save as Draft"}
                </button>

                {!editingQuiz && (
                  <button
                    type="button"
                    className="quizzes-publish-btn"
                    disabled={saving}
                    onClick={handleCreateAndPublish}
                  >
                    <Send size={16} />

                    {saving
                      ? "Publishing..."
                      : "Create & Publish"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW QUIZ MODAL */}
      {viewingQuiz && (
        <div
          className="quizzes-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setViewingQuiz(null);
            }
          }}
        >
          <div className="quizzes-modal quizzes-view-modal">
            <div className="quizzes-modal-header">
              <div>
                <span>QUIZ DETAILS</span>
                <h2>{viewingQuiz.title}</h2>
                <p>{viewingQuiz.description}</p>
              </div>

              <button
                type="button"
                onClick={() => setViewingQuiz(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="quizzes-view-content">
              <div className="quiz-card-tags">
                <span className="quiz-subject-tag">
                  {getSubjectLabel(viewingQuiz.subject)}
                </span>

                <span className={`quiz-status ${viewingQuiz.status}`}>
                  {viewingQuiz.status}
                </span>
              </div>

              <div className="quizzes-view-stats">
                <div>
                  <Clock size={19} />
                  <strong>{viewingQuiz.duration} min</strong>
                  <span>Duration</span>
                </div>

                <div>
                  <FileQuestion size={19} />
                  <strong>
                    {viewingQuiz.questions?.length || 0}
                  </strong>
                  <span>Questions</span>
                </div>

                <div>
                  <BookOpen size={19} />
                  <strong>{totalPoints(viewingQuiz)}</strong>
                  <span>Total Points</span>
                </div>

                <div>
                  <CheckCircle2 size={19} />
                  <strong>{viewingQuiz.passingScore}%</strong>
                  <span>Passing Score</span>
                </div>
              </div>

              <div className="quizzes-view-section">
                <h3>Audience</h3>
                <p>
                  {getAudienceLabel(viewingQuiz.targetAudience)}
                </p>
              </div>

              <div className="quizzes-view-section">
                <h3>Questions</h3>

                {(viewingQuiz.questions || []).map(
                  (item, index) => {
                    const question =
                      typeof item.question === "object"
                        ? item.question
                        : null;

                    return (
                      <div
                        className="quizzes-view-question"
                        key={item._id || index}
                      >
                        <span>{index + 1}</span>

                        <div>
                          <strong>
                            {question?.questionText ||
                              `Question ${index + 1}`}
                          </strong>

                          <small>
                            {item.points || 0} Points
                          </small>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              <div className="quizzes-view-section">
                <h3>Schedule</h3>
                <p>Start: {formatDate(viewingQuiz.startAt)}</p>
                <p>End: {formatDate(viewingQuiz.endAt)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESULTS AND MANUAL GRADING MODAL */}
      {showResults && (
        <div
          className="quizzes-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeResults();
            }
          }}
        >
          <div className="quizzes-modal quizzes-results-modal">
            <div className="quizzes-modal-header">
              <div>
                <span>QUIZ RESULTS</span>
                <h2>{resultsQuiz?.title}</h2>
                <p>
                  Review student attempts and grade essay answers.
                </p>
              </div>

              <button
                type="button"
                onClick={closeResults}
                disabled={grading || releasing}
              >
                <X size={21} />
              </button>
            </div>

            {attemptsError && (
              <div className="quizzes-error">
                <AlertCircle size={17} />
                {attemptsError}
              </div>
            )}

            <div className="quizzes-results-layout">

              {/* ATTEMPTS */}
              <aside className="quizzes-attempts-panel">
                <div className="quizzes-results-panel-heading">
                  <div>
                    <h3>Student Attempts</h3>
                    <span>
                      {resultsPagination.total || 0} attempts
                    </span>
                  </div>

                  <button
                    type="button"
                    title="Refresh attempts"
                    disabled={attemptsLoading}
                    onClick={() =>
                      fetchQuizAttempts(
                        resultsQuiz,
                        resultsPagination.page
                      )
                    }
                  >
                    <RefreshCw
                      size={16}
                      className={
                        attemptsLoading
                          ? "quizzes-spinning"
                          : ""
                      }
                    />
                  </button>
                </div>

                {attemptsLoading ? (
                  <div className="quizzes-state">
                    <RefreshCw
                      size={24}
                      className="quizzes-spinning"
                    />
                    <p>Loading attempts...</p>
                  </div>
                ) : !attempts.length ? (
                  <div className="quizzes-results-empty">
                    <Users size={28} />
                    <strong>No attempts yet</strong>
                    <span>
                      Student attempts will appear here.
                    </span>
                  </div>
                ) : (
                  <div className="quizzes-attempts-list">
                    {attempts.map((attempt) => {
                      const attemptId = getAttemptId(attempt);
                      const studentName =
                        attempt.student?.fullName || "Student";

                      const selected =
                        getAttemptId(selectedAttempt) === attemptId;

                      return (
                        <button
                          type="button"
                          key={attemptId}
                          className={`quizzes-attempt-item ${
                            selected ? "active" : ""
                          }`}
                          onClick={() =>
                            fetchAttemptDetails(attempt)
                          }
                        >
                          <div className="quizzes-attempt-avatar">
                            {studentName.charAt(0).toUpperCase()}
                          </div>

                          <div className="quizzes-attempt-info">
                            <strong>{studentName}</strong>

                            <span>
                              Attempt #{attempt.attemptNumber || 1}
                            </span>

                            <small>
                              {attempt.gradingStatus === "completed"
                                ? "Grading completed"
                                : attempt.gradingStatus === "pending_review"
                                  ? "Waiting for grading"
                                  : "Pending"}
                            </small>
                          </div>

                          <span
                            className={`quizzes-attempt-status ${
                              attempt.gradingStatus || attempt.status
                            }`}
                          >
                            {attempt.gradingStatus === "completed"
                              ? "Graded"
                              : attempt.gradingStatus === "pending_review"
                                ? "Review"
                                : attempt.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {resultsPagination.totalPages > 1 && (
                  <div className="quizzes-results-pagination">
                    <button
                      type="button"
                      disabled={
                        resultsPagination.page <= 1 ||
                        attemptsLoading
                      }
                      onClick={() =>
                        fetchQuizAttempts(
                          resultsQuiz,
                          resultsPagination.page - 1
                        )
                      }
                    >
                      <ChevronLeft size={17} />
                    </button>

                    <span>
                      {resultsPagination.page} / {resultsPagination.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={
                        resultsPagination.page >=
                          resultsPagination.totalPages ||
                        attemptsLoading
                      }
                      onClick={() =>
                        fetchQuizAttempts(
                          resultsQuiz,
                          resultsPagination.page + 1
                        )
                      }
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                )}
              </aside>

              {/* ATTEMPT DETAILS */}
              <section className="quizzes-attempt-details">
                {!selectedAttempt ? (
                  <div className="quizzes-results-placeholder">
                    <GraduationCap size={38} />
                    <h3>Select a student attempt</h3>
                    <p>
                      Choose an attempt to review answers and grade essay questions.
                    </p>
                  </div>
                ) : detailsLoading ? (
                  <div className="quizzes-state">
                    <RefreshCw
                      size={25}
                      className="quizzes-spinning"
                    />
                    <p>Loading student answers...</p>
                  </div>
                ) : attemptDetails ? (
                  <>
                    <div className="quizzes-attempt-details-header">
                      <div>
                        <span>STUDENT SUBMISSION</span>

                        <h3>
                          {attemptDetails.student?.fullName || "Student"}
                        </h3>

                        <p>
                          {attemptDetails.student?.email || ""}
                        </p>
                      </div>

                      <span
                        className={`quizzes-attempt-status ${
                          attemptDetails.gradingStatus
                        }`}
                      >
                        {attemptDetails.gradingStatus === "completed"
                          ? "Graded"
                          : "Pending Review"}
                      </span>
                    </div>

                    <div className="quizzes-attempt-summary">
                      <div>
                        <span>Total Points</span>
                        <strong>
                          {attemptDetails.totalPoints ?? 0}
                        </strong>
                      </div>

                      <div>
                        <span>Earned Points</span>
                        <strong>
                          {attemptDetails.earnedPoints ?? 0}
                        </strong>
                      </div>

                      <div>
                        <span>Percentage</span>
                        <strong>
                          {attemptDetails.percentage ?? 0}%
                        </strong>
                      </div>

                      <div>
                        <span>Result</span>
                        <strong>
                          {attemptDetails.passed === null
                            ? "Pending"
                            : attemptDetails.passed
                              ? "Passed"
                              : "Failed"}
                        </strong>
                      </div>
                    </div>

                    <div className="quizzes-answer-list">
                      {(attemptDetails.questions || []).map(
                        (question, index) => {
                          const questionId = getQuestionId(question);
                          const isEssay = question.type === "essay";

                          const grade = grades[questionId] || {
                            earnedPoints: question.earnedPoints ?? 0,
                            feedback: question.manualFeedback || ""
                          };

                          const answer = question.studentAnswer;

                          return (
                            <article
                              className="quizzes-answer-card"
                              key={questionId || index}
                            >
                              <div className="quizzes-answer-heading">
                                <span>Question {index + 1}</span>

                                <span className="quizzes-answer-type">
                                  {question.type?.replace("_", " ")}
                                </span>

                                <strong>
                                  {question.points} pts
                                </strong>
                              </div>

                              <h4>{question.questionText}</h4>

                              {question.questionImage && (
                                <img
                                  className="quizzes-answer-image"
                                  src={question.questionImage}
                                  alt="Question"
                                />
                              )}

                              {Array.isArray(question.options) &&
                                question.options.length > 0 && (
                                  <div className="quizzes-snapshot-options">
                                    {question.options.map(
                                      (option, optionIndex) => {
                                        const optionText =
                                          typeof option === "object"
                                            ? option.text ||
                                              option.label ||
                                              JSON.stringify(option)
                                            : option;

                                        return (
                                          <div key={optionIndex}>
                                            {optionText}
                                          </div>
                                        );
                                      }
                                    )}
                                  </div>
                                )}

                              <div className="quizzes-student-answer">
                                <span>Student Answer</span>

                                <p>
                                  {answer === null ||
                                  answer === undefined ||
                                  answer === ""
                                    ? "No answer provided"
                                    : typeof answer === "object"
                                      ? JSON.stringify(answer)
                                      : String(answer)}
                                </p>
                              </div>

                              {isEssay ? (
                                <div className="quizzes-manual-grade">
                                  <div className="quizzes-form-group">
                                    <label>
                                      <Award size={15} />
                                      Awarded Points
                                    </label>

                                    <input
                                      type="number"
                                      min="0"
                                      max={question.points}
                                      step="0.5"
                                      value={grade.earnedPoints}
                                      disabled={
                                        attemptDetails.gradingStatus === "completed"
                                      }
                                      onChange={(e) =>
                                        updateEssayGrade(
                                          questionId,
                                          "earnedPoints",
                                          e.target.value
                                        )
                                      }
                                    />

                                    <small>
                                      Maximum: {question.points} points
                                    </small>
                                  </div>

                                  <div className="quizzes-form-group">
                                    <label>
                                      <MessageSquareText size={15} />
                                      Feedback
                                    </label>

                                    <textarea
                                      rows="3"
                                      maxLength="2000"
                                      placeholder="Write feedback for the student..."
                                      value={grade.feedback}
                                      disabled={
                                        attemptDetails.gradingStatus === "completed"
                                      }
                                      onChange={(e) =>
                                        updateEssayGrade(
                                          questionId,
                                          "feedback",
                                          e.target.value
                                        )
                                      }
                                    />
                                  </div>
                                </div>
                              ) : (
                                <div
                                  className={`quizzes-auto-grade ${
                                    question.isCorrect === true
                                      ? "correct"
                                      : question.isCorrect === false
                                        ? "incorrect"
                                        : ""
                                  }`}
                                >
                                  <span>
                                    {question.isCorrect === true
                                      ? "Correct answer"
                                      : question.isCorrect === false
                                        ? "Incorrect answer"
                                        : "Not graded"}
                                  </span>

                                  <strong>
                                    {question.earnedPoints ?? 0} / {question.points} points
                                  </strong>
                                </div>
                              )}

                              {question.manualFeedback && (
                                <div className="quizzes-existing-feedback">
                                  <strong>Teacher Feedback</strong>
                                  <p>{question.manualFeedback}</p>
                                </div>
                              )}
                            </article>
                          );
                        }
                      )}
                    </div>

                    <div className="quizzes-grading-actions">
                      <button
                        type="button"
                        className="quizzes-save-btn"
                        onClick={handleGradeAttempt}
                        disabled={
                          grading ||
                          attemptDetails.gradingStatus === "completed" ||
                          !(attemptDetails.questions || []).some(
                            (q) => q.type === "essay"
                          )
                        }
                      >
                        {grading
                          ? "Saving Grades..."
                          : "Save Essay Grades"}
                      </button>
                    </div>
                  </>
                ) : null}
              </section>
            </div>

            {/* RELEASE RESULTS */}
            <div className="quizzes-release-footer">
              <div>
                <strong>Release Results</strong>

                <span>
                  All submitted attempts must be fully graded before release.
                </span>
              </div>

              <button
                type="button"
                className="quizzes-publish-btn"
                onClick={handleReleaseResults}
                disabled={
                  releasing ||
                  attemptsLoading ||
                  attempts.length === 0
                }
              >
                <Send size={16} />

                {releasing
                  ? "Releasing..."
                  : "Release Results"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherQuizzes;
