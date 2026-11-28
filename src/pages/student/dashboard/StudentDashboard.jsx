
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BookOpen,
  ClipboardList,
  Building2,
  ArrowUpRight,
  PlayCircle,
  Bell,
  GraduationCap,
  Trophy,
  RefreshCw,
  UserRound
} from "lucide-react";

import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext/AuthContext";

import "./StudentDashboard.css";

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH STUDENT DASHBOARD
  // ========================================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student-dashboard");

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to load dashboard"
        );
      }

      setDashboard(response.data.data);
    } catch (err) {
      console.error("Student Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while loading your dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // ========================================
  // NAVIGATION
  // ========================================

  const handleOpenLesson = (lesson) => {
    navigate("/student/lessons", {
      state: {
        selectedLessonId: lesson._id
      }
    });
  };

  const handleLessonKeyDown = (event, lesson) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpenLesson(lesson);
    }
  };

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="student-dashboard-state">
        <div className="student-loader" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  // ========================================
  // ERROR
  // ========================================

  if (error) {
    return (
      <div className="student-dashboard-state">
        <div className="student-state-icon error">
          <RefreshCw size={30} />
        </div>

        <h3>Unable to load dashboard</h3>
        <p>{error}</p>

        <button
          className="student-retry-btn"
          onClick={fetchDashboard}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  const {
    student,
    statistics = {},
    centers = [],
    recentLessons = [],
    recentPosts = [],
    recentAttempts = []
  } = dashboard || {};

  const firstName =
    student?.fullName?.split(" ")[0] ||
    user?.fullName?.split(" ")[0] ||
    "Student";

  // ========================================
  // STATISTICS
  // ========================================

  const stats = [
    {
      title: "My Lessons",
      value: statistics.totalLessons ?? 0,
      description: "Published lessons",
      icon: BookOpen,
      color: "blue"
    },
    {
      title: "Available Quizzes",
      value: statistics.availableQuizzes ?? 0,
      description: "Ready to take",
      icon: ClipboardList,
      color: "purple"
    },
    {
      title: "My Centers",
      value: statistics.totalCenters ?? 0,
      description: "Active enrollments",
      icon: Building2,
      color: "green"
    },
    {
      title: "Completed Attempts",
      value: statistics.completedAttempts ?? 0,
      description: `From ${statistics.totalAttempts ?? 0} attempts`,
      icon: Trophy,
      color: "orange"
    }
  ];

  // ========================================
  // DATE FORMAT
  // ========================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const getTeacherName = (teacher) => {
    if (!teacher) return "Teacher";
    return teacher.fullName || "Teacher";
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="student-dashboard">

      {/* PAGE HEADER */}

      <div className="student-welcome">
        <div>
          <span className="student-eyebrow">
            STUDENT PORTAL
          </span>

          <h1>Welcome back, {firstName}!</h1>

          <p>
            Keep learning, stay focused, and make today count.
          </p>
        </div>

        <div className="welcome-icon">
          {student?.avatar ? (
            <img
              src={student.avatar}
              alt={student.fullName}
            />
          ) : (
            <GraduationCap size={38} />
          )}
        </div>
      </div>

      {/* STATISTICS */}

      <div className="student-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              className="student-stat-card"
              key={stat.title}
            >
              <div className={`student-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div className="student-stat-info">
                <span>{stat.title}</span>
                <h2>{stat.value}</h2>
                <small>{stat.description}</small>
              </div>

              <ArrowUpRight
                className="stat-arrow"
                size={19}
              />
            </div>
          );
        })}
      </div>

      {/* MAIN CONTENT */}

      <div className="student-dashboard-grid">

        {/* RECENT LESSONS */}

        <section className="student-panel lessons-panel">
          <div className="student-panel-header">
            <div>
              <h3>Latest Lessons</h3>
              <p>Recently published lessons</p>
            </div>

            <button
              className="student-text-btn"
              onClick={() => navigate("/student/lessons")}
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="student-lessons-list">
            {recentLessons.length > 0 ? (
              recentLessons.map((lesson) => (
                <div
                  className="student-lesson-item clickable"
                  key={lesson._id}
                  onClick={() => handleOpenLesson(lesson)}
                  onKeyDown={(event) =>
                    handleLessonKeyDown(event, lesson)
                  }
                  role="button"
                  tabIndex={0}
                  aria-label={`Open lesson ${lesson.title}`}
                >
                  <div className="lesson-icon blue">
                    <BookOpen size={21} />
                  </div>

                  <div className="lesson-details">
                    <h4>{lesson.title}</h4>

                    <div className="lesson-meta">
                      <span>
                        {lesson.subject || "General"}
                      </span>

                      <span>•</span>

                      <span>
                        {getTeacherName(lesson.teacher)}
                      </span>
                    </div>

                    <small>
                      {lesson.center?.name || "Independent lesson"}
                      {" · "}
                      {formatDate(
                        lesson.publishedAt || lesson.createdAt
                      )}
                    </small>
                  </div>

                  <div className="lesson-play-btn">
                    <PlayCircle size={23} />
                  </div>
                </div>
              ))
            ) : (
              <div className="student-empty-state">
                <BookOpen size={28} />
                <p>No lessons available yet.</p>
              </div>
            )}
          </div>
        </section>

        {/* CENTERS */}

        <section className="student-panel quizzes-panel">
          <div className="student-panel-header">
            <div>
              <h3>My Centers</h3>
              <p>Your active learning centers</p>
            </div>

            <Building2 size={21} />
          </div>

          <div className="student-quizzes-list">
            {centers.length > 0 ? (
              centers.map((item) => (
                <div
                  className="student-quiz-item"
                  key={item.enrollmentId}
                >
                  <div className="quiz-icon">
                    {item.center?.logo ? (
                      <img
                        src={item.center.logo}
                        alt={item.center.name}
                      />
                    ) : (
                      <Building2 size={21} />
                    )}
                  </div>

                  <div className="quiz-details">
                    <h4>{item.center?.name}</h4>

                    <span>
                      Joined {formatDate(item.enrolledAt)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="student-empty-state">
                <Building2 size={28} />
                <p>
                  You are not enrolled in a center yet.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* RECENT POSTS */}

        <section className="student-panel announcements-panel">
          <div className="student-panel-header">
            <div>
              <h3>Recent Announcements</h3>
              <p>Latest updates from your teachers</p>
            </div>

            <Bell size={21} />
          </div>

          <div className="student-announcements-list">
            {recentPosts.length > 0 ? (
              recentPosts.map((post) => (
                <div
                  className="student-announcement"
                  key={post._id}
                >
                  <div className="announcement-dot" />

                  <div>
                    <h4>{post.title}</h4>

                    <p>
                      {post.content
                        ? post.content.slice(0, 150)
                        : "No description available."}

                      {post.content?.length > 150 ? "..." : ""}
                    </p>

                    <small>
                      {getTeacherName(post.teacher)}
                      {" · "}
                      {formatDate(
                        post.publishedAt || post.createdAt
                      )}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <div className="student-empty-state">
                <Bell size={28} />
                <p>No announcements yet.</p>
              </div>
            )}
          </div>
        </section>

        {/* RECENT QUIZ ATTEMPTS */}

        <section className="student-panel performance-panel">
          <div className="student-panel-header">
            <div>
              <h3>Recent Quiz Attempts</h3>
              <p>Your latest quiz activity</p>
            </div>

            <ClipboardList size={21} />
          </div>

          <div className="student-announcements-list">
            {recentAttempts.length > 0 ? (
              recentAttempts.map((attempt) => (
                <div
                  className="student-announcement"
                  key={attempt._id}
                >
                  <div className="announcement-dot" />

                  <div>
                    <h4>
                      {attempt.quiz?.title || "Quiz"}
                    </h4>

                    <p>
                      {attempt.status === "submitted"
                        ? "Submitted"
                        : attempt.status === "expired"
                        ? "Expired"
                        : attempt.status}
                      {" · "}
                      Attempt #{attempt.attemptNumber}
                    </p>

                    {attempt.percentage != null && (
                      <small>
                        Score: {attempt.percentage}%
                      </small>
                    )}

                    <small>
                      {attempt.center?.name || "Center"}
                      {" · "}
                      {formatDate(
                        attempt.submittedAt || attempt.startedAt
                      )}
                    </small>
                  </div>
                </div>
              ))
            ) : (
              <div className="student-empty-state">
                <ClipboardList size={28} />
                <p>
                  You haven't attempted any quizzes yet.
                </p>
              </div>
            )}
          </div>
        </section>

      </div>
    </div>
  );
};

export default StudentDashboard;
