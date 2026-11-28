
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  MapPin,
  BookOpen,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  GraduationCap,
  Building2,
  RefreshCw,
} from "lucide-react";

import api from "../../../services/api";
import "./StudentCenters.css";

const SUBJECTS = [
  "All Subjects",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Arabic",
  "English",
];

const getMessage = (error) =>
  error.response?.data?.message || "Something went wrong. Please try again.";

const getImageUrl = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;
  return image.url || "";
};

const StudentCenters = () => {
  const [activeTab, setActiveTab] = useState("discover");

  const [centers, setCenters] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [requests, setRequests] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All Subjects");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const subjectQuery =
      subject === "All Subjects" ? "" : subject;

    const results = await Promise.allSettled([
      api.get("/centers/discover", {
        params: {
          search,
          subject: subjectQuery,
          page,
          limit: 12,
        },
      }),
      api.get("/centers/my-enrollments"),
      api.get("/center-join-requests/my-requests"),
    ]);

    if (results[0].status === "fulfilled") {
      const response = results[0].value.data;
      setCenters(response?.data?.centers || []);
      setPagination(
        response?.data?.pagination || {
          page: 1,
          totalPages: 1,
          total: 0,
        }
      );
    } else {
      setCenters([]);
      setError(getMessage(results[0].reason));
    }

    if (results[1].status === "fulfilled") {
      const response = results[1].value.data;
      setEnrollments(response?.data?.centers || []);
    }

    if (results[2].status === "fulfilled") {
      const response = results[2].value.data;
      setRequests(response?.data?.requests || []);
    }

    setLoading(false);
  }, [search, subject, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const enrolledCenterIds = enrollments
    .map((item) => item.center?._id)
    .filter(Boolean);

  const pendingCenterIds = requests
    .filter((request) => request.status === "pending")
    .map((request) => request.center?._id)
    .filter(Boolean);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleJoin = async (centerId) => {
    setActionLoading(centerId);
    setError("");
    setSuccess("");

    try {
      await api.post(`/center-join-requests/${centerId}`);
      setSuccess("Your join request has been sent successfully.");
      await loadData();
    } catch (err) {
      setError(getMessage(err));
    } finally {
      setActionLoading("");
    }
  };

  const handleCancelRequest = async (requestId) => {
    setActionLoading(requestId);
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/center-join-requests/${requestId}/cancel`
      );
      setSuccess("Your request has been cancelled.");
      await loadData();
    } catch (err) {
      setError(getMessage(err));
    } finally {
      setActionLoading("");
    }
  };

  const myCenters = enrollments
    .map((item) => ({
      ...item.center,
      enrolledAt: item.enrolledAt,
    }))
    .filter((center) => center?._id);

  const discoverCenters = centers.filter(
    (center) => !enrolledCenterIds.includes(center._id)
  );

  const getStatusClass = (status) => {
    switch (status) {
      case "approved":
        return "status-approved";
      case "rejected":
        return "status-rejected";
      case "cancelled":
        return "status-cancelled";
      default:
        return "status-pending";
    }
  };

  const renderCenterCard = (center, type = "discover") => {
    const image = getImageUrl(center.logo || center.coverImage);
    const isPending = pendingCenterIds.includes(center._id);
    const isLoading = actionLoading === center._id;

    return (
      <article className="student-center-card" key={center._id}>
        <div className="student-center-image">
          {image ? (
            <img src={image} alt={center.name} />
          ) : (
            <div className="center-image-placeholder">
              <Building2 size={38} />
            </div>
          )}

          {type === "my" && (
            <span className="center-active-badge">
              <CheckCircle2 size={13} />
              Enrolled
            </span>
          )}
        </div>

        <div className="student-center-content">
          <h3>{center.name}</h3>

          <p className="center-location">
            <MapPin size={15} />
            {[
              center.address?.city,
              center.address?.area,
            ]
              .filter(Boolean)
              .join(", ") || "Location not specified"}
          </p>

          <p className="center-description">
            {center.description ||
              "Discover this center and explore its educational programs."}
          </p>

          <div className="center-subjects">
            {(center.subjects || []).slice(0, 3).map((item, index) => (
              <span key={`${item}-${index}`}>
                {typeof item === "string" ? item : item.name}
              </span>
            ))}
            {(center.subjects || []).length > 3 && (
              <span>+{center.subjects.length - 3}</span>
            )}
          </div>

          <div className="center-card-footer">
            {type === "my" ? (
              <span className="center-enrolled-text">
                <GraduationCap size={16} />
                You're enrolled
              </span>
            ) : isPending ? (
              <button className="center-pending-button" disabled>
                <Clock size={15} />
                Request Pending
              </button>
            ) : (
              <button
                className="center-join-button"
                onClick={() => handleJoin(center._id)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <span>Request to Join</span>
                )}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  const renderRequests = () => {
    if (!requests.length) {
      return (
        <div className="centers-empty">
          <Clock size={42} />
          <h3>No join requests yet</h3>
          <p>Your center join requests will appear here.</p>
          <button onClick={() => setActiveTab("discover")}>
            Discover Centers
          </button>
        </div>
      );
    }

    return (
      <div className="center-requests-list">
        {requests.map((request) => (
          <div className="center-request-card" key={request._id}>
            <div className="request-center-info">
              <div className="request-center-avatar">
                {getImageUrl(request.center?.logo) ? (
                  <img
                    src={getImageUrl(request.center.logo)}
                    alt={request.center?.name}
                  />
                ) : (
                  <Building2 size={23} />
                )}
              </div>

              <div>
                <h3>{request.center?.name || "Unknown Center"}</h3>
                <p>
                  Requested on{" "}
                  {request.requestedAt
                    ? new Date(request.requestedAt).toLocaleDateString()
                    : "—"}
                </p>
              </div>
            </div>

            <div className="request-actions">
              <span
                className={`request-status ${getStatusClass(
                  request.status
                )}`}
              >
                {request.status}
              </span>

              {request.status === "pending" && (
                <button
                  className="cancel-request-button"
                  onClick={() => handleCancelRequest(request._id)}
                  disabled={actionLoading === request._id}
                >
                  {actionLoading === request._id ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <>
                      <X size={15} />
                      Cancel
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="student-centers-page">
      <div className="centers-page-header">
        <div>
          <span className="centers-eyebrow">
            YOUR LEARNING JOURNEY
          </span>
          <h1>Learning Centers</h1>
          <p>
            Find the right learning center and take your education
            to the next level.
          </p>
        </div>

        <div className="centers-header-icon">
          <GraduationCap size={36} />
        </div>
      </div>

      <div className="centers-stats">
        <div className="center-stat-card">
          <div className="center-stat-icon purple">
            <Building2 size={21} />
          </div>
          <div>
            <strong>{myCenters.length}</strong>
            <span>My Centers</span>
          </div>
        </div>

        <div className="center-stat-card">
          <div className="center-stat-icon blue">
            <Search size={21} />
          </div>
          <div>
            <strong>{pagination.total || centers.length}</strong>
            <span>Available Centers</span>
          </div>
        </div>

        <div className="center-stat-card">
          <div className="center-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <strong>
              {requests.filter((item) => item.status === "pending").length}
            </strong>
            <span>Pending Requests</span>
          </div>
        </div>
      </div>

      <div className="centers-tabs">
        <button
          className={activeTab === "discover" ? "active" : ""}
          onClick={() => setActiveTab("discover")}
        >
          <Search size={17} />
          Discover Centers
        </button>

        <button
          className={activeTab === "my" ? "active" : ""}
          onClick={() => setActiveTab("my")}
        >
          <Building2 size={17} />
          My Centers
          <span>{myCenters.length}</span>
        </button>

        <button
          className={activeTab === "requests" ? "active" : ""}
          onClick={() => setActiveTab("requests")}
        >
          <Clock size={17} />
          Join Requests
          <span>
            {requests.filter((item) => item.status === "pending").length}
          </span>
        </button>
      </div>

      {success && (
        <div className="centers-alert success-alert">
          <CheckCircle2 size={18} />
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="centers-alert error-alert">
          <XCircle size={18} />
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {activeTab === "discover" && (
        <>
          <form className="centers-filters" onSubmit={handleSearch}>
            <div className="centers-search-input">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search by center name..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>

            <select
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                setPage(1);
              }}
            >
              {SUBJECTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button type="submit" className="filter-search-button">
              Search
            </button>
          </form>

          <div className="centers-section-heading">
            <div>
              <h2>Explore Centers</h2>
              <p>Find a center that matches your learning goals.</p>
            </div>

            <button
              className="refresh-centers-button"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="centers-loading">
              <Loader2 size={30} className="spin" />
              <p>Loading centers...</p>
            </div>
          ) : discoverCenters.length ? (
            <>
              <div className="student-centers-grid">
                {discoverCenters.map((center) =>
                  renderCenterCard(center, "discover")
                )}
              </div>

              {pagination.totalPages > 1 && (
                <div className="centers-pagination">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                  >
                    Previous
                  </button>

                  <span>
                    Page {pagination.page || page} of {pagination.totalPages}
                  </span>

                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="centers-empty">
              <Search size={42} />
              <h3>No centers found</h3>
              <p>Try changing your search or selected subject.</p>
            </div>
          )}
        </>
      )}

      {activeTab === "my" && (
        <>
          <div className="centers-section-heading">
            <div>
              <h2>My Learning Centers</h2>
              <p>All centers you are currently enrolled in.</p>
            </div>
          </div>

          {loading ? (
            <div className="centers-loading">
              <Loader2 size={30} className="spin" />
              <p>Loading your centers...</p>
            </div>
          ) : myCenters.length ? (
            <div className="student-centers-grid">
              {myCenters.map((center) => renderCenterCard(center, "my"))}
            </div>
          ) : (
            <div className="centers-empty">
              <Building2 size={42} />
              <h3>You haven't joined any center yet</h3>
              <p>Explore available centers and send your first join request.</p>
              <button onClick={() => setActiveTab("discover")}>
                Explore Centers
              </button>
            </div>
          )}
        </>
      )}

      {activeTab === "requests" && (
        <>
          <div className="centers-section-heading">
            <div>
              <h2>My Join Requests</h2>
              <p>Track the status of your center applications.</p>
            </div>
          </div>

          {loading ? (
            <div className="centers-loading">
              <Loader2 size={30} className="spin" />
              <p>Loading requests...</p>
            </div>
          ) : (
            renderRequests()
          )}
        </>
      )}
    </div>
  );
};

export default StudentCenters;
