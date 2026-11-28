
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  BookOpen,
  Search,
  CalendarDays,
  GraduationCap,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import api from "../../../services/api";

import "./TeacherCenters.css";

const TeacherCenters = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // ========================================
  // FETCH TEACHER CENTERS
  // ========================================

  const fetchCenters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teacher-dashboard/stats");

      setCenters(response.data.data?.centers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load your centers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  // ========================================
  // FILTER CENTERS
  // ========================================

  const filteredCenters = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return centers;

    return centers.filter((item) => {
      const centerName = item.center?.name?.toLowerCase() || "";

      const subjects = (item.subjects || [])
        .join(" ")
        .toLowerCase();

      return (
        centerName.includes(searchValue) ||
        subjects.includes(searchValue)
      );
    });
  }, [centers, search]);

  // ========================================
  // FORMAT DATE
  // ========================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <div className="teacher-centers-loading">
        <div className="teacher-centers-spinner"></div>
        <p>Loading your centers...</p>
      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <div className="teacher-centers-error">
        <AlertCircle size={35} />

        <h3>Something went wrong</h3>

        <p>{error}</p>

        <button onClick={fetchCenters}>
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  // ========================================
  // PAGE
  // ========================================

  return (
    <div className="teacher-centers-page">

      {/* PAGE HEADER */}

      <div className="teacher-centers-header">
        <div>
          <span className="teacher-centers-eyebrow">
            TEACHER WORKSPACE
          </span>

          <h1>My Centers</h1>

          <p>
            Manage and view all the centers you're currently teaching at.
          </p>
        </div>

        <button
          className="teacher-centers-refresh"
          onClick={fetchCenters}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}

      <div className="teacher-centers-summary">
        <div className="teacher-centers-summary-icon">
          <Building2 size={25} />
        </div>

        <div>
          <span>Active Centers</span>
          <h2>{centers.length}</h2>
        </div>
      </div>

      {/* SEARCH */}

      <div className="teacher-centers-toolbar">
        <div className="teacher-centers-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by center name or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="teacher-centers-results">
          {filteredCenters.length}{" "}
          {filteredCenters.length === 1 ? "Center" : "Centers"}
        </span>
      </div>

      {/* CENTERS GRID */}

      {filteredCenters.length > 0 ? (
        <div className="teacher-centers-grid">

          {filteredCenters.map((item) => {
            const center = item.center || {};

            return (
              <div
                className="teacher-center-item"
                key={item.relationshipId}
              >

                {/* CARD HEADER */}

                <div className="teacher-center-cover">
                  {center.coverImage ? (
                    <img
                      src={center.coverImage}
                      alt={center.name}
                    />
                  ) : (
                    <div className="teacher-center-cover-placeholder">
                      <Building2 size={35} />
                    </div>
                  )}

                  <span className="teacher-center-status">
                    Active
                  </span>
                </div>

                {/* CENTER INFO */}

                <div className="teacher-center-body">

                  <div className="teacher-center-identity">
                    {center.logo ? (
                      <img
                        src={center.logo}
                        alt={center.name}
                        className="teacher-center-logo"
                      />
                    ) : (
                      <div className="teacher-center-logo-placeholder">
                        <Building2 size={23} />
                      </div>
                    )}

                    <div>
                      <h3>{center.name || "Unnamed Center"}</h3>
                      <span>Teaching Center</span>
                    </div>
                  </div>

                  {/* SUBJECTS */}

                  <div className="teacher-center-subject-section">
                    <div className="teacher-center-section-label">
                      <BookOpen size={16} />
                      <span>My Subjects</span>
                    </div>

                    <div className="teacher-center-subject-list">
                      {item.subjects?.length > 0 ? (
                        item.subjects.map((subject) => (
                          <span key={subject}>
                            {subject.replace(/_/g, " ")}
                          </span>
                        ))
                      ) : (
                        <span className="teacher-center-no-subjects">
                          No subjects assigned
                        </span>
                      )}
                    </div>
                  </div>

                  {/* JOIN DATE */}

                  <div className="teacher-center-joined">
                    <CalendarDays size={16} />

                    <span>
                      Joined on {formatDate(item.joinedAt)}
                    </span>
                  </div>

                </div>
              </div>
            );
          })}

        </div>
      ) : (
        <div className="teacher-centers-empty">
          {centers.length === 0 ? (
            <>
              <div className="teacher-centers-empty-icon">
                <Building2 size={32} />
              </div>

              <h3>No centers yet</h3>

              <p>
                You haven't joined any centers yet.
                When a center adds you, it will appear here.
              </p>
            </>
          ) : (
            <>
              <div className="teacher-centers-empty-icon">
                <Search size={32} />
              </div>

              <h3>No results found</h3>

              <p>
                Try searching with another center name or subject.
              </p>

              <button onClick={() => setSearch("")}>
                Clear Search
              </button>
            </>
          )}
        </div>
      )}

    </div>
  );
};

export default TeacherCenters;
