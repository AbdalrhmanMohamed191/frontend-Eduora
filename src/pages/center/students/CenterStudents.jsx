
// import { useCallback, useEffect, useState } from "react";
// import {
//   Users,
//   UserPlus,
//   Search,
//   RefreshCw,
//   Mail,
//   Phone,
//   CheckCircle2,
//   PauseCircle,
//   PlayCircle,
//   Trash2,
//   X,
//   GraduationCap,
//   ChevronLeft,
//   ChevronRight,
//   Loader2,
//   AlertCircle,
//   Building2,
//   CalendarDays,
//   Filter
// } from "lucide-react";

// import api from "../../../services/api";
// import "./CenterStudents.css";

// const CenterStudents = () => {
//   const [centers, setCenters] = useState([]);
//   const [selectedCenterId, setSelectedCenterId] = useState("");

//   const [students, setStudents] = useState([]);
//   const [pagination, setPagination] = useState({
//     total: 0,
//     page: 1,
//     limit: 20,
//     totalPages: 0
//   });

//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");

//   const [centersLoading, setCentersLoading] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [actionLoading, setActionLoading] = useState("");
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [showAddModal, setShowAddModal] = useState(false);
//   const [studentEmail, setStudentEmail] = useState("");
//   const [studentNotes, setStudentNotes] = useState("");
//   const [addingStudent, setAddingStudent] = useState(false);

//   const getErrorMessage = (err, fallback) => {
//     return (
//       err.response?.data?.message ||
//       err.message ||
//       fallback
//     );
//   };

//   // ============================================
//   // LOAD CENTERS
//   // ============================================

//   const fetchCenters = useCallback(async () => {
//     try {
//       setCentersLoading(true);
//       setError("");

//       const response = await api.get("/centers/my-centers", {
//         params: {
//           page: 1,
//           limit: 100
//         }
//       });

//       const allCenters = response.data?.data?.centers || [];

//       const approvedCenters = allCenters.filter(
//         (center) =>
//           center.status === "approved" &&
//           center.isActive !== false
//       );

//       setCenters(approvedCenters);

//       setSelectedCenterId((currentId) => {
//         if (
//           currentId &&
//           approvedCenters.some(
//             (center) => center._id === currentId
//           )
//         ) {
//           return currentId;
//         }

//         return approvedCenters[0]?._id || "";
//       });
//     } catch (err) {
//       setError(
//         getErrorMessage(err, "Failed to load your centers.")
//       );
//     } finally {
//       setCentersLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchCenters();
//   }, [fetchCenters]);

//   // ============================================
//   // LOAD STUDENTS
//   // ============================================

