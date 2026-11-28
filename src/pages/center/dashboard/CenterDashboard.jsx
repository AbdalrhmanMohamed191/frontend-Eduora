
import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  GraduationCap,
  BookOpen,
  FileText,
  ClipboardList,
  UserPlus,
  ChevronDown,
  RefreshCw,
  Clock3,
  CalendarDays,
  ArrowUpRight,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

import api from "../../../services/api";
import "./CenterDashboard.css";

const CenterDashboard = () => {
  const [centers, setCenters] = useState([]);
  const [selectedCenterId, setSelectedCenterId] = useState("");

  const [dashboard, setDashboard] = useState(null);

  const [centersLoading, setCentersLoading] = useState(true);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================
  // FETCH OWNER CENTERS
  // =====================================

  const fetchCenters = async () => {
    try {
      setCentersLoading(true);
      setError("");

      const response = await api.get("/centers/my-centers", {
        params: {
          page: 1,
          limit: 100
        }
      });

      const ownerCenters = response.data?.data?.centers || [];

      setCenters(ownerCenters);

      if (ownerCenters.length > 0) {
        setSelectedCenterId((currentId) => {
          const stillExists = ownerCenters.some(
            (center) => center._id === currentId
          );

          return stillExists ? currentId : ownerCenters[0]._id;
        });
      } else {
        setSelectedCenterId("");
        setDashboard(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load your centers."
      );
    } finally {
      setCentersLoading(false);
    }
  };

  // =====================================
  // FETCH CENTER DASHBOARD
  // =====================================

  const fetchDashboard = async (centerId) => {
    if (!centerId) return;

    try {
      setDashboardLoading(true);
      setError("");

      const response = await api.get(
        `/center-dashboard/${centerId}`
      );

      setDashboard(response.data?.data || null);
    } catch (err) {
      setDashboard(null);

      setError(
        err.response?.data?.message ||
        "Failed to load center dashboard."
      );
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  useEffect(() => {
    if (selectedCenterId) {
      fetchDashboard(selectedCenterId);
    }
  }, [selectedCenterId]);

  // =====================================
  // HELPERS
  // =====================================

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      approved: "Approved",
      pending: "Pending Review",
      rejected: "Rejected",
      suspended: "Suspended",
      published: "Published",
      draft: "Draft",
      closed: "Closed",
      archived: "Archived"
    };

    return labels[status] || status || "Unknown";
  };

  const selectedCenter = centers.find(
    (center) => center._id === selectedCenterId
  );

  const center = dashboard?.center;
  const stats = dashboard?.stats;

  const statCards = [
    {
      title: "Total Teachers",
      value: stats?.totalTeachers ?? 0,
      icon: GraduationCap,
      color: "purple"
    },
    {
      title: "Total Students",
      value: stats?.totalStudents ?? 0,
      icon: Users,
      color: "blue"
    },
    {
      title: "Published Lessons",
      value: stats?.totalLessons ?? 0,
      icon: BookOpen,
      color: "green"
    },
    {
      title: "Published Posts",
      value: stats?.totalPosts ?? 0,
      icon: FileText,
      color: "orange"
    },
    {
      title: "Total Quizzes",
      value: stats?.totalQuizzes ?? 0,
      icon: ClipboardList,
      color: "pink"
    },
    {
      title: "Published Quizzes",
      value: stats?.publishedQuizzes ?? 0,
      icon: CheckCircle2,
      color: "teal"
    }
  ];

  // =====================================
  // LOADING
  // =====================================

  if (centersLoading) {
    return (
      <div className="center-dashboard-loading">
        <div className="center-dashboard-spinner"></div>
        <p>Loading your centers...</p>
      </div>
    );
  }

  // =====================================
  // NO CENTERS
  // =====================================

  if (centers.length === 0) {
    return (
      <div className="center-dashboard-page">
        <div className="center-dashboard-empty">
          <div className="center-empty-icon">
            <Building2 size={35} />
          </div>

          <h2>No Centers Found</h2>

          <p>
            You haven't created a center yet. Once you create a center,
            its dashboard will appear here.
          </p>
        </div>
      </div>
    );
  }

  // =====================================
  // MAIN DASHBOARD
  // =====================================

  return (
    <div className="center-dashboard-page">

      {/* PAGE HEADER */}

      <div className="center-dashboard-header">
        <div>
          <span className="center-dashboard-eyebrow">
            CENTER MANAGEMENT
          </span>

          <h1>Center Dashboard</h1>

          <p>
            Monitor your center's performance and educational activities.
          </p>
        </div>

        <button
          type="button"
          className="center-dashboard-refresh"
          onClick={() => fetchDashboard(selectedCenterId)}
          disabled={dashboardLoading}
        >
          <RefreshCw
            size={16}
            className={dashboardLoading ? "refresh-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {/* CENTER SELECTOR */}

      <div className="center-selector-card">
        <div className="center-selector-info">
          <div className="center-selector-icon">
            <Building2 size={22} />
          </div>

          <div>
            <span>MANAGING CENTER</span>
            <h3>{selectedCenter?.name || "Select a center"}</h3>
          </div>
        </div>

        <div className="center-selector-control">
          <select
            value={selectedCenterId}
            onChange={(e) => {
              setDashboard(null);
              setSelectedCenterId(e.target.value);
            }}
          >
            {centers.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>

          <ChevronDown size={17} />
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="center-dashboard-error">
          <AlertCircle size={19} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => {
              if (selectedCenterId) {
                fetchDashboard(selectedCenterId);
              } else {
                fetchCenters();
              }
            }}
          >
            Try again
          </button>
        </div>
      )}

      {dashboardLoading && (
        <div className="center-dashboard-inline-loading">
          <div className="center-dashboard-spinner"></div>
          <span>Loading center information...</span>
        </div>
      )}

      {!dashboardLoading && dashboard && (
        <>
          {/* CENTER OVERVIEW */}

          <div className="center-overview-card">
            <div className="center-overview-main">
              <div className="center-overview-logo">
                {center?.logo?.url ? (
                  <img src={center.logo.url} alt={center.name} />
                ) : (
                  <Building2 size={27} />
                )}
              </div>

              <div className="center-overview-details">
                <div className="center-overview-title">
                  <h2>{center?.name}</h2>

                  <span className={`center-status-badge ${center?.status}`}>
                    {getStatusLabel(center?.status)}
                  </span>
                </div>

                <p>
                  {center?.description ||
                    "Manage your center and monitor its educational activities."}
                </p>

                <div className="center-overview-meta">
                  <span>
                    <CalendarDays size={14} />
                    Created {formatDate(center?.createdAt)}
                  </span>

                  {center?.address?.city && (
                    <span>
                      <Building2 size={14} />
                      {center.address.city}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="center-overview-subjects">
              <span>SUBJECTS</span>

              <div>
                {(center?.subjects || []).length > 0 ? (
                  center.subjects.map((subject) => (
                    <span className="center-subject-tag" key={subject}>
                      {subject.replace("_", " ")}
                    </span>
                  ))
                ) : (
                  <small>No subjects added</small>
                )}
              </div>
            </div>
          </div>

          {/* STATISTICS */}

          <div className="center-section-heading">
            <div>
              <h2>Overview Statistics</h2>
              <p>Key numbers and activities in your center.</p>
            </div>
          </div>

          <div className="center-stats-grid">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="center-stat-card" key={stat.title}>
                  <div className={`center-stat-icon ${stat.color}`}>
                    <Icon size={21} />
                  </div>

                  <div className="center-stat-content">
                    <span>{stat.title}</span>

                    <strong>
                      {stat.value.toLocaleString()}
                    </strong>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="center-stat-arrow"
                  />
                </div>
              );
            })}
          </div>

          {/* PENDING INVITATIONS */}

          <div className="center-pending-card">
            <div className="center-pending-icon">
              <UserPlus size={21} />
            </div>

            <div>
              <strong>Pending Teacher Invitations</strong>
              <p>
                Invitations waiting for teachers to respond.
              </p>
            </div>

            <span>{stats?.pendingInvitations ?? 0}</span>
          </div>

          {/* RECENT ACTIVITY */}

          <div className="center-section-heading recent-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Latest educational content published in your center.</p>
            </div>
          </div>

          <div className="center-recent-grid">

            {/* LESSONS */}

            <div className="center-recent-card">
              <div className="center-recent-header">
                <div className="center-recent-heading-icon purple">
                  <BookOpen size={18} />
                </div>

                <div>
                  <h3>Recent Lessons</h3>
                  <p>Latest published lessons</p>
                </div>
              </div>

              <div className="center-recent-list">
                {dashboard.recentLessons?.length > 0 ? (
                  dashboard.recentLessons.map((lesson) => (
                    <div className="center-recent-item" key={lesson._id}>
                      <div className="center-recent-item-content">
                        <strong>{lesson.title}</strong>

                        <span>
                          {lesson.subject || "General"} ·{" "}
                          {lesson.teacher?.fullName || "Unknown teacher"}
                        </span>
                      </div>

                      <small>
                        {formatDate(lesson.publishedAt || lesson.createdAt)}
                      </small>
                    </div>
                  ))
                ) : (
                  <div className="center-recent-empty">
                    No published lessons yet.
                  </div>
                )}
              </div>
            </div>

            {/* POSTS */}

            <div className="center-recent-card">
              <div className="center-recent-header">
                <div className="center-recent-heading-icon orange">
                  <FileText size={18} />
                </div>

                <div>
                  <h3>Recent Posts</h3>
                  <p>Latest published posts</p>
                </div>
              </div>

              <div className="center-recent-list">
                {dashboard.recentPosts?.length > 0 ? (
                  dashboard.recentPosts.map((post) => (
                    <div className="center-recent-item" key={post._id}>
                      <div className="center-recent-item-content">
                        <strong>{post.title}</strong>

                        <span>
                          {post.subject || "General"} ·{" "}
                          {post.teacher?.fullName || "Unknown teacher"}
                        </span>
                      </div>

                      <small>
                        {formatDate(post.publishedAt || post.createdAt)}
                      </small>
                    </div>
                  ))
                ) : (
                  <div className="center-recent-empty">
                    No published posts yet.
                  </div>
                )}
              </div>
            </div>

            {/* QUIZZES */}

            <div className="center-recent-card">
              <div className="center-recent-header">
                <div className="center-recent-heading-icon blue">
                  <ClipboardList size={18} />
                </div>

                <div>
                  <h3>Recent Quizzes</h3>
                  <p>Latest created quizzes</p>
                </div>
              </div>

              <div className="center-recent-list">
                {dashboard.recentQuizzes?.length > 0 ? (
                  dashboard.recentQuizzes.map((quiz) => (
                    <div className="center-recent-item" key={quiz._id}>
                      <div className="center-recent-item-content">
                        <strong>{quiz.title}</strong>

                        <span>
                          {quiz.subject || "General"} ·{" "}
                          {quiz.teacher?.fullName || "Unknown teacher"}
                        </span>

                        <span
                          className={`center-quiz-status ${quiz.status}`}
                        >
                          {getStatusLabel(quiz.status)}
                        </span>
                      </div>

                      <small>{formatDate(quiz.createdAt)}</small>
                    </div>
                  ))
                ) : (
                  <div className="center-recent-empty">
                    No quizzes created yet.
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* FOOTER */}

          <div className="center-dashboard-footer">
            <Clock3 size={15} />
            <span>
              Showing the latest activities for {center?.name}.
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default CenterDashboard;
