
// import { useCallback, useEffect, useState } from "react";
// import {
//   Search,
//   RefreshCw,
//   GraduationCap,
//   Mail,
//   Phone,
//   CalendarDays,
//   Eye,
//   UserCheck,
//   UserX,
//   X
// } from "lucide-react";
// import toast from "react-hot-toast";

// import api from "../../../services/api";
// import "./AdminTeachers.css";

// const LIMIT = 10;

// const AdminTeachers = () => {
//   const [teachers, setTeachers] = useState([]);
//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalTeachers, setTotalTeachers] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [updatingId, setUpdatingId] = useState(null);
//   const [selectedTeacher, setSelectedTeacher] = useState(null);

//   // ==============================
//   // FETCH TEACHERS
//   // ==============================
//   const fetchTeachers = useCallback(async () => {
//     try {
//       setLoading(true);

//       const params = {
//         page,
//         limit: LIMIT
//       };

//       if (search.trim()) {
//         params.search = search.trim();
//       }

//       if (status !== "") {
//         params.isActive = status;
//       }

//       const response = await api.get("/admin/teachers", {
//         params
//       });

//       const payload = response.data.data;

//       setTeachers(payload?.teachers || []);
//       setTotalPages(payload?.pagination?.totalPages || 1);
//       setTotalTeachers(payload?.pagination?.totalTeachers || 0);
//     } catch (error) {
//       console.error("Fetch Teachers Error:", error);

//       toast.error(
//         error.response?.data?.message ||
//         "Failed to load teachers"
//       );

//       setTeachers([]);
//       setTotalPages(1);
//       setTotalTeachers(0);
//     } finally {
//       setLoading(false);
//     }
//   }, [page, search, status]);

//   useEffect(() => {
//     fetchTeachers();
//   }, [fetchTeachers]);

//   // ==============================
//   // UPDATE TEACHER STATUS
//   // ==============================
//   const updateTeacherStatus = async (teacher) => {
//     const nextStatus = !teacher.isActive;

//     try {
//       setUpdatingId(teacher._id);

//       await api.patch(
//         `/admin/users/${teacher._id}/status`,
//         {
//           isActive: nextStatus
//         }
//       );

//       toast.success(
//         nextStatus
//           ? "Teacher activated successfully"
//           : "Teacher deactivated successfully"
//       );

//       if (selectedTeacher?._id === teacher._id) {
//         setSelectedTeacher((current) =>
//           current
//             ? { ...current, isActive: nextStatus }
//             : null
//         );
//       }

//       await fetchTeachers();
//     } catch (error) {
//       console.error("Update Teacher Status Error:", error);

//       toast.error(
//         error.response?.data?.message ||
//         "Failed to update teacher status"
//       );
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   // ==============================
//   // HELPERS
//   // ==============================
//   const formatDate = (date) => {
//     if (!date) return "—";

//     const parsed = new Date(date);

//     if (Number.isNaN(parsed.getTime())) {
//       return "—";
//     }

//     return parsed.toLocaleDateString("en-US", {
//       year: "numeric",
//       month: "short",
//       day: "numeric"
//     });
//   };

//   const getInitials = (name = "") => {
//     return name
//       .split(" ")
//       .filter(Boolean)
//       .slice(0, 2)
//       .map((part) => part[0])
//       .join("")
//       .toUpperCase();
//   };

//   const handleSearch = (value) => {
//     setSearch(value);
//     setPage(1);
//   };

//   const handleStatus = (value) => {
//     setStatus(value);
//     setPage(1);
//   };

//   // ==============================
//   // RENDER
//   // ==============================
//   return (
//     <div className="admin-teachers-page">

//       {/* HEADER */}
//       <div className="admin-teachers-heading">
//         <div>
//           <span className="admin-teachers-eyebrow">
//             MANAGEMENT
//           </span>

//           <h1>Teachers</h1>

//           <p>
//             View and manage teachers registered on Eduora.
//           </p>
//         </div>