//   const fetchStudents = useCallback(async () => {
//     if (!selectedCenterId) {
//       setStudents([]);
//       setPagination({
//         total: 0,
//         page: 1,
//         limit: 20,
//         totalPages: 0
//       });
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const params = {
//         page: pagination.page,
//         limit: pagination.limit
//       };

//       if (statusFilter !== "all") {
//         params.status = statusFilter;
//       }

//       if (search.trim()) {
//         params.search = search.trim();
//       }

//       const response = await api.get(
//         `/centers/${selectedCenterId}/students`,
//         { params }
//       );

//       const data = response.data?.data || {};

//       setStudents(data.students || []);

//       setPagination((current) => ({
//         ...current,
//         ...(data.pagination || {})
//       }));
//     } catch (err) {
//       setStudents([]);
//       setError(
//         getErrorMessage(err, "Failed to load center students.")
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [
//     selectedCenterId,
//     pagination.page,
//     pagination.limit,
//     statusFilter,
//     search
//   ]);

//   useEffect(() => {
//     fetchStudents();
//   }, [fetchStudents]);

//   // ============================================
//   // HELPERS
//   // ============================================

//   const showMessage = (message, type = "success") => {
//     if (type === "success") {
//       setSuccess(message);
//       setError("");
//     } else {
//       setError(message);
//       setSuccess("");
//     }
//   };

//   const changeCenter = (centerId) => {
//     setSelectedCenterId(centerId);
//     setPagination((current) => ({
//       ...current,
//       page: 1
//     }));
//   };

//   const changeStatusFilter = (status) => {
//     setStatusFilter(status);
//     setPagination((current) => ({
//       ...current,
//       page: 1
//     }));
//   };

//   const changeSearch = (value) => {
//     setSearch(value);
//     setPagination((current) => ({
//       ...current,
//       page: 1
//     }));
//   };

//   const formatDate = (date) => {
//     if (!date) return "—";

//     return new Date(date).toLocaleDateString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric"
//     });
//   };

//   const getStudentName = (enrollment) => {
//     return enrollment.student?.fullName || "Unknown student";
//   };

//   const getInitials = (name) => {
//     return name
//       .split(" ")
//       .filter(Boolean)
//       .slice(0, 2)
//       .map((part) => part[0]?.toUpperCase())
//       .join("");
//   };

//   // ============================================
//   // ADD STUDENT
//   // ============================================

//   const handleAddStudent = async (e) => {
//     e.preventDefault();

//     if (!selectedCenterId) return;

//     if (!studentEmail.trim()) {
//       showMessage("Please enter the student's email.", "error");
//       return;
//     }

//     try {
//       setAddingStudent(true);
//       setError("");
//       setSuccess("");

//       const response = await api.post(
//         `/centers/${selectedCenterId}/students`,
//         {
//           email: studentEmail.trim(),
//           notes: studentNotes.trim()
//         }
//       );

//       showMessage(
//         response.data?.message || "Student added successfully."
//       );

//       setStudentEmail("");
//       setStudentNotes("");
//       setShowAddModal(false);

//       setStatusFilter("all");
//       setSearch("");

//       setPagination((current) => ({
//         ...current,
//         page: 1
//       }));

//       await fetchStudents();
//     } catch (err) {
//       showMessage(
//         getErrorMessage(err, "Failed to add student."),
//         "error"
//       );
//     } finally {
//       setAddingStudent(false);
//     }
//   };

//   // ============================================
//   // UPDATE STUDENT STATUS
//   // ============================================

//   const handleStatusChange = async (studentId, status) => {
//     const actionKey = `${studentId}-${status}`;

//     try {
//       setActionLoading(actionKey);
//       setError("");
//       setSuccess("");

//       const response = await api.patch(
//         `/centers/${selectedCenterId}/students/${studentId}/status`,
//         { status }
//       );

//       showMessage(
//         response.data?.message || "Student status updated."
//       );

//       await fetchStudents();
//     } catch (err) {
//       showMessage(
//         getErrorMessage(err, "Failed to update student status."),
//         "error"
//       );
//     } finally {
//       setActionLoading("");
//     }
//   };

//   // ============================================
//   // REMOVE STUDENT
//   // ============================================

//   const handleRemoveStudent = async (student) => {
//     const studentId = student.student?._id;

//     if (!studentId) {
//       showMessage("Student account information is unavailable.", "error");
//       return;
//     }

//     const confirmed = window.confirm(
//       `Are you sure you want to remove ${getStudentName(student)} from this center?`
//     );

//     if (!confirmed) return;

//     try {
//       setActionLoading(`${studentId}-remove`);
//       setError("");
//       setSuccess("");

//       const response = await api.delete(
//         `/centers/${selectedCenterId}/students/${studentId}`
//       );

//       showMessage(
//         response.data?.message || "Student removed successfully."
//       );

//       await fetchStudents();
//     } catch (err) {
//       showMessage(
//         getErrorMessage(err, "Failed to remove student."),
//         "error"
//       );
//     } finally {
//       setActionLoading("");
//     }
//   };

//   const selectedCenter = centers.find(
//     (center) => center._id === selectedCenterId
//   );

//   // ============================================
//   // LOADING
//   // ============================================

//   if (centersLoading) {
//     return (
//       <div className="center-students-loading">
//         <Loader2 className="spin" size={30} />
//         <p>Loading your centers...</p>
//       </div>
//     );
//   }

//   // ============================================
//   // NO APPROVED CENTERS
//   // ============================================

//   if (!centers.length) {
//     return (
//       <div className="center-students-page">
//         <div className="students-empty-center">
//           <div className="students-empty-icon">
//             <Building2 size={34} />
//           </div>

//           <h2>No approved centers found</h2>

//           <p>
//             You need an active, approved center before you can
//             manage its students.
//           </p>

//           <button
//             className="students-secondary-btn"
//             onClick={fetchCenters}
//           >
//             <RefreshCw size={16} />
//             Refresh
//           </button>

//           {error && (
//             <div className="students-alert error">
//               <AlertCircle size={17} />
//               {error}
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   }

//   // ============================================
//   // MAIN PAGE
//   // ============================================

//   return (
//     <div className="center-students-page">

//       {/* PAGE HEADER */}
//       <div className="students-page-header">
//         <div>
//           <span className="students-eyebrow">
//             CENTER MANAGEMENT
//           </span>

//           <h1>Students</h1>

//           <p>
//             Manage student enrollments and keep track of your
//             center's students.
//           </p>
//         </div>

//         <button
//           className="students-primary-btn"
//           onClick={() => setShowAddModal(true)}
//           disabled={!selectedCenterId}
//         >
//           <UserPlus size={18} />
//           Add Student
//         </button>
//       </div>

//       {/* CENTER SELECTOR */}
//       <div className="students-center-selector">
//         <div className="students-center-selector-icon">
//           <Building2 size={20} />
//         </div>

//         <div className="students-center-selector-content">
//           <label htmlFor="students-center-select">
//             Selected Center
//           </label>

//           <select
//             id="students-center-select"
//             value={selectedCenterId}
//             onChange={(e) => changeCenter(e.target.value)}
//           >
//             {centers.map((center) => (
//               <option key={center._id} value={center._id}>
//                 {center.name}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div className="students-center-status">
//           <CheckCircle2 size={15} />
//           Approved
//         </div>
//       </div>

//       {/* ALERTS */}
//       {success && (
//         <div className="students-alert success">
//           <CheckCircle2 size={18} />
//           <span>{success}</span>
//           <button onClick={() => setSuccess("")}>
//             <X size={16} />
//           </button>
//         </div>
//       )}

//       {error && (
//         <div className="students-alert error">
//           <AlertCircle size={18} />
//           <span>{error}</span>
//           <button onClick={() => setError("")}>
//             <X size={16} />
//           </button>
//         </div>
//       )}

//       {/* OVERVIEW */}
//       <div className="students-overview-grid">
//         <div className="students-overview-card">
//           <div className="students-overview-icon purple">
//             <Users size={21} />
//           </div>

//           <div>
//             <span>Total Enrollments</span>
//             <strong>{pagination.total}</strong>
//             <small>For {selectedCenter?.name}</small>
//           </div>
//         </div>

//         <div className="students-overview-card">
//           <div className="students-overview-icon blue">
//             <GraduationCap size={21} />
//           </div>

//           <div>
//             <span>Current Page</span>
//             <strong>
//               {pagination.page} / {Math.max(pagination.totalPages, 1)}
//             </strong>
//             <small>Students displayed per page: {students.length}</small>
//           </div>
//         </div>
//       </div>

//       {/* TOOLBAR */}
//       <div className="students-toolbar">
//         <div className="students-search">
//           <Search size={19} />

//           <input
//             type="text"
//             placeholder="Search by student name or email..."
//             value={search}
//             onChange={(e) => changeSearch(e.target.value)}
//           />

//           {search && (
//             <button onClick={() => changeSearch("")}>
//               <X size={16} />
//             </button>
//           )}
//         </div>

//         <div className="students-filter">
//           <Filter size={17} />

//           <select
//             value={statusFilter}
//             onChange={(e) => changeStatusFilter(e.target.value)}
//           >
//             <option value="all">All statuses</option>
//             <option value="active">Active</option>
//             <option value="suspended">Suspended</option>
//             <option value="removed">Removed</option>
//           </select>
//         </div>

//         <button
//           className="students-refresh-btn"
//           onClick={fetchStudents}
//           disabled={loading}
//           title="Refresh students"
//         >
//           <RefreshCw
//             size={18}
//             className={loading ? "spin" : ""}
//           />
//         </button>
//       </div>

//       {/* STUDENTS TABLE */}
//       <div className="students-table-card">
//         <div className="students-table-heading">
//           <div>
//             <h2>Student Directory</h2>
//             <p>
//               {pagination.total} enrollment
//               {pagination.total === 1 ? "" : "s"} found
//             </p>
//           </div>
//         </div>

//         <div className="students-table-wrapper">
//           <table className="students-table">
//             <thead>
//               <tr>
//                 <th>Student</th>
//                 <th>Contact</th>
//                 <th>Enrolled At</th>
//                 <th>Status</th>
//                 <th>Notes</th>
//                 <th>Actions</th>
//               </tr>
//             </thead>

//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan="6">
//                     <div className="students-table-state">
//                       <Loader2 size={25} className="spin" />
//                       <span>Loading students...</span>
//                     </div>
//                   </td>
//                 </tr>
//               ) : students.length === 0 ? (
//                 <tr>
//                   <td colSpan="6">
//                     <div className="students-table-state empty">
//                       <div className="students-empty-icon">
//                         <Users size={27} />
//                       </div>

//                       <strong>No students found</strong>

//                       <span>
//                         {search || statusFilter !== "all"
//                           ? "Try changing your search or filters."
//                           : "Start by adding your first student to this center."}
//                       </span>

//                       {!search && statusFilter === "all" && (
//                         <button
//                           className="students-primary-btn"
//                           onClick={() => setShowAddModal(true)}
//                         >
//                           <UserPlus size={16} />
//                           Add First Student
//                         </button>
//                       )}
//                     </div>
//                   </td>
//                 </tr>
//               ) : (
//                 students.map((enrollment) => {
//                   const student = enrollment.student || {};
//                   const studentId = student._id;
//                   const isBusy = actionLoading.startsWith(
//                     `${studentId}-`
//                   );

//                   return (
//                     <tr key={enrollment._id}>
//                       <td>
//                         <div className="students-person">
//                           <div className="students-avatar">
//                             {student.avatar?.url ? (
//                               <img
//                                 src={student.avatar.url}
//                                 alt={student.fullName || "Student"}
//                               />
//                             ) : (
//                               getInitials(
//                                 student.fullName || "Student"
//                               )
//                             )}
//                           </div>

//                           <div>
//                             <strong>
//                               {student.fullName || "Unknown student"}
//                             </strong>
//                             <span>
//                               {student.isActive === false
//                                 ? "Account inactive"
//                                 : "Eduora student"}
//                             </span>
//                           </div>
//                         </div>
//                       </td>

//                       <td>
//                         <div className="students-contact">
//                           <span>
//                             <Mail size={14} />
//                             {student.email || "—"}
//                           </span>

//                           <span>
//                             <Phone size={14} />
//                             {student.phone || "No phone"}
//                           </span>
//                         </div>
//                       </td>

//                       <td>
//                         <div className="students-date">
//                           <CalendarDays size={15} />
//                           {formatDate(enrollment.enrolledAt)}
//                         </div>
//                       </td>

//                       <td>
//                         <span
//                           className={`students-status ${enrollment.status}`}
//                         >
//                           <span />
//                           {enrollment.status}
//                         </span>
//                       </td>

//                       <td>
//                         <span
//                           className="students-notes"
//                           title={enrollment.notes || ""}
//                         >
//                           {enrollment.notes || "—"}
//                         </span>
//                       </td>

//                       <td>
//                         <div className="students-actions">
//                           {enrollment.status === "active" && (
//                             <button
//                               className="students-action-btn suspend"
//                               title="Suspend student"
//                               disabled={isBusy || !studentId}
//                               onClick={() =>
//                                 handleStatusChange(
//                                   studentId,
//                                   "suspended"
//                                 )
//                               }
//                             >
//                               {actionLoading ===
//                               `${studentId}-suspended` ? (
//                                 <Loader2 size={16} className="spin" />
//                               ) : (
//                                 <PauseCircle size={17} />
//                               )}
//                             </button>
//                           )}

//                           {enrollment.status === "suspended" && (
//                             <button
//                               className="students-action-btn activate"
//                               title="Activate student"
//                               disabled={isBusy || !studentId}
//                               onClick={() =>
//                                 handleStatusChange(
//                                   studentId,
//                                   "active"
//                                 )
//                               }
//                             >
//                               {actionLoading ===
//                               `${studentId}-active` ? (
//                                 <Loader2 size={16} className="spin" />
//                               ) : (
//                                 <PlayCircle size={17} />
//                               )}
//                             </button>
//                           )}

//                           {enrollment.status !== "removed" && (
//                             <button
//                               className="students-action-btn remove"
//                               title="Remove student from center"
//                               disabled={isBusy || !studentId}
//                               onClick={() =>
//                                 handleRemoveStudent(enrollment)
//                               }
//                             >
//                               {actionLoading ===
//                               `${studentId}-remove` ? (
//                                 <Loader2 size={16} className="spin" />
//                               ) : (
//                                 <Trash2 size={16} />
//                               )}
//                             </button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* PAGINATION */}
//         <div className="students-pagination">
//           <span>
//             Showing {students.length} of {pagination.total} enrollments
//           </span>

//           <div className="students-pagination-controls">
//             <button
//               disabled={
//                 loading ||
//                 pagination.page <= 1 ||
//                 pagination.totalPages === 0
//               }
//               onClick={() =>
//                 setPagination((current) => ({
//                   ...current,
//                   page: current.page - 1
//                 }))
//               }
//             >
//               <ChevronLeft size={17} />
//               Previous
//             </button>

//             <span>
//               {pagination.page} / {Math.max(pagination.totalPages, 1)}
//             </span>

//             <button
//               disabled={
//                 loading ||
//                 pagination.page >= pagination.totalPages
//               }
//               onClick={() =>
//                 setPagination((current) => ({
//                   ...current,
//                   page: current.page + 1
//                 }))
//               }
//             >
//               Next
//               <ChevronRight size={17} />
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* ADD STUDENT MODAL */}
//       {showAddModal && (
//         <div
//           className="students-modal-overlay"
//           onClick={() => {
//             if (!addingStudent) setShowAddModal(false);
//           }}
//         >
//           <div
//             className="students-modal"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="students-modal-header">
//               <div>
//                 <div className="students-modal-icon">
//                   <UserPlus size={21} />
//                 </div>

