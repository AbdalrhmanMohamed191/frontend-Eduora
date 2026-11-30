
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  Building2,
  UserRound,
  Edit3,
  Trash2,
  X,
  Save,
  Send,
  Archive,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  BookOpen,
  Clock3
} from "lucide-react";

import api from "../../../services/api";
import "./TeacherPosts.css";

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const EMPTY_FORM = {
  title: "",
  content: "",
  subject: "",
  status: "draft"
};

// Extract ID safely from different MongoDB response shapes
const getCenterId = (center) => {
  if (!center) return "";

  if (typeof center === "string") {
    return center;
  }

  return (
    center._id ||
    center.id ||
    center.centerId ||
    center.center?._id ||
    ""
  );
};

// Normalize CenterTeacher relationship into a normal center object
const normalizeCenters = (items) => {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      const center = item?.center || item;

      const centerId =
        center?._id ||
        center?.id ||
        item?.centerId ||
        "";

      if (!centerId) return null;

      return {
        ...center,
        _id: String(centerId),
        relationshipId: item?.relationshipId || item?._id || null,
        subjects: item?.subjects || center?.subjects || [],
        joinedAt: item?.joinedAt || null
      };
    })
    .filter(Boolean);
};

const TeacherPosts = () => {
  const [centers, setCenters] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState("personal");

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [centersLoading, setCentersLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });

  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const currentCenter = useMemo(
    () =>
      centers.find(
        (center) => String(getCenterId(center)) === String(selectedWorkspace)
      ),
    [centers, selectedWorkspace]
  );

  // =========================================
  // FETCH TEACHER CENTERS
  // =========================================
  const fetchCenters = useCallback(async () => {
    try {
      setCentersLoading(true);

      const response = await api.get("/teacher-dashboard/stats");

      const centersData = response.data?.data?.centers || [];

      // Important: CenterTeacher returns { center: {...}, subjects: [] }
      const normalizedCenters = normalizeCenters(centersData);

      setCenters(normalizedCenters);

      // console.log("Teacher Centers:", normalizedCenters);
    } catch (err) {
      // console.error("Fetch Teacher Centers Error:", err);
      setCenters([]);
    } finally {
      setCentersLoading(false);
    }
  }, []);

  // =========================================
  // FETCH POSTS
  // =========================================
  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10
      };

      if (selectedWorkspace === "personal") {
        params.scope = "personal";
      } else {
        const centerExists = centers.some(
          (center) =>
            String(getCenterId(center)) === String(selectedWorkspace)
        );

        if (!selectedWorkspace || !centerExists) {
          setPosts([]);
          setError("Please select a valid center.");
          return;
        }

        params.centerId = selectedWorkspace;
      }

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (subjectFilter !== "all") {
        params.subject = subjectFilter;
      }

      const response = await api.get("/teacher-posts/my-posts", {
        params
      });

      setPosts(response.data?.data?.posts || []);

      setPagination(
        response.data?.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1
        }
      );
    } catch (err) {
      console.error("Fetch Teacher Posts Error:", err);

      setPosts([]);
      setError(
        err.response?.data?.message ||
        "Failed to load your posts. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, selectedWorkspace, statusFilter, subjectFilter, centers]);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  useEffect(() => {
    // Wait until centers are loaded before fetching center posts
    if (selectedWorkspace !== "personal" && centersLoading) return;

    fetchPosts();
  }, [fetchPosts, centersLoading, selectedWorkspace]);

  useEffect(() => {
    setPage(1);
  }, [selectedWorkspace, statusFilter, subjectFilter]);

  // =========================================
  // WORKSPACE
  // =========================================
  const handleWorkspaceChange = (workspaceId) => {
    if (!workspaceId) {
      setError("Invalid workspace.");
      return;
    }

    setSelectedWorkspace(String(workspaceId));
    setPage(1);
    setError("");
  };

  // =========================================
  // FORM
  // =========================================
  const openCreateForm = () => {
    setEditingPost(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (post) => {
    setEditingPost(post);

    setForm({
      title: post.title || "",
      content: post.content || "",
      subject: post.subject || "",
      status: post.status || "draft"
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingPost(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // =========================================
  // CREATE / UPDATE POST
  // =========================================
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || form.title.trim().length < 3) {
      setError("Title must contain at least 3 characters.");
      return;
    }

    if (!form.content.trim()) {
      setError("Please enter the post content.");
      return;
    }

    if (form.content.trim().length > 10000) {
      setError("Post content cannot exceed 10000 characters.");
      return;
    }

    // Validate selected center before creating a center post
    if (!editingPost && selectedWorkspace !== "personal") {
      const selectedCenter = centers.find(
        (center) =>
          String(getCenterId(center)) === String(selectedWorkspace)
      );

      const centerId = getCenterId(selectedCenter);

      if (!centerId) {
        setError("Please select a valid center before creating the post.");
        return;
      }
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        subject: form.subject || null,
        status: form.status
      };

      if (editingPost) {
        await api.patch(
          `/teacher-posts/${editingPost._id}`,
          payload
        );
      } else if (selectedWorkspace === "personal") {
        await api.post("/teacher-posts/personal", payload);
      } else {
        const selectedCenter = centers.find(
          (center) =>
            String(getCenterId(center)) === String(selectedWorkspace)
        );

        const centerId = getCenterId(selectedCenter);

        if (!centerId) {
          throw new Error("Invalid center ID. Please select a center again.");
        }

        const endpoint = `/teacher-posts/${centerId}`;

        console.log("Creating teacher post:", {
          endpoint,
          centerId,
          workspace: selectedWorkspace
        });

        await api.post(endpoint, payload);
      }

      setShowForm(false);
      setEditingPost(null);
      setForm(EMPTY_FORM);
      setError("");

      await fetchPosts();
    } catch (err) {
      console.error("Save Teacher Post Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Failed to save post. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // DELETE POST
  // =========================================
  const handleDelete = async (post) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/teacher-posts/${post._id}`);

      if (posts.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchPosts();
      }
    } catch (err) {
      console.error("Delete Teacher Post Error:", err);

      window.alert(
        err.response?.data?.message ||
        "Failed to delete post."
      );
    }
  };

  // =========================================
  // CHANGE POST STATUS
  // =========================================
  const handleStatusChange = async (post, newStatus) => {
    try {
      await api.patch(`/teacher-posts/${post._id}`, {
        status: newStatus
      });

      await fetchPosts();
    } catch (err) {
      console.error("Update Post Status Error:", err);

      window.alert(
        err.response?.data?.message ||
        "Failed to update post status."
      );
    }
  };

  // =========================================
  // FILTER POSTS
  // =========================================
  const filteredPosts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return posts;

    return posts.filter((post) =>
      `${post.title} ${post.content} ${post.subject || ""}`
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [posts, search]);

  // =========================================
  // HELPERS
  // =========================================
  const getSubjectLabel = (subject) => {
    return (
      SUBJECTS.find((item) => item.value === subject)?.label ||
      "General"
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not published";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      draft: "Draft",
      published: "Published",
      archived: "Archived"
    };

    return labels[status] || status;
  };

  const getStatusIcon = (status) => {
    if (status === "published") return <Send size={13} />;
    if (status === "archived") return <Archive size={13} />;

    return <Clock3 size={13} />;
  };

  const goToPage = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);
  };

  const publishedCount = posts.filter(
    (post) => post.status === "published"
  ).length;

  const draftCount = posts.filter(
    (post) => post.status === "draft"
  ).length;

  // =========================================
  // RENDER
  // =========================================
  return (
    <div className="teacher-posts-page">

      {/* HEADER */}
      <div className="teacher-posts-header">
        <div>
          <div className="teacher-posts-breadcrumb">
            Teacher Workspace <span>/</span> Posts
          </div>

          <h1>Posts & Announcements</h1>

          <p>
            Share updates, announcements and useful information
            with your students.
          </p>
        </div>

        <button
          className="teacher-posts-create-btn"
          onClick={openCreateForm}
        >
          <Plus size={19} />
          <span>Create Post</span>
        </button>
      </div>

      {/* WORKSPACE SELECTOR */}
      <section className="teacher-posts-workspace-section">
        <div className="teacher-posts-section-heading">
          <div>
            <h3>Choose Workspace</h3>
            <p>Select where you want to manage your posts.</p>
          </div>
        </div>

        <div className="teacher-posts-workspaces">
          <button
            className={`teacher-posts-workspace-card ${
              selectedWorkspace === "personal" ? "active" : ""
            }`}
            onClick={() => handleWorkspaceChange("personal")}
          >
            <div className="teacher-posts-workspace-icon personal">
              <UserRound size={21} />
            </div>

            <div className="teacher-posts-workspace-info">
              <strong>Personal Workspace</strong>
              <span>Your personal posts and announcements</span>
            </div>

            <span className="teacher-posts-workspace-check">
              {selectedWorkspace === "personal" ? "✓" : ""}
            </span>
          </button>

          {centersLoading ? (
            <div className="teacher-posts-workspace-loading">
              Loading centers...
            </div>
          ) : centers.length === 0 ? (
            <div className="teacher-posts-workspace-loading">
              No active centers found.
            </div>
          ) : (
            centers.map((center) => {
              const centerId = getCenterId(center);

              return (
                <button
                  key={centerId}
                  className={`teacher-posts-workspace-card ${
                    selectedWorkspace === String(centerId) ? "active" : ""
                  }`}
                  onClick={() => handleWorkspaceChange(centerId)}
                >
                  <div className="teacher-posts-workspace-icon center">
                    {center.logo ? (
                      <img
                        src={center.logo}
                        alt={center.name || "Center"}
                      />
                    ) : (
                      <Building2 size={21} />
                    )}
                  </div>

                  <div className="teacher-posts-workspace-info">
                    <strong>{center.name || "Unnamed Center"}</strong>
                    <span>Center Workspace</span>
                  </div>

                  <span className="teacher-posts-workspace-check">
                    {selectedWorkspace === String(centerId) ? "✓" : ""}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* ACTIVE WORKSPACE */}
      <div className="teacher-posts-active-workspace">
        <div className="teacher-posts-active-icon">
          {selectedWorkspace === "personal" ? (
            <UserRound size={20} />
          ) : (
            <Building2 size={20} />
          )}
        </div>

        <div>
          <span>Currently managing</span>
          <strong>
            {selectedWorkspace === "personal"
              ? "Personal Workspace"
              : currentCenter?.name || "Center Workspace"}
          </strong>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="teacher-posts-stats">
        <div className="teacher-posts-stat-card">
          <div className="teacher-posts-stat-icon total">
            <FileText size={21} />
          </div>
          <div>
            <span>Total Posts</span>
            <strong>{pagination.total}</strong>
          </div>
        </div>

        <div className="teacher-posts-stat-card">
          <div className="teacher-posts-stat-icon published">
            <Send size={20} />
          </div>
          <div>
            <span>Published on Page</span>
            <strong>{publishedCount}</strong>
          </div>
        </div>

        <div className="teacher-posts-stat-card">
          <div className="teacher-posts-stat-icon draft">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Drafts on Page</span>
            <strong>{draftCount}</strong>
          </div>
        </div>
      </div>

      {/* POSTS SECTION */}
      <section className="teacher-posts-content-section">

        <div className="teacher-posts-content-heading">
          <div>
            <h2>Your Posts</h2>
            <p>
              Manage all your posts in the selected workspace.
            </p>
          </div>

          <button
            className="teacher-posts-refresh-btn"
            onClick={fetchPosts}
            disabled={loading}
            title="Refresh posts"
          >
            <RotateCcw size={17} />
          </button>
        </div>

        {/* FILTERS */}
        <div className="teacher-posts-filters">
          <div className="teacher-posts-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search posts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="teacher-posts-filter-select">
            <Filter size={16} />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="teacher-posts-filter-select">
            <BookOpen size={16} />

            <select
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
            >
              <option value="all">All Subjects</option>

              {SUBJECTS.map((subject) => (
                <option key={subject.value} value={subject.value}>
                  {subject.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ERROR */}
        {error && !showForm && (
          <div className="teacher-posts-error">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="teacher-posts-loading">
            <div className="teacher-posts-spinner" />
            <p>Loading your posts...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="teacher-posts-empty">
            <div className="teacher-posts-empty-icon">
              <FileText size={30} />
            </div>

            <h3>
              {search || statusFilter !== "all" || subjectFilter !== "all"
                ? "No matching posts"
                : "No posts yet"}
            </h3>

            <p>
              {search || statusFilter !== "all" || subjectFilter !== "all"
                ? "Try changing your search or filters."
                : "Create your first post and share something with your students."}
            </p>

            {!search &&
              statusFilter === "all" &&
              subjectFilter === "all" && (
                <button
                  className="teacher-posts-create-btn"
                  onClick={openCreateForm}
                >
                  <Plus size={18} />
                  Create Your First Post
                </button>
              )}
          </div>
        ) : (
          <>
            <div className="teacher-posts-list">
              {filteredPosts.map((post) => (
                <article
                  className="teacher-post-card"
                  key={post._id}
                >
                  <div className="teacher-post-card-main">
                    <div className="teacher-post-card-top">
                      <div className="teacher-post-card-tags">
                        <span className={`teacher-post-status ${post.status}`}>
                          {getStatusIcon(post.status)}
                          {getStatusLabel(post.status)}
                        </span>

                        <span className="teacher-post-subject">
                          {getSubjectLabel(post.subject)}
                        </span>
                      </div>

                      <span className="teacher-post-date">
                        <Clock3 size={14} />
                        {post.status === "published"
                          ? formatDate(post.publishedAt)
                          : formatDate(post.createdAt)}
                      </span>
                    </div>

                    <h3>{post.title}</h3>

                    <p className="teacher-post-description">
                      {post.content}
                    </p>

                    <div className="teacher-post-card-footer">
                      <span>
                        <BookOpen size={14} />
                        {getSubjectLabel(post.subject)}
                      </span>

                      {post.center?.name && (
                        <span>
                          <Building2 size={14} />
                          {post.center.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="teacher-post-card-actions">
                    <button
                      className="teacher-post-action edit"
                      onClick={() => openEditForm(post)}
                      title="Edit post"
                    >
                      <Edit3 size={17} />
                    </button>

                    {post.status === "draft" && (
                      <button
                        className="teacher-post-action publish"
                        onClick={() => handleStatusChange(post, "published")}
                        title="Publish post"
                      >
                        <Send size={17} />
                      </button>
                    )}

                    {post.status === "published" && (
                      <button
                        className="teacher-post-action archive"
                        onClick={() => handleStatusChange(post, "archived")}
                        title="Archive post"
                      >
                        <Archive size={17} />
                      </button>
                    )}

                    {post.status === "archived" && (
                      <button
                        className="teacher-post-action publish"
                        onClick={() => handleStatusChange(post, "published")}
                        title="Publish again"
                      >
                        <RotateCcw size={17} />
                      </button>
                    )}

                    <button
                      className="teacher-post-action delete"
                      onClick={() => handleDelete(post)}
                      title="Delete post"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* PAGINATION */}
            {pagination.totalPages > 1 && (
              <div className="teacher-posts-pagination">
                <span>
                  Page {page} of {pagination.totalPages}
                </span>

                <div>
                  <button
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() => goToPage(page + 1)}
                    disabled={page === pagination.totalPages}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div
          className="teacher-posts-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <div className="teacher-posts-modal">

            <div className="teacher-posts-modal-header">
              <div>
                <span>
                  {editingPost ? "EDIT POST" : "NEW ANNOUNCEMENT"}
                </span>

                <h2>
                  {editingPost ? "Edit Your Post" : "Create New Post"}
                </h2>

                <p>
                  {selectedWorkspace === "personal"
                    ? "Personal Workspace"
                    : currentCenter?.name || "Center Workspace"}
                </p>
              </div>

              <button
                className="teacher-posts-modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form
              className="teacher-posts-form"
              onSubmit={handleSubmit}
            >
              <div className="teacher-posts-form-group">
                <label htmlFor="post-title">Post Title</label>

                <input
                  id="post-title"
                  name="title"
                  type="text"
                  placeholder="Enter an interesting title..."
                  value={form.title}
                  onChange={handleFormChange}
                  maxLength={200}
                  required
                />

                <small>{form.title.length}/200 characters</small>
              </div>

              <div className="teacher-posts-form-group">
                <label htmlFor="post-subject">Subject</label>

                <select
                  id="post-subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleFormChange}
                >
                  <option value="">General Announcement</option>

                  {SUBJECTS.map((subject) => (
                    <option
                      key={subject.value}
                      value={subject.value}
                    >
                      {subject.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="teacher-posts-form-group">
                <label htmlFor="post-content">Post Content</label>

                <textarea
                  id="post-content"
                  name="content"
                  placeholder="Write your announcement or share useful information..."
                  value={form.content}
                  onChange={handleFormChange}
                  rows={7}
                  maxLength={10000}
                  required
                />

                <small>{form.content.length}/10000 characters</small>
              </div>

              <div className="teacher-posts-form-group">
                <label htmlFor="post-status">Publication Status</label>

                <select
                  id="post-status"
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Now</option>
                </select>
              </div>

              {error && (
                <div className="teacher-posts-error">
                  {error}
                </div>
              )}

              <div className="teacher-posts-form-actions">
                <button
                  type="button"
                  className="teacher-posts-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="teacher-posts-submit-btn"
                  disabled={saving}
                >
                  {saving ? (
                    "Saving..."
                  ) : form.status === "published" ? (
                    <>
                      <Send size={17} />
                      {editingPost ? "Update & Publish" : "Publish Post"}
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editingPost ? "Save Changes" : "Save Draft"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherPosts;
