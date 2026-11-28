
import React, { useCallback, useEffect, useState } from "react";
import {
  Users,
  Building2,
  GraduationCap,
  BookOpen,
  FileQuestion,
  ClipboardList,
  TrendingUp,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  BarChart3,
  FileText,
  AlertCircle
} from "lucide-react";

import api from "../../../services/api";
import "./AdminReports.css";

const AdminReports = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/reports");

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to load reports."
        );
      }

      setReports(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while loading reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const formatNumber = (value) =>
    new Intl.NumberFormat("en-US").format(value || 0);

  const formatPercentage = (value) =>
    `${Number(value || 0).toFixed(1)}%`;

  const getRoleLabel = (role) => {
    const labels = {
      admin: "Admins",
      centerOwner: "Center Owners",
      teacher: "Teachers",
      student: "Students"
    };

    return labels[role] || role;
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "Pending",
      approved: "Approved",
      rejected: "Rejected",
      suspended: "Suspended",
      draft: "Draft",
      published: "Published",
      archived: "Archived",
      active: "Active"
    };

    return labels[status] || status;
  };

  const getMaxMonthlyUsers = () => {
    const months = reports?.users?.monthlyRegistrations || [];

    return Math.max(
      ...months.map((item) => item.users || 0),
      1
    );
  };

  const getTotalRoles = () => {
    const roles = reports?.users?.byRole || {};

    return Object.values(roles).reduce(
      (total, count) => total + count,
      0
    );
  };

  const getRolePercentage = (count) => {
    const total = getTotalRoles();

    if (!total) return 0;

    return (count / total) * 100;
  };

  const getPassRate = () => {
    const performance = reports?.quizPerformance || {};
    const total =
      (performance.passedAttempts || 0) +
      (performance.failedAttempts || 0);

    if (!total) return 0;

    return (performance.passedAttempts / total) * 100;
  };

  const renderStatusList = (statusObject = {}) => {
    const entries = Object.entries(statusObject);

    if (!entries.length) {
      return <p className="reports-empty">No data available</p>;
    }

    return (
      <div className="reports-status-list">
        {entries.map(([status, count]) => (
          <div className="reports-status-row" key={status}>
            <span className="reports-status-name">
              <span
                className={`reports-status-dot status-${status}`}
              />
              {getStatusLabel(status)}
            </span>

            <strong>{formatNumber(count)}</strong>
          </div>
        ))}
      </div>
    );
  };

  if (loading && !reports) {
    return (
      <div className="admin-reports-page">
        <div className="reports-loading">
          <RefreshCw className="reports-spin" size={28} />
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error && !reports) {
    return (
      <div className="admin-reports-page">
        <div className="reports-error">
          <AlertCircle size={35} />
          <h3>Unable to load reports</h3>
          <p>{error}</p>

          <button
            type="button"
            className="reports-primary-btn"
            onClick={fetchReports}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!reports) return null;

  const users = reports.users || {};
  const centers = reports.centers || {};
  const content = reports.content || {};
  const performance = reports.quizPerformance || {};

  const monthlyRegistrations = users.monthlyRegistrations || [];
  const roles = users.byRole || {};

  const mainStats = [
    {
      title: "Total Users",
      value: users.total,
      subtitle: `${formatNumber(users.active)} active users`,
      icon: Users,
      color: "purple"
    },
    {
      title: "Active Centers",
      value: centers.active,
      subtitle: `${formatNumber(centers.total)} total centers`,
      icon: Building2,
      color: "blue"
    },
    {
      title: "Teachers",
      value: roles.teacher,
      subtitle: "Registered teachers",
      icon: GraduationCap,
      color: "orange"
    },
    {
      title: "Students",
      value: roles.student,
      subtitle: "Registered students",
      icon: Users,
      color: "green"
    }
  ];

  const contentStats = [
    {
      title: "Posts",
      value: content.posts?.total,
      icon: FileText
    },
    {
      title: "Lessons",
      value: content.lessons?.total,
      icon: BookOpen
    },
    {
      title: "Questions",
      value: content.questions?.total,
      icon: FileQuestion
    },
    {
      title: "Quizzes",
      value: content.quizzes?.total,
      icon: ClipboardList
    }
  ];

  const maxMonthlyUsers = getMaxMonthlyUsers();

  return (
    <div className="admin-reports-page">

      {/* PAGE HEADER */}
      <div className="admin-page-heading reports-heading">
        <div>
          <span className="reports-eyebrow">ANALYTICS</span>
          <h1>Reports & Analytics</h1>
          <p>
            Track platform performance and monitor Eduora statistics.
          </p>
        </div>

        <button
          type="button"
          className="reports-refresh-btn"
          onClick={fetchReports}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "reports-spin" : ""}
          />
          Refresh Reports
        </button>
      </div>

      {error && (
        <div className="reports-inline-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* MAIN STATISTICS */}
      <section className="reports-stats-grid">
        {mainStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="reports-stat-card" key={stat.title}>
              <div className={`reports-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div className="reports-stat-info">
                <span>{stat.title}</span>
                <h2>{formatNumber(stat.value)}</h2>
                <small>{stat.subtitle}</small>
              </div>
            </div>
          );
        })}
      </section>

      {/* REGISTRATIONS + USERS */}
      <section className="reports-main-grid">

        {/* MONTHLY REGISTRATIONS */}
        <div className="reports-panel reports-registration-panel">
          <div className="reports-panel-header">
            <div>
              <h3>Monthly Registrations</h3>
              <p>New users registered over the last 12 months</p>
            </div>

            <div className="reports-panel-icon">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="reports-chart">
            {monthlyRegistrations.map((item, index) => {
              const height = Math.max(
                (item.users / maxMonthlyUsers) * 100,
                item.users > 0 ? 5 : 0
              );

              return (
                <div
                  className="reports-chart-column"
                  key={`${item.year}-${item.month}`}
                >
                  <div className="reports-chart-bar-area">
                    <span className="reports-chart-value">
                      {item.users || ""}
                    </span>

                    <div
                      className="reports-chart-bar"
                      style={{ height: `${height}%` }}
                      title={`${item.label}: ${item.users} users`}
                    />
                  </div>

                  <span className="reports-chart-label">
                    {item.label?.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="reports-chart-footer">
            <span>Last 12 months</span>
            <strong>
              {formatNumber(
                monthlyRegistrations.reduce(
                  (sum, item) => sum + (item.users || 0),
                  0
                )
              )}{" "}
              new users
            </strong>
          </div>
        </div>

        {/* USER DISTRIBUTION */}
        <div className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <h3>User Distribution</h3>
              <p>Users grouped by account type</p>
            </div>

            <div className="reports-panel-icon">
              <Users size={20} />
            </div>
          </div>

          <div className="reports-role-total">
            <strong>{formatNumber(users.total)}</strong>
            <span>Total registered users</span>
          </div>

          <div className="reports-role-list">
            {Object.entries(roles).map(([role, count]) => (
              <div className="reports-role-item" key={role}>
                <div className="reports-role-top">
                  <span>{getRoleLabel(role)}</span>
                  <strong>{formatNumber(count)}</strong>
                </div>

                <div className="reports-progress-track">
                  <div
                    className={`reports-progress-fill role-${role}`}
                    style={{
                      width: `${getRolePercentage(count)}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="reports-active-summary">
            <div>
              <CheckCircle2 size={17} />
              <span>Active</span>
              <strong>{formatNumber(users.active)}</strong>
            </div>

            <div>
              <XCircle size={17} />
              <span>Inactive</span>
              <strong>{formatNumber(users.inactive)}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* CENTERS + CONTENT */}
      <section className="reports-secondary-grid">

        {/* CENTERS */}
        <div className="reports-panel">
          <div className="reports-panel-header">
            <div>
              <h3>Centers Overview</h3>
              <p>Center approval and account status</p>
            </div>

            <div className="reports-panel-icon">
              <Building2 size={20} />
            </div>
          </div>

          <div className="reports-highlight-number">
            <strong>{formatNumber(centers.total)}</strong>
            <span>Total centers</span>
          </div>

          {renderStatusList(centers.byStatus)}
        </div>

        {/* CONTENT */}
        <div className="reports-panel reports-content-panel">
          <div className="reports-panel-header">
            <div>
              <h3>Educational Content</h3>
              <p>Content created across the platform</p>
            </div>

            <div className="reports-panel-icon">
              <BookOpen size={20} />
            </div>
          </div>

          <div className="reports-content-grid">
            {contentStats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className="reports-content-item"
                  key={item.title}
                >
                  <div className="reports-content-icon">
                    <Icon size={19} />
                  </div>

                  <span>{item.title}</span>
                  <strong>{formatNumber(item.value)}</strong>
                </div>
              );
            })}
          </div>

          <div className="reports-content-status">
            <h4>Content Status</h4>

            <div className="reports-content-status-grid">
              <div>
                <span>Posts</span>
                {renderStatusList(content.posts?.byStatus)}
              </div>

              <div>
                <span>Lessons</span>
                {renderStatusList(content.lessons?.byStatus)}
              </div>

              <div>
                <span>Questions</span>
                {renderStatusList(content.questions?.byStatus)}
              </div>

              <div>
                <span>Quizzes</span>
                {renderStatusList(content.quizzes?.byStatus)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUIZ PERFORMANCE */}
      <section className="reports-panel reports-performance-panel">
        <div className="reports-panel-header">
          <div>
            <h3>Quiz Performance</h3>
            <p>Student attempts and assessment results</p>
          </div>

          <div className="reports-panel-icon">
            <BarChart3 size={20} />
          </div>
        </div>

        <div className="reports-performance-grid">
          <div className="reports-performance-card">
            <div className="performance-icon purple">
              <ClipboardList size={21} />
            </div>
            <span>Total Attempts</span>
            <strong>{formatNumber(performance.totalAttempts)}</strong>
          </div>

          <div className="reports-performance-card">
            <div className="performance-icon green">
              <CheckCircle2 size={21} />
            </div>
            <span>Completed & Graded</span>
            <strong>
              {formatNumber(performance.completedAttempts)}
            </strong>
          </div>

          <div className="reports-performance-card">
            <div className="performance-icon orange">
              <Clock3 size={21} />
            </div>
            <span>Pending Grading</span>
            <strong>
              {formatNumber(performance.pendingGrading)}
            </strong>
          </div>

          <div className="reports-performance-card">
            <div className="performance-icon blue">
              <TrendingUp size={21} />
            </div>
            <span>Average Score</span>
            <strong>
              {formatPercentage(performance.averagePercentage)}
            </strong>
          </div>
        </div>

        <div className="reports-results-section">
          <div className="reports-result-item">
            <div className="reports-result-heading">
              <span>
                <CheckCircle2 size={17} />
                Passed Attempts
              </span>
              <strong>
                {formatNumber(performance.passedAttempts)}
              </strong>
            </div>

            <div className="reports-progress-track">
              <div
                className="reports-progress-fill result-pass"
                style={{ width: `${getPassRate()}%` }}
              />
            </div>
          </div>

          <div className="reports-result-item">
            <div className="reports-result-heading">
              <span>
                <XCircle size={17} />
                Failed Attempts
              </span>
              <strong>
                {formatNumber(performance.failedAttempts)}
              </strong>
            </div>

            <div className="reports-progress-track">
              <div
                className="reports-progress-fill result-fail"
                style={{ width: `${100 - getPassRate()}%` }}
              />
            </div>
          </div>
        </div>

        <div className="reports-pass-rate">
          <span>Overall pass rate</span>
          <strong>{formatPercentage(getPassRate())}</strong>
        </div>
      </section>

      <div className="reports-last-updated">
        Eduora Platform Analytics
      </div>
    </div>
  );
};

export default AdminReports;