//                 <h2>Add New Student</h2>
//                 <p>
//                   Enroll an existing Eduora student in your center.
//                 </p>
//               </div>

//               <button
//                 className="students-modal-close"
//                 onClick={() => setShowAddModal(false)}
//                 disabled={addingStudent}
//               >
//                 <X size={19} />
//               </button>
//             </div>

//             <form onSubmit={handleAddStudent}>
//               <div className="students-form-group">
//                 <label htmlFor="student-email">
//                   Student Email <span>*</span>
//                 </label>

//                 <div className="students-input-wrapper">
//                   <Mail size={17} />

//                   <input
//                     id="student-email"
//                     type="email"
//                     placeholder="student@example.com"
//                     value={studentEmail}
//                     onChange={(e) =>
//                       setStudentEmail(e.target.value)
//                     }
//                     required
//                   />
//                 </div>

//                 <small>
//                   The student must already have an active Eduora account.
//                 </small>
//               </div>

//               <div className="students-form-group">
//                 <label htmlFor="student-notes">
//                   Notes <span className="optional">(Optional)</span>
//                 </label>

//                 <textarea
//                   id="student-notes"
//                   rows="4"
//                   maxLength="1000"
//                   placeholder="Add any notes about this student..."
//                   value={studentNotes}
//                   onChange={(e) =>
//                     setStudentNotes(e.target.value)
//                   }
//                 />