//         <button
//           className="teachers-refresh-btn"
//           onClick={fetchTeachers}
//           disabled={loading}
//         >
//           <RefreshCw
//             size={17}
//             className={loading ? "teachers-spin" : ""}
//           />
//           Refresh
//         </button>
//       </div>

//       {/* SUMMARY */}
//       <div className="teachers-summary">

//         <div className="teachers-summary-card">
//           <div className="teachers-summary-icon">
//             <GraduationCap size={22} />
//           </div>

//           <div>
//             <span>Total Teachers</span>
//             <h3>{totalTeachers}</h3>
//           </div>
//         </div>

//         <div className="teachers-summary-card">
//           <div className="teachers-summary-icon active">
//             <UserCheck size={21} />
//           </div>

//           <div>
//             <span>Active On This Page</span>
//             <h3>
//               {teachers.filter((teacher) => teacher.isActive).length}
//             </h3>
//           </div>
//         </div>

//       </div>

//       {/* FILTERS */}
//       <div className="teachers-toolbar">

//         <div className="teachers-search">
//           <Search size={18} />

//           <input
//             type="text"
//             placeholder="Search by teacher name or email..."
//             value={search}
//             onChange={(e) => handleSearch(e.target.value)}
//           />
//         </div>

//         <select
//           value={status}
//           onChange={(e) => handleStatus(e.target.value)}
//         >
//           <option value="">All Teachers</option>
//           <option value="true">Active</option>
//           <option value="false">Inactive</option>
//         </select>

//       </div>

//       {/* TABLE */}
//       <div className="teachers-table-card">

//         <div className="teachers-table-header">
//           <div>
//             <h3>All Teachers</h3>
//             <p>Manage teacher accounts and information.</p>
//           </div>

//           <span>{totalTeachers} Teachers</span>
//         </div>

//         {loading ? (
//           <div className="teachers-state">
//             <div className="spinner-border text-primary" />
//             <p>Loading teachers...</p>
//           </div>
//         ) : teachers.length === 0 ? (
//           <div className="teachers-state">
//             <GraduationCap size={40} />
//             <h4>No teachers found</h4>
//             <p>
//               There are no teachers matching your search.
//             </p>
//           </div>
//         ) : (
//           <div className="table-responsive">

//             <table className="teachers-table">

//               <thead>
//                 <tr>
//                   <th>Teacher</th>
//                   <th>Phone</th>
//                   <th>Joined</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {teachers.map((teacher) => (
//                   <tr key={teacher._id}>

//                     <td>
//                       <div className="teacher-info">

//                         <div className="teacher-avatar">
//                           {teacher.avatar?.url ? (
//                             <img
//                               src={teacher.avatar.url}
//                               alt={teacher.fullName}
//                             />
//                           ) : (
//                             getInitials(teacher.fullName)
//                           )}
//                         </div>

//                         <div>
//                           <strong>{teacher.fullName}</strong>
//                           <small>{teacher.email}</small>
//                         </div>

//                       </div>
//                     </td>

//                     <td>
//                       <div className="teacher-phone">
//                         <Phone size={14} />
//                         {teacher.phone || "—"}
//                       </div>
//                     </td>

//                     <td>
//                       <div className="teacher-date">
//                         <CalendarDays size={14} />
//                         {formatDate(teacher.createdAt)}
//                       </div>
//                     </td>

//                     <td>
//                       <span
//                         className={`teacher-status ${
//                           teacher.isActive ? "active" : "inactive"
//                         }`}
//                       >
//                         {teacher.isActive ? "Active" : "Inactive"}
//                       </span>
//                     </td>

//                     <td>
//                       <div className="teacher-actions">

//                         <button
//                           className="teacher-action view"
//                           title="View details"
//                           onClick={() => setSelectedTeacher(teacher)}
//                         >
//                           <Eye size={16} />
//                         </button>

