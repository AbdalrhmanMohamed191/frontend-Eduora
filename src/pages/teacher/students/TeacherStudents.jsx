
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  Building2,
  UserRound,
  GraduationCap,
  Check,
  X,
  Clock,
  BookOpen,
  Inbox
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherStudents.css";

const PAGE_LIMIT = 10;

const TeacherStudents = () => {
  const [requests, setRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [centers, setCenters] = useState([]);

  const [selectedCenter, setSelectedCenter] = useState("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("pending");
  const [activeTab, setActiveTab] = useState("requests");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // ============================================
  // FETCH CENTERS
  // ============================================

  const fetchCenters = useCallback(async () => {
    try {
      const response = await api.get("/teacher-dashboard/stats");

      const teacherCenters = response.data?.data?.centers || [];

      setCenters(teacherCenters);
    } catch (err) {
      console.error("Fetch centers error:", err);
    }
  }, []);

  // ============================================
  // FETCH TEACHER DATA
  // ============================================

  const fetchTeacherData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: PAGE_LIMIT,
        status
      };

      if (selectedCenter !== "all") {
        params.centerId = selectedCenter;
      }

      const endpoint =
        activeTab === "requests"
          ? "/teacher-students/requests"
          : "/teacher-students/requests";

      const response = await api.get(endpoint, { params });

      const allRecords = response.data?.data?.requests || [];

      // Search is performed on the current returned page.
      const filteredRecords = allRecords.filter((record) => {
        const student = record.student;

        if (!search.trim()) return true;

        const searchValue = search.trim().toLowerCase();

        return (
          student?.fullName?.toLowerCase().includes(searchValue) ||
          student?.email?.toLowerCase().includes(searchValue) ||
          record.center?.name?.toLowerCase().includes(searchValue) ||
          record.subject?.toLowerCase().includes(searchValue)
        );
      });

      if (activeTab === "requests") {
        setRequests(filteredRecords);
      } else {
        setStudents(filteredRecords);
      }

      setPagination(
        response.data?.data?.pagination || {
          total: allRecords.length,
          page,
          limit: PAGE_LIMIT,
          totalPages: allRecords.length ? 1 : 0
        }
      );
    } catch (err) {
      console.error("Fetch teacher data error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load data. Please try again."
      );

      setRequests([]);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [page, selectedCenter, search, status, activeTab]);

  // ============================================
  // FETCH CENTERS + DATA
  // ============================================

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  useEffect(() => {
    fetchTeacherData();
  }, [fetchTeacherData]);

  // ============================================
  // SWITCH TAB
  // ============================================

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
    setSearch("");
    setActionError("");
    setSuccessMessage("");

    if (tab === "requests") {
      setStatus("pending");
    } else {
      setStatus("active");
    }
  };

  // ============================================
  // ACCEPT / REJECT REQUEST
  // ============================================

  const handleRequestAction = async (relationshipId, newStatus) => {
    try {
      setActionLoading(relationshipId);
      setActionError("");
      setSuccessMessage("");

      await api.patch(
        `/teacher-students/${relationshipId}/respond`,
        {
          status: newStatus
        }
      );

      setSuccessMessage(
        newStatus === "active"
          ? "Student request accepted successfully."
          : "Student request rejected successfully."
      );

      // Reload current list.
      await fetchTeacherData();

    } catch (err) {
      console.error("Respond to request error:", err);

      setActionError(
        err.response?.data?.message ||
          "Failed to update student request."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ============================================
  // FILTER HANDLERS
  // ============================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCenterChange = (value) => {
    setSelectedCenter(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  // ============================================
  // HELPERS
  // ============================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const currentRecords =
    activeTab === "requests" ? requests : students;

  const getSubjectLabel = (subject) => {
    const subjects = {
      chemistry: "Chemistry",
      mathematics: "Mathematics",
      arabic: "Arabic",
      biology: "Biology",
      physics: "Physics",
      english: "English",
      other: "Other"
    };

    return subjects[subject] || subject || "—";
  };

  // ============================================
  // RENDER STUDENT CARD
  // ============================================

  const renderStudent = (record) => {
    const student = record.student;
    const center = record.center;

    return (
      <tr key={record._id}>
        <td>
          <div className="student-profile-cell">
            <div className="student-avatar">
              {student?.avatar ? (
                <img
                  src={student.avatar}
                  alt={student.fullName || "Student"}
                />
              ) : (
                <UserRound size={20} />
              )}
            </div>

            <div>
              <strong>
                {student?.fullName || "Unknown Student"}
              </strong>

              <span>
                ID: {student?._id?.slice(-6) || "—"}
              </span>
            </div>
          </div>
        </td>

        <td>
          <div className="student-center-cell">
            <Building2 size={16} />
            {center?.name || "Unknown Center"}
          </div>
        </td>

        <td>
          <div className="student-contact-cell">
            <span>
              <Mail size={14} />
              {student?.email || "—"}
            </span>

            <span>
              <Phone size={14} />
              {student?.phone || "—"}
            </span>
          </div>
        </td>

        <td>
          <div className="student-subject-cell">
            <BookOpen size={15} />
            {getSubjectLabel(record.subject)}
          </div>
        </td>

        <td>
          <div className="student-date-cell">
            <CalendarDays size={15} />
            {formatDate(
              record.respondedAt ||
              record.requestedAt ||
              record.createdAt
            )}
          </div>
        </td>

        <td>
          <span
            className={`student-status-badge ${record.status}`}
          >
            {record.status}
          </span>
        </td>

        {activeTab === "requests" && (
          <td>
            <div className="student-request-actions">
              <button
                className="student-accept-btn"
                onClick={() =>
                  handleRequestAction(record._id, "active")
                }
                disabled={actionLoading === record._id}
                title="Accept request"
              >
                {actionLoading === record._id ? (
                  <RefreshCw size={15} className="students-spinning" />
                ) : (
                  <>
                    <Check size={15} />
                    Accept
                  </>
                )}
              </button>

              <button
                className="student-reject-btn"
                onClick={() =>
                  handleRequestAction(record._id, "rejected")
                }
                disabled={actionLoading === record._id}
                title="Reject request"
              >
                <X size={15} />
                Reject
              </button>
            </div>
          </td>
        )}
      </tr>
    );
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="teacher-students-page">

      {/* HEADER */}
      <div className="teacher-students-header">
        <div>
          <div className="teacher-students-eyebrow">
            <GraduationCap size={15} />
            TEACHER WORKSPACE
          </div>

          <h1>My Students</h1>

          <p>
            Manage student requests and follow up with your students.
          </p>
        </div>

        <button
          className="students-refresh-btn"
          onClick={fetchTeacherData}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "students-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="students-summary-card">
        <div className="students-summary-icon">
          {activeTab === "requests" ? (
            <Inbox size={24} />
          ) : (
            <Users size={24} />
          )}
        </div>

        <div>
          <span>
            {activeTab === "requests"
              ? "Student Requests"
              : "Active Students"}
          </span>

          <h2>{pagination.total.toLocaleString()}</h2>

          <p>
            {activeTab === "requests"
              ? "Pending requests awaiting your response"
              : "Students currently enrolled with you"}
          </p>
        </div>
      </div>

      {/* TABS */}
      <div className="students-tabs">
        <button
          className={activeTab === "requests" ? "active" : ""}
          onClick={() => handleTabChange("requests")}
        >
          <Clock size={17} />
          Join Requests
        </button>

        <button
          className={activeTab === "students" ? "active" : ""}
          onClick={() => handleTabChange("students")}
        >
          <Users size={17} />
          Active Students
        </button>
      </div>

      {/* FILTERS */}
      <div className="students-filters-card">

        <div className="students-search-box">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by student, email, center or subject..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        <div className="students-filter-group">
          <Building2 size={17} />

          <select
            value={selectedCenter}
            onChange={(e) => handleCenterChange(e.target.value)}
          >
            <option value="all" key="all">
              All Centers
            </option>

            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>

        <div className="students-filter-group">
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
          >
            {activeTab === "requests" ? (
              <>
                <option value="pending">Pending Requests</option>
                <option value="rejected">Rejected Requests</option>
                <option value="all">All Requests</option>
              </>
            ) : (
              <>
                <option value="active">Active Students</option>
                <option value="removed">Removed Students</option>
                <option value="all">All Statuses</option>
              </>
            )}
          </select>
        </div>

      </div>

      {/* FEEDBACK */}
      {successMessage && (
        <div className="students-feedback students-feedback-success">
          <Check size={17} />
          {successMessage}
        </div>
      )}

      {actionError && (
        <div className="students-feedback students-feedback-error">
          <X size={17} />
          {actionError}
        </div>
      )}

      {/* CONTENT */}
      <div className="students-content-card">

        <div className="students-content-header">
          <div>
            <h3>
              {activeTab === "requests"
                ? "Student Join Requests"
                : "Students Directory"}
            </h3>

            <p>
              {pagination.total} records found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="students-state">
            <RefreshCw
              className="students-spinning"
              size={28}
            />
            <p>Loading students...</p>
          </div>
        ) : error ? (
          <div className="students-state students-error">
            <Users size={32} />
            <p>{error}</p>

            <button onClick={fetchTeacherData}>
              Try Again
            </button>
          </div>
        ) : currentRecords.length === 0 ? (
          <div className="students-state">
            <div className="students-empty-icon">
              {activeTab === "requests" ? (
                <Inbox size={30} />
              ) : (
                <Users size={30} />
              )}
            </div>

            <h3>
              {activeTab === "requests"
                ? "No requests found"
                : "No students found"}
            </h3>

            <p>
              {activeTab === "requests"
                ? "New student join requests will appear here."
                : "Students accepted by you will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="students-table-wrapper">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>CENTER</th>
                    <th>CONTACT</th>
                    <th>SUBJECT</th>
                    <th>DATE</th>
                    <th>STATUS</th>

                    {activeTab === "requests" && (
                      <th>ACTIONS</th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {currentRecords.map(renderStudent)}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="students-pagination">
              <span>
                Showing {currentRecords.length} of {pagination.total} records
              </span>

              <div>
                <button
                  onClick={() =>
                    setPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={page <= 1 || loading}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  Page {pagination.page} of{" "}
                  {Math.max(pagination.totalPages, 1)}
                </span>

                <button
                  onClick={() =>
                    setPage((prev) =>
                      Math.min(
                        prev + 1,
                        pagination.totalPages || 1
                      )
                    )
                  }
                  disabled={
                    page >= pagination.totalPages || loading ||
                    pagination.totalPages === 0
                  }
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default TeacherStudents;