//                 <small>{studentNotes.length}/1000 characters</small>
//               </div>

//               <div className="students-modal-actions">
//                 <button
//                   type="button"
//                   className="students-cancel-btn"
//                   onClick={() => setShowAddModal(false)}
//                   disabled={addingStudent}
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   className="students-primary-btn"
//                   disabled={addingStudent}
//                 >
//                   {addingStudent ? (
//                     <>
//                       <Loader2 size={17} className="spin" />
//                       Adding...
//                     </>
//                   ) : (
//                     <>
//                       <UserPlus size={17} />
//                       Add Student
//                     </>
//                   )}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default CenterStudents;




import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Mail,
  Phone,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  Trash2,
  X,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Building2,
  CalendarDays,
  Filter,
  UserCheck,
  UserX,
  Clock
} from "lucide-react";

import api from "../../../services/api";
import "./CenterStudents.css";

const CenterStudents = () => {
  const [centers, setCenters] = useState([]);
  const [selectedCenterId, setSelectedCenterId] = useState("");

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0
  });

  // JOIN REQUESTS
  const [joinRequests, setJoinRequests] = useState([]);
  const [joinRequestsLoading, setJoinRequestsLoading] = useState(false);
  const [requestActionLoading, setRequestActionLoading] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [centersLoading, setCentersLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [studentEmail, setStudentEmail] = useState("");
  const [studentNotes, setStudentNotes] = useState("");
  const [addingStudent, setAddingStudent] = useState(false);

  const getErrorMessage = (err, fallback) => {
    return (
      err.response?.data?.message ||
      err.message ||
      fallback
    );
  };

  const showMessage = (message, type = "success") => {
    if (type === "success") {
      setSuccess(message);
      setError("");
    } else {
      setError(message);
      setSuccess("");
    }
  };

  // ============================================
  // HELPERS
  // ============================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStudentName = (enrollment) => {
    return enrollment.student?.fullName || "Unknown student";
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  };

  // ============================================
  // LOAD CENTERS
  // ============================================

  const fetchCenters = useCallback(async () => {
    try {
      setCentersLoading(true);
      setError("");

      const response = await api.get("/centers/my-centers", {
        params: {
          page: 1,
          limit: 100
        }
      });

      const allCenters = response.data?.data?.centers || [];

      const approvedCenters = allCenters.filter(
        (center) =>
          center.status === "approved" &&
          center.isActive !== false
      );

      setCenters(approvedCenters);

      setSelectedCenterId((currentId) => {
        if (
          currentId &&
          approvedCenters.some(
            (center) => center._id === currentId
          )
        ) {
          return currentId;
        }

        return approvedCenters[0]?._id || "";
      });
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to load your centers.")
      );
    } finally {
      setCentersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  // ============================================
  // LOAD STUDENTS
  // ============================================

  const fetchStudents = useCallback(async () => {
    if (!selectedCenterId) {
      setStudents([]);
      setPagination({
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0
      });
      return;
    }

    try {
      setLoading(true);

      const params = {
        page: pagination.page,
        limit: pagination.limit
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      const response = await api.get(
        `/centers/${selectedCenterId}/students`,
        { params }
      );

      const data = response.data?.data || {};

      setStudents(data.students || []);

      setPagination((current) => ({
        ...current,
        ...(data.pagination || {})
      }));
    } catch (err) {
      setStudents([]);
      setError(
        getErrorMessage(err, "Failed to load center students.")
      );
    } finally {
      setLoading(false);
    }
  }, [
    selectedCenterId,
    pagination.page,
    pagination.limit,
    statusFilter,
    search
  ]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // ============================================
  // LOAD PENDING JOIN REQUESTS
  // ============================================

  const fetchJoinRequests = useCallback(async () => {
    if (!selectedCenterId) {
      setJoinRequests([]);
      return;
    }

    try {
      setJoinRequestsLoading(true);

      const response = await api.get(
        `/center-join-requests/centers/${selectedCenterId}`,
        {
          params: {
            status: "pending",
            page: 1,
            limit: 100
          }
        }
      );

      setJoinRequests(
        response.data?.data?.requests || []
      );
    } catch (err) {
      setJoinRequests([]);
      setError(
        getErrorMessage(err, "Failed to load join requests.")
      );
    } finally {
      setJoinRequestsLoading(false);
    }
  }, [selectedCenterId]);

  useEffect(() => {
    fetchJoinRequests();
  }, [fetchJoinRequests]);

  // ============================================
  // CHANGE CENTER / FILTERS
  // ============================================

  const changeCenter = (centerId) => {
    setSelectedCenterId(centerId);
    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const changeStatusFilter = (status) => {
    setStatusFilter(status);
    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  const changeSearch = (value) => {
    setSearch(value);
    setPagination((current) => ({
      ...current,
      page: 1
    }));
  };

  // ============================================
  // ACCEPT / REJECT JOIN REQUEST
  // ============================================

  const handleJoinRequest = async (requestId, status) => {
    if (!selectedCenterId || !requestId) return;

    const actionKey = `${requestId}-${status}`;

    try {
      setRequestActionLoading(actionKey);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/center-join-requests/centers/${selectedCenterId}/${requestId}`,
        { status }
      );

      showMessage(
        response.data?.message ||
          (status === "approved"
            ? "Student accepted successfully."
            : "Join request rejected.")
      );

      // Remove the processed request from the pending list.
      setJoinRequests((current) =>
        current.filter((request) => request._id !== requestId)
      );

      // Refresh the students list after approval.
      if (status === "approved") {
        await fetchStudents();
      }
    } catch (err) {
      showMessage(
        getErrorMessage(err, "Failed to process join request."),
        "error"
      );
    } finally {
      setRequestActionLoading("");
    }
  };

  // ============================================
  // ADD STUDENT MANUALLY
  // ============================================

  const handleAddStudent = async (e) => {
    e.preventDefault();

    if (!selectedCenterId) return;

    if (!studentEmail.trim()) {
      showMessage("Please enter the student's email.", "error");
      return;
    }

    try {
      setAddingStudent(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        `/centers/${selectedCenterId}/students`,
        {
          email: studentEmail.trim(),
          notes: studentNotes.trim()
        }
      );

      showMessage(
        response.data?.message || "Student added successfully."
      );

      setStudentEmail("");
      setStudentNotes("");
      setShowAddModal(false);

      setStatusFilter("all");
      setSearch("");

      setPagination((current) => ({
        ...current,
        page: 1
      }));

      // Refresh using the current filters.
      await fetchStudents();
    } catch (err) {
      showMessage(
        getErrorMessage(err, "Failed to add student."),
        "error"
      );
    } finally {
      setAddingStudent(false);
    }
  };

  // ============================================
  // UPDATE STUDENT STATUS
  // ============================================

  const handleStatusChange = async (studentId, status) => {
    const actionKey = `${studentId}-${status}`;

    try {
      setActionLoading(actionKey);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/centers/${selectedCenterId}/students/${studentId}/status`,
        { status }
      );

      showMessage(
        response.data?.message || "Student status updated."
      );

      await fetchStudents();
    } catch (err) {
      showMessage(
        getErrorMessage(err, "Failed to update student status."),
        "error"
      );
    } finally {
      setActionLoading("");
    }
  };

  // ============================================
  // REMOVE STUDENT
  // ============================================

  const handleRemoveStudent = async (student) => {
    const studentId = student.student?._id;

    if (!studentId) {
      showMessage(
        "Student account information is unavailable.",
        "error"
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${getStudentName(student)} from this center?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(`${studentId}-remove`);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/centers/${selectedCenterId}/students/${studentId}`
      );

      showMessage(
        response.data?.message || "Student removed successfully."
      );

      await fetchStudents();
    } catch (err) {
      showMessage(
        getErrorMessage(err, "Failed to remove student."),
        "error"
      );
    } finally {
      setActionLoading("");
    }
  };

  const selectedCenter = centers.find(
    (center) => center._id === selectedCenterId
  );

  // ============================================
  // LOADING
  // ============================================

  if (centersLoading) {
    return (
      <div className="center-students-loading">
        <Loader2 className="spin" size={30} />
        <p>Loading your centers...</p>
      </div>
    );
  }

  // ============================================
  // NO APPROVED CENTERS
  // ============================================

  if (!centers.length) {
    return (
      <div className="center-students-page">
        <div className="students-empty-center">
          <div className="students-empty-icon">
            <Building2 size={34} />
          </div>

          <h2>No approved centers found</h2>

          <p>
            You need an active, approved center before you can
            manage its students.
          </p>

          <button
            className="students-secondary-btn"
            onClick={fetchCenters}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {error && (
            <div className="students-alert error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================
  // MAIN PAGE
  // ============================================

  return (
    <div className="center-students-page">

      {/* PAGE HEADER */}
      <div className="students-page-header">
        <div>
          <span className="students-eyebrow">
            CENTER MANAGEMENT
          </span>

          <h1>Students</h1>

          <p>
            Manage student enrollments and keep track of your
            center's students.
          </p>
        </div>

        <button
          className="students-primary-btn"
          onClick={() => setShowAddModal(true)}
          disabled={!selectedCenterId}
        >
          <UserPlus size={18} />
          Add Student
        </button>
      </div>

      {/* CENTER SELECTOR */}
      <div className="students-center-selector">
        <div className="students-center-selector-icon">
          <Building2 size={20} />
        </div>

        <div className="students-center-selector-content">
          <label htmlFor="students-center-select">
            Selected Center
          </label>

          <select
            id="students-center-select"
            value={selectedCenterId}
            onChange={(e) => changeCenter(e.target.value)}
          >
            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.name}
              </option>
            ))}
          </select>
        </div>

        <div className="students-center-status">
          <CheckCircle2 size={15} />
          Approved
        </div>
      </div>

      {/* ALERTS */}
      {success && (
        <div className="students-alert success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="students-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* OVERVIEW */}
      <div className="students-overview-grid">
        <div className="students-overview-card">
          <div className="students-overview-icon purple">
            <Users size={21} />
          </div>

          <div>
            <span>Total Enrollments</span>
            <strong>{pagination.total}</strong>
            <small>For {selectedCenter?.name}</small>
          </div>
        </div>

        <div className="students-overview-card">
          <div className="students-overview-icon blue">
            <GraduationCap size={21} />
          </div>

          <div>
            <span>Current Page</span>
            <strong>
              {pagination.page} / {Math.max(pagination.totalPages, 1)}
            </strong>
            <small>
              Students displayed per page: {students.length}
            </small>
          </div>
        </div>

        <div className="students-overview-card">
          <div className="students-overview-icon blue">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending Requests</span>
            <strong>{joinRequests.length}</strong>
            <small>Waiting for your response</small>
          </div>
        </div>
      </div>

      {/* ====================================== */}
      {/* PENDING JOIN REQUESTS */}
      {/* ====================================== */}

      <div className="students-table-card join-requests-card">
        <div className="students-table-heading">
          <div>
            <h2>
              <UserPlus size={20} />
              Pending Join Requests
            </h2>

            <p>
              Students who want to join your center.
            </p>
          </div>

          <button
            className="students-refresh-btn"
            onClick={fetchJoinRequests}
            disabled={joinRequestsLoading}
            title="Refresh join requests"
          >
            <RefreshCw
              size={18}
              className={joinRequestsLoading ? "spin" : ""}
            />
          </button>
        </div>

        <div className="join-requests-list">
          {joinRequestsLoading ? (
            <div className="students-table-state">
              <Loader2 size={25} className="spin" />
              <span>Loading join requests...</span>
            </div>
          ) : joinRequests.length === 0 ? (
            <div className="students-table-state empty">
              <div className="students-empty-icon">
                <UserCheck size={27} />
              </div>

              <strong>No pending requests</strong>

              <span>
                New student join requests will appear here.
              </span>
            </div>
          ) : (
            joinRequests.map((request) => {
              const student = request.student || {};
              const requestId = request._id;

              const isApproving =
                requestActionLoading === `${requestId}-approved`;

              const isRejecting =
                requestActionLoading === `${requestId}-rejected`;

              const isBusy = isApproving || isRejecting;

              return (
                <div
                  className="join-request-item"
                  key={requestId}
                >
                  <div className="join-request-student">
                    <div className="students-avatar">
                      {student.avatar?.url ? (
                        <img
                          src={student.avatar.url}
                          alt={student.fullName || "Student"}
                        />
                      ) : (
                        getInitials(student.fullName || "Student")
                      )}
                    </div>

                    <div className="join-request-info">
                      <strong>
                        {student.fullName || "Unknown student"}
                      </strong>

                      <span>
                        <Mail size={14} />
                        {student.email || "No email"}
                      </span>

                      <span>
                        <Phone size={14} />
                        {student.phone || "No phone"}
                      </span>

                      <small>
                        <CalendarDays size={13} />
                        Requested on {formatDate(request.requestedAt)}
                      </small>
                    </div>
                  </div>

                  <div className="join-request-actions">
                    <span className="join-request-pending">
                      <Clock size={14} />
                      Pending
                    </span>

                    <button
                      className="join-request-accept"
                      disabled={isBusy}
                      onClick={() =>
                        handleJoinRequest(requestId, "approved")
                      }
                    >
                      {isApproving ? (
                        <Loader2 size={16} className="spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Accept
                    </button>

                    <button
                      className="join-request-reject"
                      disabled={isBusy}
                      onClick={() =>
                        handleJoinRequest(requestId, "rejected")
                      }
                    >
                      {isRejecting ? (
                        <Loader2 size={16} className="spin" />
                      ) : (
                        <UserX size={16} />
                      )}
                      Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ====================================== */}
      {/* STUDENTS TOOLBAR */}
      {/* ====================================== */}

      <div className="students-toolbar">
        <div className="students-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by student name or email..."
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => changeSearch("")}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="students-filter">
          <Filter size={17} />

          <select
            value={statusFilter}
            onChange={(e) => changeStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="removed">Removed</option>
          </select>
        </div>

        <button
          className="students-refresh-btn"
          onClick={fetchStudents}
          disabled={loading}
          title="Refresh students"
        >
          <RefreshCw
            size={18}
            className={loading ? "spin" : ""}
          />
        </button>
      </div>

      {/* ====================================== */}
      {/* STUDENTS TABLE */}
      {/* ====================================== */}

      <div className="students-table-card">
        <div className="students-table-heading">
          <div>
            <h2>Student Directory</h2>
            <p>
              {pagination.total} enrollment
              {pagination.total === 1 ? "" : "s"} found
            </p>
          </div>
        </div>

        <div className="students-table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Contact</th>
                <th>Enrolled At</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="students-table-state">
                      <Loader2 size={25} className="spin" />
                      <span>Loading students...</span>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="students-table-state empty">
                      <div className="students-empty-icon">
                        <Users size={27} />
                      </div>

                      <strong>No students found</strong>

                      <span>
                        {search || statusFilter !== "all"
                          ? "Try changing your search or filters."
                          : "Students who join your center will appear here."}
                      </span>

                      {!search && statusFilter === "all" && (
                        <button
                          className="students-primary-btn"
                          onClick={() => setShowAddModal(true)}
                        >
                          <UserPlus size={16} />
                          Add Student
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                students.map((enrollment) => {
                  const student = enrollment.student || {};
                  const studentId = student._id;

                  const isBusy = actionLoading.startsWith(
                    `${studentId}-`
                  );

                  return (
                    <tr key={enrollment._id}>
                      <td>
                        <div className="students-person">
                          <div className="students-avatar">
                            {student.avatar?.url ? (
                              <img
                                src={student.avatar.url}
                                alt={student.fullName || "Student"}
                              />
                            ) : (
                              getInitials(
                                student.fullName || "Student"
                              )
                            )}
                          </div>

                          <div>
                            <strong>
                              {student.fullName || "Unknown student"}
                            </strong>

                            <span>
                              {student.isActive === false
                                ? "Account inactive"
                                : "Eduora student"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="students-contact">
                          <span>
                            <Mail size={14} />
                            {student.email || "—"}
                          </span>

                          <span>
                            <Phone size={14} />
                            {student.phone || "No phone"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="students-date">
                          <CalendarDays size={15} />
                          {formatDate(enrollment.enrolledAt)}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`students-status ${enrollment.status}`}
                        >
                          <span />
                          {enrollment.status}
                        </span>
                      </td>

                      <td>
                        <span
                          className="students-notes"
                          title={enrollment.notes || ""}
                        >
                          {enrollment.notes || "—"}
                        </span>
                      </td>

                      <td>
                        <div className="students-actions">
                          {enrollment.status === "active" && (
                            <button
                              className="students-action-btn suspend"
                              title="Suspend student"
                              disabled={isBusy || !studentId}
                              onClick={() =>
                                handleStatusChange(
                                  studentId,
                                  "suspended"
                                )
                              }
                            >
                              {actionLoading ===
                              `${studentId}-suspended` ? (
                                <Loader2 size={16} className="spin" />
                              ) : (
                                <PauseCircle size={17} />
                              )}
                            </button>
                          )}

                          {enrollment.status === "suspended" && (
                            <button
                              className="students-action-btn activate"
                              title="Activate student"
                              disabled={isBusy || !studentId}
                              onClick={() =>
                                handleStatusChange(
                                  studentId,
                                  "active"
                                )
                              }
                            >
                              {actionLoading ===
                              `${studentId}-active` ? (
                                <Loader2 size={16} className="spin" />
                              ) : (
                                <PlayCircle size={17} />
                              )}
                            </button>
                          )}

                          {enrollment.status !== "removed" && (
                            <button
                              className="students-action-btn remove"
                              title="Remove student from center"
                              disabled={isBusy || !studentId}
                              onClick={() =>
                                handleRemoveStudent(enrollment)
                              }
                            >
                              {actionLoading ===
                              `${studentId}-remove` ? (
                                <Loader2 size={16} className="spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="students-pagination">
          <span>
            Showing {students.length} of {pagination.total} enrollments
          </span>

          <div className="students-pagination-controls">
            <button
              disabled={
                loading ||
                pagination.page <= 1 ||
                pagination.totalPages === 0
              }
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  page: current.page - 1
                }))
              }
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span>
              {pagination.page} / {Math.max(pagination.totalPages, 1)}
            </span>

            <button
              disabled={
                loading ||
                pagination.page >= pagination.totalPages
              }
              onClick={() =>
                setPagination((current) => ({
                  ...current,
                  page: current.page + 1
                }))
              }
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* ====================================== */}
      {/* ADD STUDENT MODAL */}
      {/* ====================================== */}

      {showAddModal && (
        <div
          className="students-modal-overlay"
          onClick={() => {
            if (!addingStudent) setShowAddModal(false);
          }}
        >
          <div
            className="students-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="students-modal-header">
              <div>
                <div className="students-modal-icon">
                  <UserPlus size={21} />
                </div>

                <h2>Add New Student</h2>

                <p>
                  Enroll an existing Eduora student in your center.
                </p>
              </div>

              <button
                className="students-modal-close"
                onClick={() => setShowAddModal(false)}
                disabled={addingStudent}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleAddStudent}>
              <div className="students-form-group">
                <label htmlFor="student-email">
                  Student Email <span>*</span>
                </label>

                <div className="students-input-wrapper">
                  <Mail size={17} />

                  <input
                    id="student-email"
                    type="email"
                    placeholder="student@example.com"
                    value={studentEmail}
                    onChange={(e) =>
                      setStudentEmail(e.target.value)
                    }
                    required
                  />
                </div>

                <small>
                  The student must already have an active Eduora account.
                </small>
              </div>

              <div className="students-form-group">
                <label htmlFor="student-notes">
                  Notes <span className="optional">(Optional)</span>
                </label>

                <textarea
                  id="student-notes"
                  rows="4"
                  maxLength="1000"
                  placeholder="Add any notes about this student..."
                  value={studentNotes}
                  onChange={(e) =>
                    setStudentNotes(e.target.value)
                  }
                />

                <small>
                  {studentNotes.length}/1000 characters
                </small>
              </div>

              <div className="students-modal-actions">
                <button
                  type="button"
                  className="students-cancel-btn"
                  onClick={() => setShowAddModal(false)}
                  disabled={addingStudent}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="students-primary-btn"
                  disabled={addingStudent}
                >
                  {addingStudent ? (
                    <>
                      <Loader2 size={17} className="spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Add Student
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

export default CenterStudents;
