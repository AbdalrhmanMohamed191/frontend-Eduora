
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  Mail,
  Phone,
  CalendarDays,
  Eye,
  X
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../../services/api";
import "./AdminStudents.css";

const LIMIT = 10;

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // ==============================
  // FETCH STUDENTS
  // ==============================
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: LIMIT
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (status !== "") {
        params.isActive = status;
      }

      const response = await api.get("/admin/students", {
        params
      });

      const payload = response.data.data;

      setStudents(payload?.students || []);
      setTotalPages(payload?.pagination?.totalPages || 1);
      setTotalStudents(payload?.pagination?.totalStudents || 0);
    } catch (error) {
      console.error("Fetch Students Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to load students"
      );

      setStudents([]);
      setTotalPages(1);
      setTotalStudents(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // ==============================
  // UPDATE STUDENT STATUS
  // ==============================
  const updateStudentStatus = async (student) => {
    const nextStatus = !student.isActive;

    try {
      setUpdatingId(student._id);

      await api.patch(
        `/admin/users/${student._id}/status`,
        {
          isActive: nextStatus
        }
      );

      toast.success(
        nextStatus
          ? "Student activated successfully"
          : "Student deactivated successfully"
      );

      if (selectedStudent?._id === student._id) {
        setSelectedStudent((current) =>
          current
            ? { ...current, isActive: nextStatus }
            : null
        );
      }

      await fetchStudents();
    } catch (error) {
      console.error("Update Student Status Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to update student status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==============================
  // HELPERS
  // ==============================
  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "—";
    }

    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  // ==============================
  // RENDER
  // ==============================
  return (
    <div className="admin-students-page">

      {/* HEADER */}
      <div className="admin-students-heading">
        <div>
          <span className="admin-students-eyebrow">
            MANAGEMENT
          </span>

          <h1>Students</h1>

          <p>
            View and manage students registered on Eduora.
          </p>
        </div>

        <button
          className="students-refresh-btn"
          onClick={fetchStudents}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "students-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="students-summary">

        <div className="students-summary-card">
          <div className="students-summary-icon">
            <Users size={22} />
          </div>

          <div>
            <span>Total Students</span>
            <h3>{totalStudents}</h3>
          </div>
        </div>

        <div className="students-summary-card">
          <div className="students-summary-icon active">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active On This Page</span>
            <h3>
              {students.filter((student) => student.isActive).length}
            </h3>
          </div>
        </div>

      </div>

      {/* FILTERS */}
      <div className="students-toolbar">

        <div className="students-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by student name or email..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => handleStatus(e.target.value)}
        >
          <option value="">All Students</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

      </div>

      {/* TABLE */}
      <div className="students-table-card">

        <div className="students-table-header">
          <div>
            <h3>All Students</h3>
            <p>Manage student accounts and information.</p>
          </div>

          <span>{totalStudents} Students</span>
        </div>

        {loading ? (
          <div className="students-state">
            <div className="spinner-border text-primary" />
            <p>Loading students...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="students-state">
            <Users size={40} />
            <h4>No students found</h4>
            <p>
              There are no students matching your search.
            </p>
          </div>
        ) : (
          <div className="table-responsive">

            <table className="students-table">

              <thead>
                <tr>
                  <th>Student</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>

                    <td>
                      <div className="student-info">

                        <div className="student-avatar">
                          {student.avatar?.url ? (
                            <img
                              src={student.avatar.url}
                              alt={student.fullName}
                            />
                          ) : (
                            getInitials(student.fullName)
                          )}
                        </div>

                        <div>
                          <strong>{student.fullName}</strong>
                          <small>{student.email}</small>
                        </div>

                      </div>
                    </td>

                    <td>
                      <div className="student-phone">
                        <Phone size={14} />
                        {student.phone || "—"}
                      </div>
                    </td>

                    <td>
                      <div className="student-date">
                        <CalendarDays size={14} />
                        {formatDate(student.createdAt)}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`student-status ${
                          student.isActive ? "active" : "inactive"
                        }`}
                      >
                        {student.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="student-actions">

                        <button
                          className="student-action view"
                          title="View details"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className={`student-action ${
                            student.isActive
                              ? "deactivate"
                              : "activate"
                          }`}
                          title={
                            student.isActive
                              ? "Deactivate student"
                              : "Activate student"
                          }
                          disabled={updatingId === student._id}
                          onClick={() => updateStudentStatus(student)}
                        >
                          {student.isActive ? (
                            <UserX size={16} />
                          ) : (
                            <UserCheck size={16} />
                          )}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

        {/* PAGINATION */}
        {!loading && totalPages > 1 && (
          <div className="students-pagination">

            <span>
              Page {page} of {totalPages}
            </span>

            <div>
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>

          </div>
        )}

      </div>

      {/* STUDENT DETAILS MODAL */}
      {selectedStudent && (
        <div
          className="student-modal-overlay"
          onClick={() => setSelectedStudent(null)}
        >

          <div
            className="student-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="student-modal-header">
              <div>
                <span>STUDENT PROFILE</span>
                <h3>{selectedStudent.fullName}</h3>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="student-modal-body">

              <div className="student-profile-avatar">
                {selectedStudent.avatar?.url ? (
                  <img
                    src={selectedStudent.avatar.url}
                    alt={selectedStudent.fullName}
                  />
                ) : (
                  getInitials(selectedStudent.fullName)
                )}
              </div>

              <h4>{selectedStudent.fullName}</h4>

              <span
                className={`student-status ${
                  selectedStudent.isActive ? "active" : "inactive"
                }`}
              >
                {selectedStudent.isActive ? "Active" : "Inactive"}
              </span>

              <div className="student-detail-row">
                <Mail size={17} />
                <span>
                  {selectedStudent.email || "—"}
                </span>
              </div>

              <div className="student-detail-row">
                <Phone size={17} />
                <span>
                  {selectedStudent.phone || "—"}
                </span>
              </div>

              <div className="student-detail-row">
                <CalendarDays size={17} />
                <span>
                  Joined {formatDate(selectedStudent.createdAt)}
                </span>
              </div>

              <button
                className="student-modal-status-btn"
                disabled={updatingId === selectedStudent._id}
                onClick={() => updateStudentStatus(selectedStudent)}
              >
                {selectedStudent.isActive
                  ? "Deactivate Student"
                  : "Activate Student"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default AdminStudents;
