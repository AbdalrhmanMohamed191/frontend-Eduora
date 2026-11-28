
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Users,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserRound,
  Mail,
  ShieldCheck,
  ShieldOff
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../../services/api";
import "./AdminUsers.css";

const LIMIT = 10;

const ROLES = [
  { value: "", label: "All Roles" },
  { value: "admin", label: "Admin" },
  { value: "centerOwner", label: "Center Owner" },
  { value: "teacher", label: "Teacher" },
  { value: "student", label: "Student" }
];

const getUsersFromResponse = (response) => {
  const root = response?.data;
  const payload = root?.data || root;

  return {
    users: payload?.users || [],
    totalPages: payload?.totalPages || 1,
    totalUsers: payload?.totalUsers ?? payload?.total ?? 0
  };
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: LIMIT,
        search: search.trim()
      };

      if (role) params.role = role;
      if (status !== "") params.isActive = status;

      const response = await api.get("/admin/users", { params });
      const result = getUsersFromResponse(response);

      setUsers(result.users);
      setTotalPages(Math.max(1, result.totalPages));
      setTotalUsers(result.totalUsers);
    } catch (error) {
      console.error("Fetch users error:", error);
      toast.error(
        error.response?.data?.message || "Failed to load users."
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, role, status]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleRoleChange = (value) => {
    setRole(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = !user.isActive;

    try {
      setUpdatingId(user._id);

      await api.patch(`/admin/users/${user._id}/status`, {
        isActive: nextStatus
      });

      toast.success(
        nextStatus
          ? "User activated successfully."
          : "User deactivated successfully."
      );

      await fetchUsers();
    } catch (error) {
      console.error("Update user status error:", error);
      toast.error(
        error.response?.data?.message || "Failed to update user."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat("en", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(new Date(date));
  };

  const getInitials = (name) => {
    return name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";
  };

  return (
    <div className="admin-users-page">

      <div className="admin-users-heading">
        <div>
          <span className="admin-users-eyebrow">MANAGEMENT</span>
          <h2>Users Management</h2>
          <p>Manage all accounts registered on Eduora.</p>
        </div>

        <button
          type="button"
          className="admin-refresh-btn"
          onClick={fetchUsers}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="admin-users-summary">
        <div className="admin-users-summary-icon">
          <Users size={22} />
        </div>

        <div>
          <span>Total Registered Users</span>
          <h3>{totalUsers}</h3>
        </div>
      </div>

      <section className="admin-users-card">

        <div className="admin-users-toolbar">

          <div className="admin-users-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search by name or email..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
            />
          </div>

          <select
            value={role}
            onChange={(event) => handleRoleChange(event.target.value)}
            aria-label="Filter by role"
          >
            {ROLES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => handleStatusChange(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

        </div>

        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">

            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="admin-users-message">
                    <span className="spinner-border spinner-border-sm" />
                    <span>Loading users...</span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="admin-users-message">
                    <UserRound size={25} />
                    <span>No users found.</span>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id}>

                    <td>
                      <div className="admin-user-cell">
                        {user.avatar?.url ? (
                          <img
                            src={user.avatar.url}
                            alt={user.fullName}
                          />
                        ) : (
                          <div className="admin-user-avatar">
                            {getInitials(user.fullName)}
                          </div>
                        )}

                        <div>
                          <strong>{user.fullName}</strong>
                          <span>
                            <Mail size={12} />
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`admin-role-badge ${user.role}`}>
                        {user.role === "centerOwner"
                          ? "Center Owner"
                          : user.role}
                      </span>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      <span
                        className={`admin-status-badge ${
                          user.isActive ? "active" : "inactive"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={`admin-user-action ${
                          user.isActive ? "deactivate" : "activate"
                        }`}
                        onClick={() => handleToggleStatus(user)}
                        disabled={
                          updatingId === user._id ||
                          user.role === "admin"
                        }
                        title={
                          user.role === "admin"
                            ? "Admin accounts cannot be changed here"
                            : user.isActive
                              ? "Deactivate account"
                              : "Activate account"
                        }
                      >
                        {user.isActive ? (
                          <ShieldOff size={15} />
                        ) : (
                          <ShieldCheck size={15} />
                        )}

                        {updatingId === user._id
                          ? "Updating..."
                          : user.isActive
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        <div className="admin-users-pagination">
          <span>
            Page {page} of {totalPages}
          </span>

          <div>
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

      </section>
    </div>
  );
};

export default AdminUsers;
