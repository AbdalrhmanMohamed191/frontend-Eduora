
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Users,
  GraduationCap,
  BookOpen,
  FileText,
  ClipboardList,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  CalendarDays,
  Layers
} from "lucide-react";

import api from "../../../services/api";
import "./CenterReports.css";

const PERIODS = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
  { label: "All time", value: "all" }
];

const SUBJECT_LABELS = {
  chemistry: "Chemistry",
  mathematics: "Mathematics",
  arabic: "Arabic",
  biology: "Biology",
  physics: "Physics",
  english: "English",
  other: "Other"
};

const formatNumber = (value = 0) =>
  new Intl.NumberFormat("en-US").format(value || 0);

const CenterReports = () => {
  const [centers, setCenters] = useState([]);
  const [centerId, setCenterId] = useState("");
  const [period, setPeriod] = useState("30d");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCenters = useCallback(async () => {
    try {
      const response = await api.get("/centers/my-centers?page=1&limit=100");

      const data = response.data?.data;
      const list = Array.isArray(data)
        ? data
        : data?.centers || [];

      const approvedCenters = list.filter(
        (center) =>
          center.status === "approved" &&
          center.isActive !== false
      );

      setCenters(approvedCenters);

      if (approvedCenters.length) {
        setCenterId((current) =>
          approvedCenters.some((center) => center._id === current)
            ? current
            : approvedCenters[0]._id
        );
      } else {
        setCenterId("");
        setReport(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load centers."
      );
    }
  }, []);

  const loadReports = useCallback(async () => {
    if (!centerId) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/centers/${centerId}/reports?period=${period}`
      );

      setReport(response.data?.data || null);
    } catch (err) {
      setReport(null);
      setError(
        err.response?.data?.message || "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [centerId, period]);

  useEffect(() => {
    loadCenters();
  }, [loadCenters]);

  useEffect(() => {
    if (centerId) {
      loadReports();
    } else {
      setLoading(false);
    }
  }, [centerId, loadReports]);

  const overview = report?.overview;

  const activity = useMemo(() => {
    if (!report?.activity) return [];

    const types = [
      { key: "students", label: "Students" },
      { key: "teachers", label: "Teachers" },
      { key: "lessons", label: "Lessons" },
      { key: "posts", label: "Posts" },
      { key: "quizzes", label: "Quizzes" }
    ];

    const dates = new Set();

    types.forEach(({ key }) => {
      (report.activity[key] || []).forEach((item) => {
        dates.add(item._id);
      });
    });

    return Array.from(dates)
      .sort()
      .map((date) => {
        const row = { date };

        types.forEach(({ key }) => {
          const item = (report.activity[key] || []).find(
            (entry) => entry._id === date
          );

          row[key] = item?.count || 0;
        });

        return row;
      });
  }, [report]);

  const maxActivity = Math.max(
    1,
    ...activity.flatMap((item) => [
      item.students,
      item.teachers,
      item.lessons,
      item.posts,
      item.quizzes
    ])
  );

  const subjectData = report?.distribution?.teachersBySubject || [];
  const maxTeachers = Math.max(
    1,
    ...subjectData.map((item) => item.teacherCount)
  );

  const StatCard = ({ title, value, icon: Icon, description }) => (
    <div className="cr-stat-card">
      <div className="cr-stat-top">
        <span>{title}</span>
        <div className="cr-stat-icon">
          <Icon size={21} />
        </div>
      </div>

      <h2>{formatNumber(value)}</h2>
      <p>{description}</p>
    </div>
  );

  const ContentCard = ({ title, icon: Icon, data }) => (
    <div className="cr-content-card">
      <div className="cr-card-heading">
        <div className="cr-card-icon">
          <Icon size={20} />
        </div>
        <h3>{title}</h3>
      </div>

      <div className="cr-content-number">
        {formatNumber(data?.total)}
      </div>

      <div className="cr-status-list">
        <div>
          <span>Published</span>
          <strong>{formatNumber(data?.published)}</strong>
        </div>
        <div>
          <span>Draft</span>
          <strong>{formatNumber(data?.draft)}</strong>
        </div>
        {data?.archived !== undefined && (
          <div>
            <span>Archived</span>
            <strong>{formatNumber(data.archived)}</strong>
          </div>
        )}
        {data?.closed !== undefined && (
          <div>
            <span>Closed</span>
            <strong>{formatNumber(data.closed)}</strong>
          </div>
        )}
      </div>
    </div>
  );

  if (loading && !report && !centers.length) {
    return (
      <div className="cr-page">
        <div className="cr-loading">
          <RefreshCw className="cr-spin" size={28} />
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cr-page">
      <div className="cr-header">
        <div>
          <span className="cr-eyebrow">CENTER ANALYTICS</span>
          <h1>Reports & Analytics</h1>
          <p>Monitor your center's performance and activity.</p>
        </div>

        <button
          className="cr-refresh"
          onClick={loadReports}
          disabled={loading || !centerId}
        >
          <RefreshCw size={17} className={loading ? "cr-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="cr-filters">
        <div className="cr-filter-group">
          <label>SELECT CENTER</label>
          <select
            value={centerId}
            onChange={(e) => setCenterId(e.target.value)}
          >
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>

        <div className="cr-filter-group">
          <label>REPORT PERIOD</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            {PERIODS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="cr-error">
          <AlertCircle size={19} />
          {error}
          <button onClick={loadReports}>Try again</button>
        </div>
      )}

      {!centers.length && !error && (
        <div className="cr-empty">
          <Layers size={38} />
          <h3>No approved center found</h3>
          <p>You need an approved center to view its reports.</p>
        </div>
      )}

      {loading && report && (
        <div className="cr-updating">Updating reports...</div>
      )}

      {report && overview && (
        <>
          <div className="cr-center-info">
            <div>
              <span>REPORTING CENTER</span>
              <h2>{report.center?.name}</h2>
            </div>
            <div className="cr-period-badge">
              <CalendarDays size={16} />
              {PERIODS.find((item) => item.value === period)?.label}
            </div>
          </div>

          <section className="cr-section">
            <div className="cr-section-heading">
              <div>
                <h2>Overview</h2>
                <p>Your center at a glance</p>
              </div>
            </div>

            <div className="cr-stats-grid">
              <StatCard
                title="Total Teachers"
                value={overview.teachers?.total}
                icon={GraduationCap}
                description={`${formatNumber(overview.teachers?.active)} active teachers`}
              />

              <StatCard
                title="Total Students"
                value={overview.students?.total}
                icon={Users}
                description={`${formatNumber(overview.students?.active)} active students`}
              />

              <StatCard
                title="Subjects"
                value={overview.subjects?.total}
                icon={BookOpen}
                description="Available subjects"
              />

              <StatCard
                title="Total Lessons"
                value={overview.content?.lessons?.total}
                icon={FileText}
                description={`${formatNumber(overview.content?.lessons?.published)} published lessons`}
              />
            </div>
          </section>

          <section className="cr-section">
            <div className="cr-section-heading">
              <div>
                <h2>Content Statistics</h2>
                <p>Educational content created by your teachers</p>
              </div>
            </div>

            <div className="cr-content-grid">
              <ContentCard
                title="Lessons"
                icon={BookOpen}
                data={overview.content?.lessons}
              />

              <ContentCard
                title="Posts"
                icon={FileText}
                data={overview.content?.posts}
              />

              <ContentCard
                title="Quizzes"
                icon={ClipboardList}
                data={overview.content?.quizzes}
              />
            </div>
          </section>

          <section className="cr-section">
            <div className="cr-section-heading">
              <div>
                <h2>Teachers by Subject</h2>
                <p>Distribution of active teachers across subjects</p>
              </div>
            </div>

            <div className="cr-panel">
              {subjectData.length ? (
                subjectData.map((item) => (
                  <div className="cr-bar-row" key={item.subject}>
                    <div className="cr-bar-label">
                      <span>
                        {SUBJECT_LABELS[item.subject] || item.subject}
                      </span>
                      <strong>{formatNumber(item.teacherCount)}</strong>
                    </div>

                    <div className="cr-bar-track">
                      <div
                        className="cr-bar-fill"
                        style={{
                          width: `${(item.teacherCount / maxTeachers) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="cr-no-data">No teacher distribution data yet.</p>
              )}
            </div>
          </section>

          <section className="cr-section">
            <div className="cr-section-heading">
              <div>
                <h2>Activity Trends</h2>
                <p>Activity recorded during the selected period</p>
              </div>
              <div className="cr-trend-icon">
                <TrendingUp size={20} />
              </div>
            </div>

            <div className="cr-panel">
              {activity.length ? (
                <>
                  <div className="cr-activity-legend">
                    <span><i className="cr-dot cr-dot-students" /> Students</span>
                    <span><i className="cr-dot cr-dot-teachers" /> Teachers</span>
                    <span><i className="cr-dot cr-dot-lessons" /> Lessons</span>
                    <span><i className="cr-dot cr-dot-posts" /> Posts</span>
                    <span><i className="cr-dot cr-dot-quizzes" /> Quizzes</span>
                  </div>

                  <div className="cr-activity-list">
                    {activity.map((item) => (
                      <div className="cr-activity-row" key={item.date}>
                        <span className="cr-activity-date">{item.date}</span>

                        <div className="cr-activity-bars">
                          {[
                            ["students", "cr-dot-students"],
                            ["teachers", "cr-dot-teachers"],
                            ["lessons", "cr-dot-lessons"],
                            ["posts", "cr-dot-posts"],
                            ["quizzes", "cr-dot-quizzes"]
                          ].map(([key, color]) => (
                            <div
                              key={key}
                              className={`cr-activity-bar ${color}`}
                              style={{
                                width: `${item[key] ? Math.max(2, (item[key] / maxActivity) * 100) : 0}%`
                              }}
                              title={`${key}: ${item[key]}`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="cr-no-data">
                  No activity recorded during this period.
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default CenterReports;
