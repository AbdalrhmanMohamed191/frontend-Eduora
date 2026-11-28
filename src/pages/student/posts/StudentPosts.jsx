
import { useEffect, useState } from "react";
import {
  Bell,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  UserRound,
  Building2,
  BookOpen
} from "lucide-react";

import api from "../../../services/api";
import "./StudentPosts.css";

const subjects = [
  { value: "", label: "All Subjects" },
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const formatDate = (date) => {
  if (!date) return "Recently";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
};

const StudentPosts = () => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPosts: 0,
    limit: 10
  });

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/student-posts", {
        params: {
          page,
          limit: 10,
          subject,
          search: search.trim()
        }
      });

      const result = response.data.data;

      setPosts(result.posts || []);
      setPagination(
        result.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalPosts: 0,
          limit: 10
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong while loading posts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [page, subject, search]);

  const handleSubjectChange = (value) => {
    setSubject(value);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="student-posts-page">
      <div className="student-posts-header">
        <div>
          <span className="student-posts-eyebrow">
            STUDENT COMMUNITY
          </span>

          <h1>Posts & Announcements</h1>

          <p>
            Stay updated with announcements and posts from your teachers.
          </p>
        </div>

        <div className="student-posts-header-icon">
          <Bell size={28} />
        </div>
      </div>

      <div className="student-posts-toolbar">
        <div className="student-posts-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <select
          value={subject}
          onChange={(e) => handleSubjectChange(e.target.value)}
          className="student-posts-filter"
        >
          {subjects.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="student-posts-count">
        <span>
          {pagination.totalPosts} {pagination.totalPosts === 1 ? "Post" : "Posts"}
        </span>
      </div>

      {loading ? (
        <div className="student-posts-state">
          <RefreshCw className="student-posts-spinner" size={28} />
          <p>Loading posts...</p>
        </div>
      ) : error ? (
        <div className="student-posts-state student-posts-error">
          <p>{error}</p>

          <button onClick={fetchPosts}>
            Try Again
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="student-posts-state">
          <div className="student-posts-empty-icon">
            <Bell size={30} />
          </div>

          <h3>No Posts Found</h3>

          <p>
            There are no published posts available for you right now.
          </p>
        </div>
      ) : (
        <>
          <div className="student-posts-list">
            {posts.map((post) => (
              <article className="student-post-card" key={post._id}>
                <div className="student-post-card-top">
                  <div className="student-post-author">
                    <div className="student-post-avatar">
                      {post.teacher?.avatar ? (
                        <img
                          src={post.teacher.avatar}
                          alt={post.teacher.fullName || "Teacher"}
                        />
                      ) : (
                        <UserRound size={21} />
                      )}
                    </div>

                    <div>
                      <h3>
                        {post.teacher?.fullName || "Teacher"}
                      </h3>

                      <span>
                        <CalendarDays size={13} />
                        {formatDate(post.publishedAt || post.createdAt)}
                      </span>
                    </div>
                  </div>

                  {post.subject && (
                    <span className="student-post-subject">
                      {post.subject}
                    </span>
                  )}
                </div>

                <div className="student-post-content">
                  <h2>{post.title}</h2>
                  <p>{post.content}</p>
                </div>

                <div className="student-post-footer">
                  <span>
                    <Building2 size={15} />
                    {post.center?.name || "My Center"}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="student-posts-pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentPosts;
