
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  BookOpen,
  Building2,
  UserRound,
  Edit3,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Filter,
  HelpCircle,
  ClipboardList,
  Eye,
  Upload,
  FileSpreadsheet,
  FileText,
  AlertCircle,
  Check,
  Download,
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherQuestions.css";

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" },
];

const QUESTION_TYPES = [
  { value: "mcq", label: "Multiple Choice" },
  { value: "true_false", label: "True / False" },
  { value: "short_answer", label: "Short Answer" },
  { value: "essay", label: "Essay" },
];

const EMPTY_FORM = {
  subject: "chemistry",
  questionText: "",
  type: "mcq",
  options: [
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
  ],
  correctAnswer: "",
  explanation: "",
  difficulty: "medium",
  points: 1,
  status: "draft",
};

const TeacherQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [centers, setCenters] = useState([]);

  const [workspace, setWorkspace] = useState("personal");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [viewingQuestion, setViewingQuestion] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // ==============================
  // IMPORT STATES
  // ==============================

  const fileInputRef = useRef(null);

  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importSubject, setImportSubject] = useState("chemistry");
  const [importPreview, setImportPreview] = useState([]);
  const [importSummary, setImportSummary] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const [previewReady, setPreviewReady] = useState(false);

  // ==============================
  // FETCH CENTERS
  // ==============================

  const fetchCenters = async () => {
    try {
      const response = await api.get("/teacher-dashboard/stats");

      const centersData = response.data?.data?.centers || [];
      setCenters(centersData);
    } catch (err) {
      console.error("Fetch centers error:", err);
    }
  };

  // ==============================
  // FETCH QUESTIONS
  // ==============================

  const fetchQuestions = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = {
          page,
          limit: 10,
          status,
        };

        if (workspace === "personal") {
          params.scope = "personal";
        } else {
          params.centerId = workspace;
        }

        if (subject) params.subject = subject;
        if (type) params.type = type;
        if (difficulty) params.difficulty = difficulty;

        const response = await api.get(
          "/teacher-questions/my-questions",
          { params }
        );

        const result = response.data?.data;

        setQuestions(
          Array.isArray(result)
            ? result
            : result?.questions || result?.items || []
        );

        setPagination(
          response.data?.pagination || {
            total: 0,
            totalPages: 1,
          }
        );
      } catch (err) {
        console.error("Fetch questions error:", err);

        setQuestions([]);
        setError(
          err.response?.data?.message ||
            "Failed to load questions. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [workspace, page, status, subject, type, difficulty]
  );

  useEffect(() => {
    fetchCenters();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // ==============================
  // FORM HELPERS
  // ==============================

  const updateForm = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingQuestion(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setShowForm(true);
  };

  const openEditForm = (question) => {
    setEditingQuestion(question);

    setForm({
      subject: question.subject || "chemistry",
      questionText: question.questionText || "",
      type: question.type || "mcq",
      options:
        question.options?.length > 0
          ? question.options.map((option) => ({
              text: option.text || "",
              isCorrect: Boolean(option.isCorrect),
            }))
          : [
              { text: "", isCorrect: true },
              { text: "", isCorrect: false },
            ],
      correctAnswer: question.correctAnswer || "",
      explanation: question.explanation || "",
      difficulty: question.difficulty || "medium",
      points: question.points || 1,
      status: question.status || "draft",
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingQuestion(null);
    setForm({ ...EMPTY_FORM });
  };

  // ==============================
  // OPTIONS MANAGEMENT
  // ==============================

  const addOption = () => {
    setForm((prev) => ({
      ...prev,
      options: [
        ...prev.options,
        { text: "", isCorrect: false },
      ],
    }));
  };

  const removeOption = (index) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
    }));
  };

  const updateOption = (index, value) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((option, i) =>
        i === index ? { ...option, text: value } : option
      ),
    }));
  };

  const setCorrectOption = (index) => {
    setForm((prev) => ({
      ...prev,
      options: prev.options.map((option, i) => ({
        ...option,
        isCorrect: i === index,
      })),
    }));
  };

  // ==============================
  // VALIDATION
  // ==============================

  const validateForm = () => {
    if (!form.questionText.trim()) {
      return "Please enter the question text.";
    }

    if (
      Number(form.points) < 0.5 ||
      !Number.isFinite(Number(form.points))
    ) {
      return "Points must be at least 0.5.";
    }

    if (form.type === "mcq") {
      if (form.options.length < 2) {
        return "Multiple choice questions need at least two options.";
      }

      if (form.options.some((option) => !option.text.trim())) {
        return "Please fill in all answer options.";
      }

      if (
        form.options.filter((option) => option.isCorrect).length !== 1
      ) {
        return "Please select exactly one correct answer.";
      }
    }

    if (
      form.type === "short_answer" &&
      !form.correctAnswer.trim()
    ) {
      return "Please enter the correct answer.";
    }

    if (
      form.type === "true_false" &&
      !["true", "false"].includes(form.correctAnswer)
    ) {
      return "Please select the correct answer.";
    }

    return "";
  };

  // ==============================
  // SAVE QUESTION
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        subject: form.subject,
        questionText: form.questionText.trim(),
        type: form.type,
        explanation: form.explanation.trim(),
        difficulty: form.difficulty,
        points: Number(form.points),
        status: form.status,
      };

      if (form.type === "mcq") {
        payload.options = form.options.map((option) => ({
          text: option.text.trim(),
          isCorrect: option.isCorrect,
        }));
        payload.correctAnswer = "";
      } else if (
        form.type === "true_false" ||
        form.type === "short_answer"
      ) {
        payload.options = [];
        payload.correctAnswer = form.correctAnswer.trim();
      } else {
        payload.options = [];
        payload.correctAnswer = null;
      }

      if (editingQuestion) {
        await api.patch(
          `/teacher-questions/${editingQuestion._id}`,
          payload
        );
      } else {
        const endpoint =
          workspace === "personal"
            ? "/teacher-questions/personal"
            : `/teacher-questions/${workspace}`;

        await api.post(endpoint, payload);
      }

      setShowForm(false);
      setEditingQuestion(null);
      setForm({ ...EMPTY_FORM });

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchQuestions();
      }
    } catch (err) {
      console.error("Save question error:", err);

      setError(
        err.response?.data?.message ||
          "Something went wrong while saving the question."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // DELETE QUESTION
  // ==============================

  const handleDelete = async (questionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/teacher-questions/${questionId}`);

      if (questions.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchQuestions(true);
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to delete question."
      );
    }
  };

  // ==============================
  // IMPORT HELPERS
  // ==============================

  const openImportModal = () => {
    setImportFile(null);
    setImportSubject(subject || "chemistry");
    setImportPreview([]);
    setImportSummary(null);
    setImportError("");
    setImportSuccess("");
    setPreviewReady(false);
    setShowImportModal(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeImportModal = () => {
    if (previewLoading || importing) return;

    setShowImportModal(false);
    setImportFile(null);
    setImportPreview([]);
    setImportSummary(null);
    setImportError("");
    setImportSuccess("");
    setPreviewReady(false);
  };

  const handleImportFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowedExtensions = [
      ".xlsx",
      ".xls",
      ".csv",
      ".docx",
      ".pdf",
    ];

    const extension = selectedFile.name
      .substring(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setImportError(
        "Unsupported file format. Please upload Excel, CSV, Word or PDF."
      );
      setImportFile(null);
      setPreviewReady(false);
      setImportPreview([]);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setImportError("File size must not exceed 10 MB.");
      setImportFile(null);
      setPreviewReady(false);
      setImportPreview([]);
      return;
    }

    setImportFile(selectedFile);
    setImportError("");
    setImportSuccess("");
    setImportPreview([]);
    setImportSummary(null);
    setPreviewReady(false);
  };

  // ==============================
  // PREVIEW IMPORT
  // ==============================

  const handlePreviewImport = async () => {
    if (!importFile) {
      setImportError("Please choose a file first.");
      return;
    }

    try {
      setPreviewLoading(true);
      setImportError("");
      setImportSuccess("");
      setImportPreview([]);
      setImportSummary(null);
      setPreviewReady(false);

      const formData = new FormData();

      formData.append("file", importFile);
      formData.append("subject", importSubject);

      if (workspace !== "personal") {
        formData.append("centerId", workspace);
      }

      const response = await api.post(
        "/teacher-questions/import/preview",
        formData
      );

      const result = response.data?.data || {};

      const previewQuestions = Array.isArray(result.questions)
        ? result.questions
        : [];

      if (previewQuestions.length === 0) {
        setImportError(
          "No questions were found in this file. Please check the file format and its contents."
        );
        return;
      }

      setImportPreview(
        previewQuestions.map((question, index) => ({
          ...question,
          _importId: `${question.index ?? index}-${index}`,
          _selected: question.valid !== false,
        }))
      );

      setImportSummary(
        result.summary || {
          total: previewQuestions.length,
          valid: previewQuestions.filter(
            (question) => question.valid !== false
          ).length,
          invalid: previewQuestions.filter(
            (question) => question.valid === false
          ).length,
        }
      );

      setPreviewReady(true);
    } catch (err) {
      console.error("Preview import error:", err);

      setImportError(
        err.response?.data?.message ||
          "Failed to read this file. Please check the file and try again."
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  // ==============================
  // SELECT / REMOVE PREVIEW QUESTIONS
  // ==============================

  const toggleImportQuestion = (questionId) => {
    setImportPreview((prev) =>
      prev.map((question) =>
        question._importId === questionId
          ? {
              ...question,
              _selected: !question._selected,
            }
          : question
      )
    );
  };

  const selectAllValidQuestions = () => {
    setImportPreview((prev) =>
      prev.map((question) => ({
        ...question,
        _selected: question.valid !== false,
      }))
    );
  };

  const deselectAllQuestions = () => {
    setImportPreview((prev) =>
      prev.map((question) => ({
        ...question,
        _selected: false,
      }))
    );
  };

  // ==============================
  // CONFIRM IMPORT
  // ==============================

  const handleConfirmImport = async () => {
    const selectedQuestions = importPreview.filter(
      (question) =>
        question._selected && question.valid !== false
    );

    if (selectedQuestions.length === 0) {
      setImportError("Please select at least one valid question.");
      return;
    }

    try {
      setImporting(true);
      setImportError("");
      setImportSuccess("");

      const payload = {
        subject: importSubject,
        questions: selectedQuestions.map((question) => {
          const {
            importId,
            selected,
            index,
            errors,
            valid,
            ...cleanQuestion
          } = question;

          return cleanQuestion;
        }),
      };

      if (workspace !== "personal") {
        payload.centerId = workspace;
      }

      const response = await api.post(
        "/teacher-questions/import/confirm",
        payload
      );

      const result = response.data?.data || {};

      const importedCount =
        result.importedCount ??
        result.imported ??
        selectedQuestions.length;

      setImportSuccess(
        `Successfully imported ${importedCount} question(s).`
      );

      setImportPreview([]);
      setImportSummary(null);
      setPreviewReady(false);
      setImportFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchQuestions(true);
      }
    } catch (err) {
      console.error("Confirm import error:", err);

      setImportError(
        err.response?.data?.message ||
          "Failed to import questions. Please try again."
      );
    } finally {
      setImporting(false);
    }
  };

  const selectedImportCount = importPreview.filter(
    (question) =>
      question._selected && question.valid !== false
  ).length;

  const validImportCount = importPreview.filter(
    (question) => question.valid !== false
  ).length;

  const invalidImportCount = importPreview.filter(
    (question) => question.valid === false
  ).length;

  // ==============================
  // FILTERS
  // ==============================

  const filteredQuestions = questions.filter((question) => {
    return question.questionText
      ?.toLowerCase()
      .includes(search.toLowerCase());
  });

  const handleWorkspaceChange = (value) => {
    setWorkspace(value);
    setPage(1);
    setSearch("");
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  // ==============================
  // DISPLAY HELPERS
  // ==============================

  const getSubjectLabel = (value) =>
    SUBJECTS.find((item) => item.value === value)?.label || value;

  const getTypeLabel = (value) =>
    QUESTION_TYPES.find((item) => item.value === value)?.label || value;

  const getCenterName = () =>
    centers.find((center) => center._id === workspace)?.name || "Center";

  const getCorrectAnswerLabel = (question) => {
    if (question.type === "mcq") {
      return (
        question.options?.find((option) => option.isCorrect)?.text ||
        "Not specified"
      );
    }

    if (question.type === "true_false") {
      return question.correctAnswer === "true" ? "True" : "False";
    }

    return question.correctAnswer || "Not specified";
  };

  const getImportQuestionErrors = (question) => {
    if (Array.isArray(question.errors)) {
      return question.errors;
    }

    if (typeof question.errors === "string") {
      return [question.errors];
    }

    return [];
  };

  const getFileIcon = () => {
    if (!importFile) return <Upload size={22} />;

    const extension = importFile.name
      .substring(importFile.name.lastIndexOf("."))
      .toLowerCase();

    if ([".xlsx", ".xls", ".csv"].includes(extension)) {
      return <FileSpreadsheet size={22} />;
    }

    return <FileText size={22} />;
  };

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="teacher-questions-page">
      {/* HEADER */}
      <div className="questions-header">
        <div>
          <span className="questions-eyebrow">TEACHER WORKSPACE</span>
          <h1>Questions Bank</h1>
          <p>
            Create, organize and manage your educational questions.
          </p>
        </div>

        <div className="questions-header-actions">
          <button
            type="button"
            className="questions-refresh-btn"
            onClick={() => fetchQuestions(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "questions-spinning" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            className="questions-import-btn"
            onClick={openImportModal}
          >
            <Upload size={17} />
            Import Questions
          </button>

          <button
            type="button"
            className="questions-add-btn"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Add Question
          </button>
        </div>
      </div>

      {/* WORKSPACE SELECTOR */}
      <div className="questions-workspace">
        <button
          type="button"
          className={`workspace-option ${
            workspace === "personal" ? "active" : ""
          }`}
          onClick={() => handleWorkspaceChange("personal")}
        >
          <UserRound size={18} />
          <span>Personal Workspace</span>
        </button>

        {centers.map((center) => (
          <button
            type="button"
            key={center._id}
            className={`workspace-option ${
              workspace === center._id ? "active" : ""
            }`}
            onClick={() => handleWorkspaceChange(center._id)}
          >
            <Building2 size={18} />
            <span>{center.name}</span>
          </button>
        ))}
      </div>

      {/* SUMMARY */}
      <div className="questions-summary">
        <div className="questions-summary-icon">
          <ClipboardList size={23} />
        </div>

        <div>
          <span>Total Questions</span>
          <strong>{pagination.total || 0}</strong>
        </div>

        <div className="questions-summary-workspace">
          {workspace === "personal" ? (
            <>
              <UserRound size={15} />
              Personal Questions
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
      <div className="questions-filters">
        <div className="questions-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="questions-filter-select">
          <Filter size={16} />
          <select
            value={subject}
            onChange={(e) =>
              handleFilterChange(setSubject, e.target.value)
            }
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
          value={type}
          onChange={(e) =>
            handleFilterChange(setType, e.target.value)
          }
        >
          <option value="">All Types</option>
          {QUESTION_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          value={difficulty}
          onChange={(e) =>
            handleFilterChange(setDifficulty, e.target.value)
          }
        >
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <select
          value={status}
          onChange={(e) =>
            handleFilterChange(setStatus, e.target.value)
          }
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* ERROR */}
      {error && !showForm && (
        <div className="questions-error">
          {error}
        </div>
      )}

      {/* QUESTIONS LIST */}
      <div className="questions-list">
        {loading ? (
          <div className="questions-state">
            <RefreshCw size={28} className="questions-spinning" />
            <p>Loading questions...</p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="questions-empty">
            <div className="questions-empty-icon">
              <HelpCircle size={34} />
            </div>
            <h3>No questions found</h3>
            <p>
              {search
                ? "Try another search term."
                : "Start building your question bank by adding your first question."}
            </p>
            {!search && (
              <button
                type="button"
                className="questions-add-btn"
                onClick={openCreateForm}
              >
                <Plus size={17} />
                Create First Question
              </button>
            )}
          </div>
        ) : (
          filteredQuestions.map((question) => (
            <div className="question-card" key={question._id}>
              <div className="question-card-top">
                <div className="question-card-tags">
                  <span className="question-subject-tag">
                    {getSubjectLabel(question.subject)}
                  </span>

                  <span className="question-type-tag">
                    {getTypeLabel(question.type)}
                  </span>

                  <span
                    className={`question-difficulty-tag ${question.difficulty}`}
                  >
                    {question.difficulty}
                  </span>
                </div>

                <span
                  className={`question-status ${question.status}`}
                >
                  {question.status}
                </span>
              </div>

              <div className="question-card-content">
                <h3>{question.questionText}</h3>

                {question.type === "mcq" && (
                  <div className="question-options-preview">
                    {question.options?.map((option, index) => (
                      <div
                        key={index}
                        className={`question-option-preview ${
                          option.isCorrect ? "correct" : ""
                        }`}
                      >
                        {option.isCorrect ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <Circle size={16} />
                        )}
                        <span>{option.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {question.type === "true_false" && (
                  <div className="question-answer-preview">
                    Correct answer:{" "}
                    <strong>
                      {getCorrectAnswerLabel(question)}
                    </strong>
                  </div>
                )}

                {(question.type === "short_answer" ||
                  question.type === "essay") && (
                  <div className="question-answer-preview">
                    {question.type === "essay"
                      ? "Essay question"
                      : `Answer: ${getCorrectAnswerLabel(question)}`}
                  </div>
                )}
              </div>

              <div className="question-card-footer">
                <div className="question-card-meta">
                  <span>
                    <BookOpen size={15} />
                    {question.points} Points
                  </span>
                  <span>
                    {question.createdAt
                      ? new Date(question.createdAt).toLocaleDateString(
                          "en-GB"
                        )
                      : ""}
                  </span>
                </div>

                <div className="question-card-actions">
                  <button
                    type="button"
                    title="View question"
                    onClick={() => setViewingQuestion(question)}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    title="Edit question"
                    onClick={() => openEditForm(question)}
                  >
                    <Edit3 size={17} />
                  </button>

                  <button
                    type="button"
                    className="delete"
                    title="Delete question"
                    onClick={() => handleDelete(question._id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* PAGINATION */}
      {!loading && pagination.totalPages > 1 && (
        <div className="questions-pagination">
          <span>
            Page {page} of {pagination.totalPages}
          </span>

          <div>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((prev) => prev + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div
          className="questions-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="questions-modal">
            <div className="questions-modal-header">
              <div>
                <span>QUESTION BANK</span>
                <h2>
                  {editingQuestion ? "Edit Question" : "Create Question"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="questions-error">
                  {error}
                </div>
              )}

              <div className="questions-form-grid">
                <div className="questions-form-group">
                  <label>Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) =>
                      updateForm("subject", e.target.value)
                    }
                    required
                  >
                    {SUBJECTS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="questions-form-group">
                  <label>Question Type</label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      updateForm("type", e.target.value)
                    }
                  >
                    {QUESTION_TYPES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="questions-form-group">
                  <label>Difficulty</label>
                  <select
                    value={form.difficulty}
                    onChange={(e) =>
                      updateForm("difficulty", e.target.value)
                    }
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div className="questions-form-group">
                  <label>Points</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={form.points}
                    onChange={(e) =>
                      updateForm("points", e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="questions-form-group">
                <label>Question Text</label>
                <textarea
                  rows="4"
                  placeholder="Write your question here..."
                  value={form.questionText}
                  onChange={(e) =>
                    updateForm("questionText", e.target.value)
                  }
                  required
                />
              </div>

              {/* MCQ OPTIONS */}
              {form.type === "mcq" && (
                <div className="questions-form-group">
                  <div className="questions-options-heading">
                    <label>Answer Options</label>
                    <span>Select the correct answer</span>
                  </div>

                  <div className="questions-edit-options">
                    {form.options.map((option, index) => (
                      <div
                        className={`questions-edit-option ${
                          option.isCorrect ? "selected" : ""
                        }`}
                        key={index}
                      >
                        <button
                          type="button"
                          className="correct-option-btn"
                          title="Set as correct answer"
                          onClick={() => setCorrectOption(index)}
                        >
                          {option.isCorrect ? (
                            <CheckCircle2 size={19} />
                          ) : (
                            <Circle size={19} />
                          )}
                        </button>

                        <input
                          type="text"
                          placeholder={`Option ${index + 1}`}
                          value={option.text}
                          onChange={(e) =>
                            updateOption(index, e.target.value)
                          }
                        />

                        {form.options.length > 2 && (
                          <button
                            type="button"
                            className="remove-option-btn"
                            onClick={() => removeOption(index)}
                          >
                            <X size={17} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="add-option-btn"
                    onClick={addOption}
                  >
                    <Plus size={16} />
                    Add Option
                  </button>
                </div>
              )}

              {/* TRUE / FALSE */}
              {form.type === "true_false" && (
                <div className="questions-form-group">
                  <label>Correct Answer</label>

                  <div className="questions-true-false">
                    <button
                      type="button"
                      className={
                        form.correctAnswer === "true" ? "selected" : ""
                      }
                      onClick={() =>
                        updateForm("correctAnswer", "true")
                      }
                    >
                      True
                    </button>

                    <button
                      type="button"
                      className={
                        form.correctAnswer === "false" ? "selected" : ""
                      }
                      onClick={() =>
                        updateForm("correctAnswer", "false")
                      }
                    >
                      False
                    </button>
                  </div>
                </div>
              )}

              {/* SHORT ANSWER */}
              {form.type === "short_answer" && (
                <div className="questions-form-group">
                  <label>Correct Answer</label>
                  <input
                    type="text"
                    placeholder="Enter the correct answer"
                    value={form.correctAnswer}
                    onChange={(e) =>
                      updateForm("correctAnswer", e.target.value)
                    }
                  />
                </div>
              )}

              {/* ESSAY */}
              {form.type === "essay" && (
                <div className="questions-info-note">
                  <HelpCircle size={17} />
                  Essay questions are evaluated manually by the teacher.
                </div>
              )}

              <div className="questions-form-group">
                <label>Explanation (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Explain the correct answer..."
                  value={form.explanation}
                  onChange={(e) =>
                    updateForm("explanation", e.target.value)
                  }
                />
              </div>

              <div className="questions-form-grid">
                <div className="questions-form-group">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      updateForm("status", e.target.value)
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="questions-modal-actions">
                <button
                  type="button"
                  className="questions-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="questions-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingQuestion
                    ? "Save Changes"
                    : "Create Question"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW QUESTION MODAL */}
      {viewingQuestion && (
        <div
          className="questions-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setViewingQuestion(null);
            }
          }}
        >
          <div className="questions-modal questions-view-modal">
            <div className="questions-modal-header">
              <div>
                <span>QUESTION DETAILS</span>
                <h2>Question Preview</h2>
              </div>

              <button
                type="button"
                onClick={() => setViewingQuestion(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="questions-view-content">
              <div className="question-card-tags">
                <span className="question-subject-tag">
                  {getSubjectLabel(viewingQuestion.subject)}
                </span>
                <span className="question-type-tag">
                  {getTypeLabel(viewingQuestion.type)}
                </span>
                <span
                  className={`question-difficulty-tag ${viewingQuestion.difficulty}`}
                >
                  {viewingQuestion.difficulty}
                </span>
              </div>

              <h3>{viewingQuestion.questionText}</h3>

              {viewingQuestion.type === "mcq" &&
                viewingQuestion.options?.map((option, index) => (
                  <div
                    key={index}
                    className={`question-option-preview ${
                      option.isCorrect ? "correct" : ""
                    }`}
                  >
                    {option.isCorrect ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Circle size={17} />
                    )}
                    <span>{option.text}</span>
                  </div>
                ))}

              <div className="questions-view-answer">
                <strong>Correct Answer</strong>
                <p>{getCorrectAnswerLabel(viewingQuestion)}</p>
              </div>

              {viewingQuestion.explanation && (
                <div className="questions-view-answer">
                  <strong>Explanation</strong>
                  <p>{viewingQuestion.explanation}</p>
                </div>
              )}

              <div className="questions-view-points">
                {viewingQuestion.points} Points
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT QUESTIONS MODAL */}
      {showImportModal && (
        <div
          className="questions-modal-overlay questions-import-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeImportModal();
            }
          }}
        >
          <div className="questions-modal questions-import-modal">
            <div className="questions-modal-header">
              <div>
                <span>QUESTION BANK</span>
                <h2>Import Questions</h2>
                <p>
                  Upload a file and import multiple questions at once.
                </p>
              </div>

              <button
                type="button"
                onClick={closeImportModal}
                disabled={previewLoading || importing}
              >
                <X size={21} />
              </button>
            </div>

            <div className="questions-import-body">
              {/* FILE UPLOAD */}
              <div className="questions-import-section">
                <label className="questions-import-label">
                  Upload your questions file
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.docx,.pdf"
                  onChange={handleImportFileChange}
                  hidden
                />

                <button
                  type="button"
                  className={`questions-upload-area ${
                    importFile ? "has-file" : ""
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={previewLoading || importing}
                >
                  <div className="questions-upload-icon">
                    {getFileIcon()}
                  </div>

                  {importFile ? (
                    <>
                      <strong>{importFile.name}</strong>
                      <span>
                        {(importFile.size / 1024).toFixed(1)} KB · Click to
                        change file
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>Choose a file to upload</strong>
                      <span>
                        Click here to browse your files
                      </span>
                    </>
                  )}
                </button>

                <div className="questions-supported-files">
                  <span>
                    <FileSpreadsheet size={15} />
                    Excel
                  </span>
                  <span>
                    <FileSpreadsheet size={15} />
                    CSV
                  </span>
                  <span>
                    <FileText size={15} />
                    Word
                  </span>
                  <span>
                    <FileText size={15} />
                    PDF
                  </span>
                  <span>Max 10 MB</span>
                </div>
              </div>

              {/* SUBJECT */}
              <div className="questions-import-section">
                <label
                  className="questions-import-label"
                  htmlFor="import-subject"
                >
                  Subject
                </label>

                <select
                  id="import-subject"
                  className="questions-import-subject"
                  value={importSubject}
                  onChange={(e) => setImportSubject(e.target.value)}
                  disabled={previewLoading || importing}
                >
                  {SUBJECTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>

                <p className="questions-import-hint">
                  All questions in this file will be assigned to this subject.
                </p>
              </div>

              {/* FILE FORMAT GUIDE */}
              {!previewReady && (
                <div className="questions-import-guide">
                  <div className="questions-import-guide-title">
                    <HelpCircle size={17} />
                    <strong>Before uploading</strong>
                  </div>

                  <p>
                    Make sure your file contains the question text, question
                    type, answer options and correct answer when applicable.
                  </p>

                  <p>
                    For Multiple Choice questions, use options A, B, C and D,
                    and set the correct answer to A, B, C or D.
                  </p>
                </div>
              )}

              {/* IMPORT ERROR */}
              {importError && (
                <div className="questions-import-alert error">
                  <AlertCircle size={18} />
                  <span>{importError}</span>
                </div>
              )}

              {/* IMPORT SUCCESS */}
              {importSuccess && (
                <div className="questions-import-alert success">
                  <CheckCircle2 size={18} />
                  <span>{importSuccess}</span>
                </div>
              )}

              {/* PREVIEW SUMMARY */}
              {previewReady && (
                <div className="questions-import-preview">
                  <div className="questions-import-preview-header">
                    <div>
                      <h3>Import Preview</h3>
                      <p>
                        Review the extracted questions before importing.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="questions-import-reset"
                      onClick={() => {
                        setPreviewReady(false);
                        setImportPreview([]);
                        setImportSummary(null);
                        setImportError("");
                        setImportSuccess("");
                      }}
                      disabled={importing}
                    >
                      Change file
                    </button>
                  </div>

                  <div className="questions-import-stats">
                    <div>
                      <span>Total</span>
                      <strong>
                        {importSummary?.total ?? importPreview.length}
                      </strong>
                    </div>

                    <div className="valid">
                      <span>Valid</span>
                      <strong>{validImportCount}</strong>
                    </div>

                    <div className="invalid">
                      <span>Invalid</span>
                      <strong>{invalidImportCount}</strong>
                    </div>

                    <div className="selected">
                      <span>Selected</span>
                      <strong>{selectedImportCount}</strong>
                    </div>
                  </div>

                  <div className="questions-import-selection">
                    <span>
                      Select the questions you want to import.
                    </span>

                    <div>
                      <button
                        type="button"
                        onClick={selectAllValidQuestions}
                        disabled={validImportCount === 0 || importing}
                      >
                        Select valid
                      </button>

                      <button
                        type="button"
                        onClick={deselectAllQuestions}
                        disabled={importing}
                      >
                        Clear selection
                      </button>
                    </div>
                  </div>

                  <div className="questions-import-list">
                    {importPreview.map((question, index) => {
                      const questionErrors =
                        getImportQuestionErrors(question);

                      const isValid = question.valid !== false;

                      return (
                        <div
                          key={question._importId}
                          className={`questions-import-question ${
                            isValid ? "valid" : "invalid"
                          } ${
                            question._selected ? "selected" : ""
                          }`}
                        >
                          <div className="questions-import-question-top">
                            <label className="questions-import-checkbox">
                              <input
                                type="checkbox"
                                checked={Boolean(question._selected)}
                                onChange={() =>
                                  toggleImportQuestion(question._importId)
                                }
                                disabled={!isValid || importing}
                              />

                              <span>
                                Question {question.index ?? index + 1}
                              </span>
                            </label>

                            <span
                              className={`questions-import-status ${
                                isValid ? "valid" : "invalid"
                              }`}
                            >
                              {isValid ? (
                                <>
                                  <Check size={13} />
                                  Valid
                                </>
                              ) : (
                                <>
                                  <AlertCircle size={13} />
                                  Invalid
                                </>
                              )}
                            </span>
                          </div>

                          <p className="questions-import-question-text">
                            {question.questionText ||
                              "Question text is missing."}
                          </p>

                          {question.type && (
                            <span className="questions-import-type">
                              {getTypeLabel(question.type)}
                            </span>
                          )}

                          {question.type === "mcq" &&
                            question.options?.length > 0 && (
                              <div className="questions-import-options">
                                {question.options.map((option, optionIndex) => (
                                  <div
                                    key={optionIndex}
                                    className={
                                      option.isCorrect ? "correct" : ""
                                    }
                                  >
                                    {option.isCorrect ? (
                                      <CheckCircle2 size={14} />
                                    ) : (
                                      <Circle size={14} />
                                    )}
                                    <span>{option.text}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                          {questionErrors.length > 0 && (
                            <div className="questions-import-errors">
                              {questionErrors.map((message, errorIndex) => (
                                <p key={errorIndex}>
                                  <AlertCircle size={13} />
                                  {message}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {invalidImportCount > 0 && (
                    <div className="questions-import-warning">
                      <AlertCircle size={17} />
                      Invalid questions will not be imported. Review the
                      errors above and correct your file if needed.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* IMPORT FOOTER */}
            <div className="questions-import-footer">
              <button
                type="button"
                className="questions-cancel-btn"
                onClick={closeImportModal}
                disabled={previewLoading || importing}
              >
                Close
              </button>

              {!previewReady ? (
                <button
                  type="button"
                  className="questions-import-submit"
                  onClick={handlePreviewImport}
                  disabled={!importFile || previewLoading || importing}
                >
                  {previewLoading ? (
                    <>
                      <RefreshCw
                        size={17}
                        className="questions-spinning"
                      />
                      Reading file...
                    </>
                  ) : (
                    <>
                      <Eye size={17} />
                      Preview Questions
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  className="questions-import-submit"
                  onClick={handleConfirmImport}
                  disabled={selectedImportCount === 0 || importing}
                >
                  {importing ? (
                    <>
                      <RefreshCw
                        size={17}
                        className="questions-spinning"
                      />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      Import {selectedImportCount} Questions
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherQuestions;
