
import React, { useCallback, useEffect, useState } from "react";
import {
  GraduationCap,
  Search,
  RefreshCw,
  Building2,
  Mail,
  BookOpen,
  UserRound,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  AlertCircle
} from "lucide-react";

import api from "../../../services/api";
import "./StudentTeachers.css";

const SUBJECT_LABELS = {
  chemistry: "Chemistry",
  mathematics: "Mathematics",
  arabic: "Arabic",
  biology: "Biology",
  physics: "Physics",
  english: "English",
  other: "Other"
};

const StudentTeachers = () => {
  const [centers, setCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [myTeachers, setMyTeachers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [requesting, setRequesting] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // GET MY CENTERS
  const fetchCenters = useCallback(async () => {
    try {
      const response = await api.get("/centers/my-enrollments");

      const enrolledCenters = response.data.data.centers || [];

      setCenters(enrolledCenters);

      if (enrolledCenters.length > 0) {
        setSelectedCenter((current) => {
          const exists = enrolledCenters.some(
            (item) => item.center?._id === current
          );

          return exists ? current : enrolledCenters[0].center._id;
        });
      } else {
        setSelectedCenter("");
      }
    } catch (err) {
      console.error("Fetch Centers Error:", err);
      setError(
        err.response?.data?.message || "Failed to load your centers."
      );
    }
  }, []);

  // GET MY TEACHER REQUESTS
  const fetchMyTeachers = useCallback(async () => {
    try {
      const response = await api.get("/teacher-students/my-teachers");

      setMyTeachers(response.data.data.teachers || []);
    } catch (err) {
      console.error("Fetch My Teachers Error:", err);
    }
  }, []);

  // GET TEACHERS OF SELECTED CENTER
  const fetchTeachers = useCallback(async (centerId) => {
    if (!centerId) {
      setTeachers([]);
      return;
    }

    try {
      setTeachersLoading(true);
      setError("");

      const response = await api.get(
        `/teacher-students/centers/${centerId}/teachers`
      );

      setTeachers(response.data.data.teachers || []);
    } catch (err) {
      console.error("Fetch Center Teachers Error:", err);

      setTeachers([]);
      setError(
        err.response?.data?.message || "Failed to load teachers."
      );
    } finally {
      setTeachersLoading(false);
    }
  }, []);

  // INITIAL LOAD
  useEffect(() => {
    const loadPage = async () => {
      setLoading(true);

      await Promise.all([
        fetchCenters(),
        fetchMyTeachers()
      ]);

      setLoading(false);
    };

    loadPage();
  }, [fetchCenters, fetchMyTeachers]);

  // LOAD TEACHERS WHEN CENTER CHANGES
  useEffect(() => {
    if (selectedCenter) {
      fetchTeachers(selectedCenter);
    } else {
      setTeachers([]);
    }
  }, [selectedCenter, fetchTeachers]);

  // FIND TEACHER RELATIONSHIP STATUS
  const getTeacherStatus = (teacherId, subject) => {
    return myTeachers.find((item) => {
      const itemTeacherId =
        item.teacher?._id || item.teacher;

      const itemCenterId =
        item.center?._id || item.center;

      return (
        itemTeacherId === teacherId &&
        itemCenterId === selectedCenter &&
        item.subject === subject
      );
    });
  };

  // REQUEST TO JOIN TEACHER
  const handleRequest = async (teacherId, subject) => {
    const requestKey = `${teacherId}-${subject}`;

    try {
      setRequesting(requestKey);
      setError("");
      setSuccess("");

      await api.post("/teacher-students", {
        centerId: selectedCenter,
        teacherId,
        subject
      });

      setSuccess("Your request has been sent successfully.");

      await fetchMyTeachers();
    } catch (err) {
      console.error("Teacher Request Error:", err);

      setError(
        err.response?.data?.message || "Failed to send your request."
      );
    } finally {
      setRequesting("");
    }
  };

  // REFRESH
  const handleRefresh = async () => {
    setLoading(true);

    await Promise.all([
      fetchCenters(),
      fetchMyTeachers()
    ]);

    setLoading(false);
  };

  // SEARCH
  const filteredTeachers = teachers.filter((item) => {
    const teacher = item.teacher;

    const search = searchTerm.toLowerCase();

    return (
      teacher?.fullName?.toLowerCase().includes(search) ||
      teacher?.email?.toLowerCase().includes(search) ||
      item.subjects?.some((subject) =>
        SUBJECT_LABELS[subject]?.toLowerCase().includes(search)
      )
    );
  });

  const getStatusInfo = (status) => {
    switch (status) {
      case "active":
        return {
          label: "Accepted",
          className: "accepted",
          icon: CheckCircle2
        };

      case "pending":
        return {
          label: "Pending",
          className: "pending",
          icon: Clock
        };

      case "rejected":
        return {
          label: "Rejected",
          className: "rejected",
          icon: XCircle
        };

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="student-teachers-page">
        <div className="teachers-loading">
          <div className="teachers-spinner" />
          <p>Loading your teachers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-teachers-page">

      {/* HEADER */}
      <div className="teachers-page-header">
        <div>
          <span className="teachers-eyebrow">
            YOUR LEARNING JOURNEY
          </span>

          <h1>My Teachers</h1>

          <p>
            Discover teachers in your centers and request to join their classes.
          </p>
        </div>

        <button
          className="teachers-refresh-btn"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* STATS */}
      <div className="teachers-stats">
        <div className="teachers-stat-card">
          <div className="teachers-stat-icon purple">
            <Building2 size={21} />
          </div>

          <div>
            <h3>{centers.length}</h3>
            <p>My Centers</p>
          </div>
        </div>

        <div className="teachers-stat-card">
          <div className="teachers-stat-icon blue">
            <GraduationCap size={21} />
          </div>

          <div>
            <h3>{teachers.length}</h3>
            <p>Available Teachers</p>
          </div>
        </div>

        <div className="teachers-stat-card">
          <div className="teachers-stat-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <h3>
              {myTeachers.filter((item) => item.status === "active").length}
            </h3>
            <p>Joined Teachers</p>
          </div>
        </div>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="teachers-alert error">
          <AlertCircle size={18} />
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="teachers-alert success">
          <CheckCircle2 size={18} />
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* FILTERS */}
      <div className="teachers-toolbar">

        <div className="teachers-center-select">
          <Building2 size={18} />

          <select
            value={selectedCenter}
            onChange={(e) => setSelectedCenter(e.target.value)}
          >
            {centers.map((item) => (
              <option
                key={item.center._id}
                value={item.center._id}
              >
                {item.center.name}
              </option>
            ))}
          </select>
        </div>

        <div className="teachers-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search teachers or subjects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

      </div>

      {/* NO CENTERS */}
      {centers.length === 0 ? (
        <div className="teachers-empty">
          <div className="teachers-empty-icon">
            <Building2 size={35} />
          </div>

          <h3>No Centers Yet</h3>

          <p>
            You need to be accepted into a center before you can view its teachers.
          </p>
        </div>
      ) : teachersLoading ? (
        <div className="teachers-loading">
          <div className="teachers-spinner" />
          <p>Loading teachers...</p>
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="teachers-empty">
          <div className="teachers-empty-icon">
            <Users size={35} />
          </div>

          <h3>No Teachers Found</h3>

          <p>
            There are no teachers available in this center yet.
          </p>
        </div>
      ) : (
        <div className="teachers-grid">
          {filteredTeachers.map((item) => {
            const teacher = item.teacher;

            if (!teacher) return null;

            return (
              <div
                className="student-teacher-card"
                key={teacher._id}
              >
                <div className="teacher-card-top">
                  <div className="teacher-avatar">
                    {teacher.avatar ? (
                      <img
                        src={teacher.avatar}
                        alt={teacher.fullName}
                      />
                    ) : (
                      <UserRound size={32} />
                    )}
                  </div>

                  <div className="teacher-card-info">
                    <h3>{teacher.fullName}</h3>

                    <span>
                      <GraduationCap size={14} />
                      Teacher
                    </span>
                  </div>
                </div>

                <div className="teacher-email">
                  <Mail size={15} />
                  {teacher.email}
                </div>

                <div className="teacher-subjects">
                  <h4>
                    <BookOpen size={16} />
                    Subjects
                  </h4>

                  <div className="teacher-subject-list">
                    {(item.subjects || []).map((subject) => {
                      const relationship = getTeacherStatus(
                        teacher._id,
                        subject
                      );

                      const statusInfo = relationship
                        ? getStatusInfo(relationship.status)
                        : null;

                      const requestKey = `${teacher._id}-${subject}`;

                      return (
                        <div
                          className="teacher-subject-item"
                          key={subject}
                        >
                          <span className="teacher-subject-name">
                            {SUBJECT_LABELS[subject] || subject}
                          </span>

                          {statusInfo ? (
                            <span
                              className={`teacher-request-status ${statusInfo.className}`}
                            >
                              <statusInfo.icon size={13} />
                              {statusInfo.label}
                            </span>
                          ) : (
                            <button
                              className="teacher-request-btn"
                              onClick={() =>
                                handleRequest(teacher._id, subject)
                              }
                              disabled={requesting === requestKey}
                            >
                              {requesting === requestKey
                                ? "Sending..."
                                : "Request to Join"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default StudentTeachers;