//                         <button
//                           className={`teacher-action ${
//                             teacher.isActive
//                               ? "deactivate"
//                               : "activate"
//                           }`}
//                           title={
//                             teacher.isActive
//                               ? "Deactivate teacher"
//                               : "Activate teacher"
//                           }
//                           disabled={updatingId === teacher._id}
//                           onClick={() => updateTeacherStatus(teacher)}
//                         >
//                           {teacher.isActive ? (
//                             <UserX size={16} />
//                           ) : (
//                             <UserCheck size={16} />
//                           )}
//                         </button>

//                       </div>
//                     </td>

//                   </tr>
//                 ))}
//               </tbody>

//             </table>

//           </div>
//         )}

//         {/* PAGINATION */}
//         {!loading && totalPages > 1 && (
//           <div className="teachers-pagination">

//             <span>
//               Page {page} of {totalPages}
//             </span>

//             <div>
//               <button
//                 disabled={page <= 1}
//                 onClick={() => setPage((current) => current - 1)}
//               >
//                 Previous
//               </button>

//               <button
//                 disabled={page >= totalPages}
//                 onClick={() => setPage((current) => current + 1)}
//               >
//                 Next
//               </button>
//             </div>

//           </div>
//         )}

//       </div>

//       {/* TEACHER DETAILS MODAL */}
//       {selectedTeacher && (
//         <div
//           className="teacher-modal-overlay"
//           onClick={() => setSelectedTeacher(null)}
//         >

//           <div
//             className="teacher-modal"
//             onClick={(e) => e.stopPropagation()}
//           >

//             <div className="teacher-modal-header">
//               <div>
//                 <span>TEACHER PROFILE</span>
//                 <h3>{selectedTeacher.fullName}</h3>
//               </div>

//               <button
//                 onClick={() => setSelectedTeacher(null)}
//               >
//                 <X size={19} />
//               </button>
//             </div>

//             <div className="teacher-modal-body">

//               <div className="teacher-profile-avatar">
//                 {selectedTeacher.avatar?.url ? (
//                   <img
//                     src={selectedTeacher.avatar.url}
//                     alt={selectedTeacher.fullName}
//                   />
//                 ) : (
//                   getInitials(selectedTeacher.fullName)
//                 )}
//               </div>

//               <h4>{selectedTeacher.fullName}</h4>

//               <span
//                 className={`teacher-status ${
//                   selectedTeacher.isActive ? "active" : "inactive"
//                 }`}
//               >
//                 {selectedTeacher.isActive ? "Active" : "Inactive"}
//               </span>

//               <div className="teacher-detail-row">
//                 <Mail size={17} />
//                 <span>
//                   {selectedTeacher.email || "—"}
//                 </span>
//               </div>

//               <div className="teacher-detail-row">
//                 <Phone size={17} />
//                 <span>
//                   {selectedTeacher.phone || "—"}
//                 </span>
//               </div>

//               <div className="teacher-detail-row">
//                 <CalendarDays size={17} />
//                 <span>
//                   Joined {formatDate(selectedTeacher.createdAt)}
//                 </span>
//               </div>

//               <button
//                 className="teacher-modal-status-btn"
//                 disabled={updatingId === selectedTeacher._id}
//                 onClick={() => updateTeacherStatus(selectedTeacher)}
//               >
//                 {selectedTeacher.isActive
//                   ? "Deactivate Teacher"
//                   : "Activate Teacher"}
//               </button>

//             </div>

//           </div>

//         </div>
//       )}

//     </div>
//   );
// };

// export default AdminTeachers;



import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  GraduationCap,
  Mail,
  Phone,
  CalendarDays,
  Eye,
  UserCheck,
  UserX,
  X,
  Plus,
  UserPlus,
  Lock,
  User
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../../services/api";
import "./AdminTeachers.css";

const LIMIT = 10;

const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: ""
};

const AdminTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTeachers, setTotalTeachers] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // CREATE TEACHER
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [teacherForm, setTeacherForm] = useState(INITIAL_FORM);

  // ========================================
  // FETCH TEACHERS
  // ========================================

  const fetchTeachers = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: LIMIT
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (status !== "all") {
        params.isActive = status === "active";
      }

      const response = await api.get("/admin/teachers", {
        params
      });

      const payload = response.data?.data || {};

      setTeachers(
        Array.isArray(payload.teachers)
          ? payload.teachers
          : []
      );

      setTotalPages(
        Math.max(1, Number(payload.pagination?.totalPages) || 1)
      );

      setTotalTeachers(
        Number(payload.pagination?.totalTeachers) || 0
      );
    } catch (error) {
      console.error("Fetch Teachers Error:", error);

      setTeachers([]);
      setTotalPages(1);
      setTotalTeachers(0);

      toast.error(
        error.response?.data?.message ||
          "Failed to load teachers."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  // ========================================
  // UPDATE TEACHER STATUS
  // ========================================

  const handleUpdateStatus = async (teacher) => {
    const nextStatus = !teacher.isActive;

    try {
      setUpdatingId(teacher._id);

      await api.patch(`/admin/users/${teacher._id}/status`, {
        isActive: nextStatus
      });

      toast.success(
        nextStatus
          ? "Teacher activated successfully."
          : "Teacher deactivated successfully."
      );

      if (selectedTeacher?._id === teacher._id) {
        setSelectedTeacher((prev) =>
          prev
            ? { ...prev, isActive: nextStatus }
            : null
        );
      }

      await fetchTeachers();
    } catch (error) {
      console.error("Update Teacher Status Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update teacher status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ========================================
  // CREATE TEACHER
  // ========================================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setTeacherForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const closeCreateModal = () => {
    if (creating) return;

    setShowCreateModal(false);
    setTeacherForm(INITIAL_FORM);
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();

    const fullName = teacherForm.fullName.trim();
    const email = teacherForm.email.trim().toLowerCase();
    const phone = teacherForm.phone.trim();
    const password = teacherForm.password;
    const confirmPassword = teacherForm.confirmPassword;

    if (!fullName || !email || !password || !confirmPassword) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (fullName.length < 3) {
      toast.error("Name must be at least 3 characters.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setCreating(true);

      const response = await api.post("/admin/teachers", {
        fullName,
        email,
        phone,
        password
      });

      toast.success(
        response.data?.message ||
          "Teacher created successfully."
      );

      setShowCreateModal(false);
      setTeacherForm(INITIAL_FORM);

      // Return to first page so the new teacher can be seen.
      setPage(1);
      setSearch("");
      setStatus("all");

      // Fetch immediately when already on page 1 with no filters.
      if (page === 1 && !search && status === "all") {
        await fetchTeachers();
      }
    } catch (error) {
      console.error("Create Teacher Error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to create teacher."
      );
    } finally {
      setCreating(false);
    }
  };

  // ========================================
  // HELPERS
  // ========================================

  const getInitials = (name = "") => {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const activeTeachers = teachers.filter(
    (teacher) => teacher.isActive
  ).length;

  const inactiveTeachers = teachers.length - activeTeachers;

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="admin-teachers-page">
      {/* HEADER */}
      <div className="admin-teachers-heading">
        <div>
          <span className="admin-teachers-eyebrow">
            EDUORA MANAGEMENT
          </span>

          <h1>Teachers Management</h1>

          <p>
            Manage teacher accounts, monitor activity and create new teachers.
          </p>
        </div>

        <div className="teachers-heading-actions">
          <button
            type="button"
            className="teachers-create-btn"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={17} />
            <span>Create Teacher</span>
          </button>

          <button
            type="button"
            className="teachers-refresh-btn"
            onClick={fetchTeachers}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "teachers-spin" : ""}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="teachers-summary">
        <div className="teachers-summary-card">
          <div className="teachers-summary-icon">
            <GraduationCap size={22} />
          </div>

          <div>
            <span>Total Teachers</span>
            <h3>{totalTeachers}</h3>
          </div>
        </div>

        <div className="teachers-summary-card">
          <div className="teachers-summary-icon active">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active on This Page</span>
            <h3>{activeTeachers}</h3>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="teachers-toolbar">
        <div className="teachers-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Teachers</option>
          <option value="active">Active Teachers</option>
          <option value="inactive">Inactive Teachers</option>
        </select>
      </div>

      {/* TABLE */}
      <div className="teachers-table-card">
        <div className="teachers-table-header">
          <div>
            <h3>All Teachers</h3>
            <p>View and manage registered teacher accounts.</p>
          </div>

          <span>{totalTeachers} Teachers</span>
        </div>

        {loading ? (
          <div className="teachers-state">
            <RefreshCw size={27} className="teachers-spin" />
            <h4>Loading teachers...</h4>
            <p>Please wait while we load the data.</p>
          </div>
        ) : teachers.length === 0 ? (
          <div className="teachers-state">
            <GraduationCap size={35} />
            <h4>No teachers found</h4>
            <p>
              Try changing your search or filter, or create a new teacher.
            </p>
          </div>
        ) : (
          <div className="teachers-table-wrapper">
            <table className="teachers-table">
              <thead>
                <tr>
                  <th>TEACHER</th>
                  <th>PHONE</th>
                  <th>JOINED DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {teachers.map((teacher) => (
                  <tr key={teacher._id}>
                    <td>
                      <div className="teacher-info">
                        <div className="teacher-avatar">
                          {teacher.avatar?.url ? (
                            <img
                              src={teacher.avatar.url}
                              alt={teacher.fullName}
                            />
                          ) : (
                            getInitials(teacher.fullName)
                          )}
                        </div>

                        <div>
                          <strong>{teacher.fullName}</strong>
                          <small>{teacher.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="teacher-phone">
                        <Phone size={14} />
                        {teacher.phone || "Not provided"}
                      </div>
                    </td>

                    <td>
                      <div className="teacher-date">
                        <CalendarDays size={14} />
                        {formatDate(teacher.createdAt)}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`teacher-status ${
                          teacher.isActive ? "active" : "inactive"
                        }`}
                      >
                        {teacher.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="teacher-actions">
                        <button
                          type="button"
                          className="teacher-action view"
                          title="View details"
                          onClick={() => setSelectedTeacher(teacher)}
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          className={`teacher-action ${
                            teacher.isActive
                              ? "deactivate"
                              : "activate"
                          }`}
                          title={
                            teacher.isActive
                              ? "Deactivate teacher"
                              : "Activate teacher"
                          }
                          disabled={updatingId === teacher._id}
                          onClick={() => handleUpdateStatus(teacher)}
                        >
                          {teacher.isActive ? (
                            <UserX size={15} />
                          ) : (
                            <UserCheck size={15} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        {!loading && teachers.length > 0 && (
          <div className="teachers-pagination">
            <span>
              Page {page} of {totalPages}
            </span>

            <div>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TEACHER DETAILS MODAL */}
      {selectedTeacher && (
        <div
          className="teacher-modal-overlay"
          onClick={() => setSelectedTeacher(null)}
        >
          <div
            className="teacher-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="teacher-modal-header">
              <div>
                <span>TEACHER PROFILE</span>
                <h3>Teacher Details</h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="teacher-modal-body">
              <div className="teacher-profile-avatar">
                {selectedTeacher.avatar?.url ? (
                  <img
                    src={selectedTeacher.avatar.url}
                    alt={selectedTeacher.fullName}
                  />
                ) : (
                  getInitials(selectedTeacher.fullName)
                )}
              </div>

              <h4>{selectedTeacher.fullName}</h4>

              <span
                className={`teacher-status ${
                  selectedTeacher.isActive ? "active" : "inactive"
                }`}
              >
                {selectedTeacher.isActive ? "Active Account" : "Inactive Account"}
              </span>

              <div className="teacher-detail-row">
                <Mail size={17} />
                <span>{selectedTeacher.email}</span>
              </div>

              <div className="teacher-detail-row">
                <Phone size={17} />
                <span>{selectedTeacher.phone || "No phone number"}</span>
              </div>

              <div className="teacher-detail-row">
                <CalendarDays size={17} />
                <span>
                  Joined {formatDate(selectedTeacher.createdAt)}
                </span>
              </div>

              <button
                type="button"
                className="teacher-modal-status-btn"
                disabled={updatingId === selectedTeacher._id}
                onClick={() => handleUpdateStatus(selectedTeacher)}
              >
                {updatingId === selectedTeacher._id
                  ? "Please wait..."
                  : selectedTeacher.isActive
                    ? "Deactivate Teacher"
                    : "Activate Teacher"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE TEACHER MODAL */}
      {showCreateModal && (
        <div
          className="teacher-create-overlay"
          onClick={closeCreateModal}
        >
          <div
            className="teacher-create-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="teacher-create-header">
              <div className="teacher-create-heading-info">
                <div className="teacher-create-icon">
                  <UserPlus size={22} />
                </div>

                <div>
                  <span>NEW ACCOUNT</span>
                  <h3>Create Teacher</h3>
                  <p>Add a new teacher to Eduora.</p>
                </div>
              </div>

              <button
                type="button"
                className="teacher-create-close"
                onClick={closeCreateModal}
                disabled={creating}
              >
                <X size={19} />
              </button>
            </div>

            <form
              className="teacher-create-form"
              onSubmit={handleCreateTeacher}
            >
              <div className="teacher-create-field">
                <label htmlFor="teacher-fullName">
                  Full Name <span>*</span>
                </label>

                <div className="teacher-create-input-wrap">
                  <User size={16} />

                  <input
                    id="teacher-fullName"
                    type="text"
                    name="fullName"
                    placeholder="Enter teacher full name"
                    value={teacherForm.fullName}
                    onChange={handleFormChange}
                    minLength={3}
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <div className="teacher-create-field">
                <label htmlFor="teacher-email">
                  Email Address <span>*</span>
                </label>

                <div className="teacher-create-input-wrap">
                  <Mail size={16} />

                  <input
                    id="teacher-email"
                    type="email"
                    name="email"
                    placeholder="teacher@example.com"
                    value={teacherForm.email}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div className="teacher-create-field">
                <label htmlFor="teacher-phone">
                  Phone Number
                </label>

                <div className="teacher-create-input-wrap">
                  <Phone size={16} />

                  <input
                    id="teacher-phone"
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={teacherForm.phone}
                    onChange={handleFormChange}
                  />
                </div>
              </div>

              <div className="teacher-create-field">
                <label htmlFor="teacher-password">
                  Password <span>*</span>
                </label>

                <div className="teacher-create-input-wrap">
                  <Lock size={16} />

                  <input
                    id="teacher-password"
                    type="password"
                    name="password"
                    placeholder="At least 8 characters"
                    value={teacherForm.password}
                    onChange={handleFormChange}
                    minLength={8}
                    required
                  />
                </div>
              </div>

              <div className="teacher-create-field">
                <label htmlFor="teacher-confirmPassword">
                  Confirm Password <span>*</span>
                </label>

                <div className="teacher-create-input-wrap">
                  <Lock size={16} />

                  <input
                    id="teacher-confirmPassword"
                    type="password"
                    name="confirmPassword"
                    placeholder="Re-enter password"
                    value={teacherForm.confirmPassword}
                    onChange={handleFormChange}
                    minLength={8}
                    required
                  />
                </div>
              </div>

              <div className="teacher-create-note">
                <GraduationCap size={17} />
                <p>
                  The teacher account will be created as active and email
                  verified. The teacher can log in using these credentials.
                </p>
              </div>

              <div className="teacher-create-actions">
                <button
                  type="button"
                  className="teacher-create-cancel"
                  onClick={closeCreateModal}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="teacher-create-submit"
                  disabled={creating}
                >
                  {creating ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="teachers-spin"
                      />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Teacher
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

export default AdminTeachers;
