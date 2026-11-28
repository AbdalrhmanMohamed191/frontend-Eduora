
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Building2,
  CalendarDays,
  Check,
  X,
  Clock,
  RefreshCw,
  AlertCircle,
  BookOpen,
  MapPin,
  Mail
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherInvitations.css";

const FILTERS = [
  { label: "All Invitations", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Rejected", value: "rejected" },
  { label: "Expired", value: "expired" }
];

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

const getStatusClass = (status) => {
  const classes = {
    pending: "pending",
    accepted: "accepted",
    rejected: "rejected",
    expired: "expired",
    cancelled: "cancelled"
  };

  return classes[status] || "default";
};

const TeacherInvitations = () => {
  const [invitations, setInvitations] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchInvitations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/teacher-invitations/my-invitations"
      );

      const invitationList =
        response.data?.data?.invitations || [];

      setInvitations(invitationList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load invitations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  const handleRespond = async (invitationId, action) => {
    try {
      setProcessingId(invitationId);
      setError("");

      await api.patch(
        `/teacher-invitations/${invitationId}/respond`,
        { action }
      );

      await fetchInvitations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const filteredInvitations = useMemo(() => {
    if (activeFilter === "all") return invitations;

    return invitations.filter(
      (invitation) => invitation.status === activeFilter
    );
  }, [invitations, activeFilter]);

  const counts = useMemo(() => {
    return {
      all: invitations.length,
      pending: invitations.filter((item) => item.status === "pending").length,
      accepted: invitations.filter((item) => item.status === "accepted").length,
      rejected: invitations.filter((item) => item.status === "rejected").length,
      expired: invitations.filter((item) => item.status === "expired").length
    };
  }, [invitations]);

  return (
    <div className="teacher-invitations-page">
      <div className="teacher-invitations-header">
        <div>
          <span className="teacher-invitations-eyebrow">
            TEACHER WORKSPACE
          </span>

          <h1>Invitations</h1>

          <p>
            Manage invitations from tutoring centers and choose where
            you want to teach.
          </p>
        </div>

        <button
          className="teacher-invitations-refresh"
          onClick={fetchInvitations}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={17} className={loading ? "spinning" : ""} />
          Refresh
        </button>
      </div>

      <div className="teacher-invitations-summary">
        <div className="teacher-invitations-summary-icon">
          <Bell size={23} />
        </div>

        <div>
          <span>Total Invitations</span>
          <strong>{counts.all}</strong>
        </div>

        <div className="teacher-invitations-summary-divider" />

        <div>
          <span>Waiting for response</span>
          <strong>{counts.pending}</strong>
        </div>
      </div>

      {error && (
        <div className="teacher-invitations-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="teacher-invitations-filters">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            className={
              activeFilter === filter.value ? "active" : ""
            }
            onClick={() => setActiveFilter(filter.value)}
          >
            {filter.label}
            <span>{counts[filter.value] ?? 0}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="teacher-invitations-loading">
          <RefreshCw size={28} className="spinning" />
          <p>Loading invitations...</p>
        </div>
      ) : filteredInvitations.length === 0 ? (
        <div className="teacher-invitations-empty">
          <div className="teacher-invitations-empty-icon">
            <Mail size={30} />
          </div>

          <h3>
            {activeFilter === "all"
              ? "No invitations yet"
              : `No ${activeFilter} invitations`}
          </h3>

          <p>
            {activeFilter === "all"
              ? "When a center invites you to join its teaching team, the invitation will appear here."
              : "There are no invitations in this category right now."}
          </p>

          {activeFilter !== "all" && (
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
            >
              View all invitations
            </button>
          )}
        </div>
      ) : (
        <div className="teacher-invitations-list">
          {filteredInvitations.map((invitation) => {
            const center = invitation.center || {};
            const isPending = invitation.status === "pending";
            const isProcessing = processingId === invitation._id;

            return (
              <article
                className="teacher-invitation-card"
                key={invitation._id}
              >
                <div className="teacher-invitation-card-top">
                  <div className="teacher-invitation-center">
                    <div className="teacher-invitation-logo">
                      {center.logo ? (
                        <img
                          src={center.logo}
                          alt={center.name || "Center"}
                        />
                      ) : (
                        <Building2 size={25} />
                      )}
                    </div>

                    <div className="teacher-invitation-center-info">
                      <h3>{center.name || "Unknown Center"}</h3>

                      <span>
                        <Building2 size={14} />
                        Tutoring Center
                      </span>
                    </div>
                  </div>

                  <span
                    className={`teacher-invitation-status ${getStatusClass(
                      invitation.status
                    )}`}
                  >
                    {invitation.status}
                  </span>
                </div>

                {center.description && (
                  <p className="teacher-invitation-description">
                    {center.description}
                  </p>
                )}

                <div className="teacher-invitation-details">
                  <div>
                    <CalendarDays size={16} />
                    <span>
                      Invited on {formatDate(invitation.createdAt)}
                    </span>
                  </div>

                  <div>
                    <Clock size={16} />
                    <span>
                      Expires on {formatDate(invitation.expiresAt)}
                    </span>
                  </div>

                  {center.address?.city && (
                    <div>
                      <MapPin size={16} />
                      <span>
                        {center.address.city}
                        {center.address.area
                          ? `, ${center.address.area}`
                          : ""}
                      </span>
                    </div>
                  )}
                </div>

                <div className="teacher-invitation-subjects">
                  <div className="teacher-invitation-section-title">
                    <BookOpen size={16} />
                    <span>Requested Subjects</span>
                  </div>

                  <div className="teacher-invitation-subject-list">
                    {(invitation.subjects || []).map((subject) => (
                      <span key={subject}>{subject}</span>
                    ))}
                  </div>
                </div>

                {invitation.invitedBy?.fullName && (
                  <div className="teacher-invitation-invited-by">
                    Invited by{" "}
                    <strong>{invitation.invitedBy.fullName}</strong>
                  </div>
                )}

                {isPending && (
                  <div className="teacher-invitation-actions">
                    <button
                      type="button"
                      className="teacher-invitation-accept"
                      onClick={() =>
                        handleRespond(invitation._id, "accepted")
                      }
                      disabled={isProcessing}
                    >
                      <Check size={17} />
                      {isProcessing ? "Processing..." : "Accept Invitation"}
                    </button>

                    <button
                      type="button"
                      className="teacher-invitation-reject"
                      onClick={() =>
                        handleRespond(invitation._id, "rejected")
                      }
                      disabled={isProcessing}
                    >
                      <X size={17} />
                      Reject
                    </button>
                  </div>
                )}

                {invitation.status === "accepted" && (
                  <div className="teacher-invitation-result accepted-result">
                    <Check size={17} />
                    You are now a member of this center.
                  </div>
                )}

                {invitation.status === "rejected" && (
                  <div className="teacher-invitation-result rejected-result">
                    <X size={17} />
                    You rejected this invitation.
                  </div>
                )}

                {invitation.status === "expired" && (
                  <div className="teacher-invitation-result expired-result">
                    <Clock size={17} />
                    This invitation has expired.
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeacherInvitations;
