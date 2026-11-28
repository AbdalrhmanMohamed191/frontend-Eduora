
import { useEffect, useState } from "react";
import {
  Building2,
  BookOpen,
  Users,
  GraduationCap,
  FileText,
  ClipboardList,
  Mail,
  Clock,
  CheckCircle2,
  Archive,
  AlertCircle,
  RefreshCw
} from "lucide-react";

import api from "../../../services/api";

import "./TeacherDashboard.css";

const TeacherDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teacher-dashboard/stats");

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statistics = dashboard?.statistics;

  const statCards = [
    {
      title: "My Centers",
      value: statistics?.totalCenters ?? 0,
      icon: Building2,
      color: "blue"
    },
    {
      title: "My Subjects",
      value: statistics?.totalSubjects ?? 0,
      icon: BookOpen,
      color: "purple"
    },
    {
      title: "Total Students",
      value: statistics?.students?.uniqueStudents ?? 0,
      icon: Users,
      color: "green"
    },
    {
      title: "Lessons",
      value: statistics?.lessons?.total ?? 0,
      icon: GraduationCap,
      color: "orange"
    },
    {
      title: "Posts",
      value: statistics?.posts?.total ?? 0,
      icon: FileText,
      color: "pink"
    },
    {
      title: "Quizzes",
      value: statistics?.quizzes?.total ?? 0,
      icon: ClipboardList,
      color: "cyan"
    }
  ];

  const contentStats = [
    {
      title: "Lessons",
      data: statistics?.lessons,
      icon: BookOpen
    },
    {
      title: "Posts",
      data: statistics?.posts,
      icon: FileText
    },
    {
      title: "Quizzes",
      data: statistics?.quizzes,
      icon: ClipboardList
    }
  ];

  const invitationStats = [
    {
      title: "Pending",
      value: statistics?.invitations?.pending ?? 0,
      icon: Clock
    },
    {
      title: "Accepted",
      value: statistics?.invitations?.accepted ?? 0,
      icon: CheckCircle2
    },
    {
      title: "Rejected",
      value: statistics?.invitations?.rejected ?? 0,
      icon: AlertCircle
    },
    {
      title: "Expired",
      value: statistics?.invitations?.expired ?? 0,
      icon: Archive
    }
  ];

  const getActivityLabel = (type) => {
    const labels = {
      lesson: "Lesson",
      post: "Post",
      quiz: "Quiz"
    };

    return labels[type] || "Activity";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="teacher-dashboard-loading">
        <div className="teacher-dashboard-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="teacher-dashboard-error">
        <AlertCircle size={35} />
        <h3>Something went wrong</h3>
        <p>{error}</p>

        <button onClick={fetchDashboard}>
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="teacher-dashboard">

      {/* PAGE HEADER */}
      <div className="teacher-dashboard-header">
        <div>
          <span className="teacher-dashboard-eyebrow">
            TEACHER WORKSPACE
          </span>

          <h1>Dashboard</h1>

          <p>
            Here's an overview of your teaching activities and performance.
          </p>
        </div>

        <button
          className="teacher-dashboard-refresh"
          onClick={fetchDashboard}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* MAIN STATISTICS */}
      <section className="teacher-dashboard-stats">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className="teacher-stat-card"
              key={card.title}
            >
              <div className={`teacher-stat-icon ${card.color}`}>
                <Icon size={23} />
              </div>

              <div className="teacher-stat-info">
                <span>{card.title}</span>
                <h2>{card.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      {/* CONTENT OVERVIEW */}
      <section className="teacher-dashboard-section">
        <div className="teacher-section-header">
          <div>
            <h2>Content Overview</h2>
            <p>Track your educational content.</p>
          </div>
        </div>

        <div className="teacher-content-grid">
          {contentStats.map((item) => {
            const Icon = item.icon;
            const data = item.data || {};

            return (
              <div
                className="teacher-content-card"
                key={item.title}
              >
                <div className="teacher-content-card-header">
                  <div className="teacher-content-icon">
                    <Icon size={21} />
                  </div>

                  <h3>{item.title}</h3>

                  <strong>{data.total ?? 0}</strong>
                </div>

                <div className="teacher-content-details">
                  <div>
                    <span className="status-dot published"></span>
                    <span>Published</span>
                    <strong>{data.published ?? 0}</strong>
                  </div>

                  <div>
                    <span className="status-dot draft"></span>
                    <span>Draft</span>
                    <strong>{data.draft ?? 0}</strong>
                  </div>

                  <div>
                    <span className="status-dot archived"></span>
                    <span>
                      {item.title === "Quizzes" ? "Closed" : "Archived"}
                    </span>
                    <strong>
                      {item.title === "Quizzes"
                        ? data.closed ?? 0
                        : data.archived ?? 0}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CENTERS */}
      <section className="teacher-dashboard-section">
        <div className="teacher-section-header">
          <div>
            <h2>My Centers</h2>
            <p>Centers you're currently teaching at.</p>
          </div>

          <span className="teacher-section-count">
            {dashboard?.centers?.length ?? 0} Centers
          </span>
        </div>

        {dashboard?.centers?.length > 0 ? (
          <div className="teacher-centers-grid">
            {dashboard.centers.map((item) => (
              <div
                className="teacher-center-card"
                key={item.relationshipId}
              >
                <div className="teacher-center-top">
                  {item.center?.logo ? (
                    <img
                      src={item.center.logo}
                      alt={item.center.name}
                    />
                  ) : (
                    <div className="teacher-center-placeholder">
                      <Building2 size={25} />
                    </div>
                  )}

                  <div>
                    <h3>{item.center?.name || "Center"}</h3>
                    <span>
                      Joined {formatDate(item.joinedAt)}
                    </span>
                  </div>
                </div>

                <div className="teacher-center-subjects">
                  <span>Teaching Subjects</span>

                  <div>
                    {(item.subjects || []).map((subject) => (
                      <span key={subject}>
                        {subject.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="teacher-empty-state">
            <Building2 size={30} />
            <h3>No centers yet</h3>
            <p>
              You don't have any active center relationships at the moment.
            </p>
          </div>
        )}
      </section>

      {/* BOTTOM GRID */}
      <div className="teacher-dashboard-bottom">

        {/* INVITATIONS */}
        <section className="teacher-dashboard-section">
          <div className="teacher-section-header">
            <div>
              <h2>Invitations</h2>
              <p>Your center invitation overview.</p>
            </div>
          </div>

          <div className="teacher-invitations-list">
            {invitationStats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className="teacher-invitation-item"
                  key={item.title}
                >
                  <div>
                    <Icon size={19} />
                    <span>{item.title}</span>
                  </div>

                  <strong>{item.value}</strong>
                </div>
              );
            })}

            <div className="teacher-invitations-total">
              <span>Total Invitations</span>
              <strong>
                {statistics?.invitations?.total ?? 0}
              </strong>
            </div>
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="teacher-dashboard-section">
          <div className="teacher-section-header">
            <div>
              <h2>Recent Activity</h2>
              <p>Your latest educational activities.</p>
            </div>
          </div>

          {dashboard?.recentActivity?.length > 0 ? (
            <div className="teacher-activity-list">
              {dashboard.recentActivity.map((activity) => (
                <div
                  className="teacher-activity-item"
                  key={`${activity.type}-${activity.id}`}
                >
                  <div className={`teacher-activity-icon ${activity.type}`}>
                    {activity.type === "lesson" && <BookOpen size={19} />}
                    {activity.type === "post" && <FileText size={19} />}
                    {activity.type === "quiz" && <ClipboardList size={19} />}
                  </div>

                  <div className="teacher-activity-info">
                    <h4>{activity.title}</h4>

                    <p>
                      {getActivityLabel(activity.type)}
                      {activity.subject
                        ? ` · ${activity.subject}`
                        : ""}
                      {activity.center?.name
                        ? ` · ${activity.center.name}`
                        : ""}
                    </p>
                  </div>

                  <div className="teacher-activity-meta">
                    <span className={`activity-status ${activity.status}`}>
                      {activity.status}
                    </span>

                    <small>{formatDate(activity.createdAt)}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="teacher-empty-state">
              <Clock size={28} />
              <h3>No recent activity</h3>
              <p>Your latest activities will appear here.</p>
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default TeacherDashboard;
