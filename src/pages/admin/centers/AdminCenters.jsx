
// import { useCallback, useEffect, useState } from "react";
// import {
//   Search,
//   RefreshCw,
//   Building2,
//   MapPin,
//   CalendarDays,
//   CheckCircle,
//   XCircle,
//   Eye,
//   Clock,
//   AlertCircle,
//   Mail,
//   Phone,
//   Users,
//   Plus,
//   X,
//   UserRound,
//   BookOpen
// } from "lucide-react";
// import toast from "react-hot-toast";

// import api from "../../../services/api";
// import "./AdminCenters.css";

// const LIMIT = 10;

// const STATUSES = [
//   { value: "", label: "All Statuses" },
//   { value: "pending", label: "Pending" },
//   { value: "approved", label: "Approved" },
//   { value: "rejected", label: "Rejected" },
//   { value: "suspended", label: "Suspended" }
// ];

// const SUBJECTS = [
//   { value: "chemistry", label: "Chemistry" },
//   { value: "mathematics", label: "Mathematics" },
//   { value: "arabic", label: "Arabic" },
//   { value: "biology", label: "Biology" },
//   { value: "physics", label: "Physics" },
//   { value: "english", label: "English" },
//   { value: "other", label: "Other" }
// ];

// const INITIAL_FORM = {
//   owner: "",
//   name: "",
//   description: "",
//   contactPhone: "",
//   contactEmail: "",
//   city: "",
//   area: "",
//   street: "",
//   details: "",
//   subjects: []
// };

// const getCentersFromResponse = (response) => {
//   const data = response?.data?.data;

//   return {
//     centers: data?.centers || [],
//     pagination: data?.pagination || {
//       currentPage: 1,
//       totalPages: 1,
//       totalCenters: 0
//     }
//   };
// };

// const formatDate = (date) => {
//   if (!date) return "—";

//   const parsedDate = new Date(date);

//   if (Number.isNaN(parsedDate.getTime())) return "—";

//   return parsedDate.toLocaleDateString("en-US", {
//     year: "numeric",
//     month: "short",
//     day: "numeric"
//   });
// };

// const getStatusLabel = (status) => {
//   const labels = {
//     pending: "Pending",
//     approved: "Approved",
//     rejected: "Rejected",
//     suspended: "Suspended"
//   };

//   return labels[status] || "Unknown";
// };

// const getOwnerName = (center) => {
//   if (!center?.owner) return "—";

//   if (typeof center.owner === "string") {
//     return center.owner;
//   }

//   return center.owner.fullName || "—";
// };

// const getOwnerEmail = (center) => {
//   if (!center?.owner || typeof center.owner === "string") {
//     return "—";
//   }

//   return center.owner.email || "—";
// };

// const getLocation = (address) => {
//   if (!address) return "Location not provided";

//   if (typeof address === "string") return address;

//   return [
//     address.street,
//     address.area,
//     address.city,
//     address.details
//   ]
//     .filter(Boolean)
//     .join(", ") || "Location not provided";
// };

// const AdminCenters = () => {
//   const [centers, setCenters] = useState([]);

//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState("");

//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalCenters, setTotalCenters] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [updatingId, setUpdatingId] = useState(null);

//   const [selectedCenter, setSelectedCenter] = useState(null);
//   const [detailsLoading, setDetailsLoading] = useState(false);

//   const [rejectionReason, setRejectionReason] = useState("");
//   const [showRejectForm, setShowRejectForm] = useState(false);

//   // CREATE CENTER
//   const [showCreateForm, setShowCreateForm] = useState(false);
//   const [creating, setCreating] = useState(false);

//   // CENTER OWNERS
//   const [owners, setOwners] = useState([]);
//   const [ownersLoading, setOwnersLoading] = useState(false);
//   const [ownersError, setOwnersError] = useState("");
//   const [ownerSearch, setOwnerSearch] = useState("");

//   const [form, setForm] = useState(INITIAL_FORM);

//   // ========================================
//   // FETCH CENTERS
//   // ========================================

//   const fetchCenters = useCallback(async () => {
//     try {
//       setLoading(true);

//       const params = {
//         page,
//         limit: LIMIT
//       };

//       if (search.trim()) params.search = search.trim();
//       if (status) params.status = status;

//       const response = await api.get("/centers", { params });

//       const result = getCentersFromResponse(response);

//       setCenters(result.centers);
//       setTotalPages(result.pagination.totalPages || 1);
//       setTotalCenters(result.pagination.totalCenters || 0);
//     } catch (error) {
//       toast.error(
//         error.response?.data?.message || "Failed to load centers"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [page, search, status]);

//   useEffect(() => {
//     fetchCenters();
//   }, [fetchCenters]);

//   // ========================================
//   // FETCH CENTER OWNERS
//   // ========================================

//   const fetchOwners = useCallback(async () => {
//     try {
//       setOwnersLoading(true);
//       setOwnersError("");

//       const params = {
//         page: 1,
//         limit: 100
//       };

//       if (ownerSearch.trim()) {
//         params.search = ownerSearch.trim();
//       }

//       const response = await api.get("/centers/admin/owners", {
//         params
//       });

//       const data = response?.data?.data;

//       const ownersList = Array.isArray(data?.owners)
//         ? data.owners
//         : [];

//       setOwners(ownersList);

//     } catch (error) {
//       const message =
//         error.response?.data?.message ||
//         "Failed to load center owners";

//       setOwnersError(message);
//       setOwners([]);

//       toast.error(message);
//     } finally {
//       setOwnersLoading(false);
//     }
//   }, [ownerSearch]);

//   useEffect(() => {
//     if (showCreateForm) {
//       fetchOwners();
//     }
//   }, [showCreateForm, fetchOwners]);

//   // ========================================
//   // FORM INPUT
//   // ========================================

//   const handleFormChange = (e) => {
//     const { name, value } = e.target;

//     setForm((prev) => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   // ========================================
//   // SUBJECTS
//   // ========================================

//   const toggleSubject = (subject) => {
//     setForm((prev) => ({
//       ...prev,
//       subjects: prev.subjects.includes(subject)
//         ? prev.subjects.filter((item) => item !== subject)
//         : [...prev.subjects, subject]
//     }));
//   };

//   // ========================================
//   // CREATE CENTER
//   // ========================================

//   const handleCreateCenter = async (e) => {
//     e.preventDefault();

//     if (!form.owner) {
//       toast.error("Please select a center owner");
//       return;
//     }

//     if (!form.name.trim() || form.name.trim().length < 3) {
//       toast.error("Center name must be at least 3 characters");
//       return;
//     }

//     if (!form.contactPhone.trim()) {
//       toast.error("Contact phone is required");
//       return;
//     }

//     if (!form.city.trim()) {
//       toast.error("Center city is required");
//       return;
//     }

//     try {
//       setCreating(true);

//       const payload = {
//         owner: form.owner,
//         name: form.name.trim(),
//         description: form.description.trim(),
//         contactPhone: form.contactPhone.trim(),
//         contactEmail: form.contactEmail.trim(),
//         address: {
//           city: form.city.trim(),
//           area: form.area.trim(),
//           street: form.street.trim(),
//           details: form.details.trim()
//         },
//         subjects: form.subjects
//       };

//       await api.post("/centers/admin", payload);

//       toast.success("Center created successfully");

//       setForm(INITIAL_FORM);
//       setOwnerSearch("");
//       setShowCreateForm(false);
//       setPage(1);

//       await fetchCenters();

//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//         "Failed to create center"
//       );
//     } finally {
//       setCreating(false);
//     }
//   };

//   // ========================================
//   // VIEW CENTER DETAILS
//   // ========================================

//   const handleViewCenter = async (centerId) => {
//     try {
//       setDetailsLoading(true);
//       setSelectedCenter(null);
//       setShowRejectForm(false);

//       const response = await api.get(`/centers/${centerId}`);

//       const center = response?.data?.data?.center;

//       if (!center) {
//         toast.error("Center details not found");
//         return;
//       }

//       setSelectedCenter(center);

//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//         "Failed to load center details"
//       );
//     } finally {
//       setDetailsLoading(false);
//     }
//   };

//   // ========================================
//   // APPROVE / REJECT CENTER
//   // ========================================

//   const updateCenterStatus = async (center, nextStatus) => {
//     if (!center?._id) return;

//     if (
//       nextStatus !== "approved" &&
//       nextStatus !== "rejected"
//     ) return;

//     if (
//       nextStatus === "rejected" &&
//       !rejectionReason.trim()
//     ) {
//       toast.error("Please provide a rejection reason");
//       return;
//     }

//     try {
//       setUpdatingId(center._id);

//       const body = {
//         status: nextStatus
//       };

//       if (nextStatus === "rejected") {
//         body.rejectionReason = rejectionReason.trim();
//       }

//       await api.patch(
//         `/centers/${center._id}/review`,
//         body
//       );

//       toast.success(`Center ${nextStatus} successfully`);

//       setSelectedCenter(null);
//       setShowRejectForm(false);
//       setRejectionReason("");

//       await fetchCenters();

//     } catch (error) {
//       toast.error(
//         error.response?.data?.message ||
//         `Failed to ${nextStatus} center`
//       );
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   // ========================================
//   // FILTERS
//   // ========================================

//   const handleSearch = (value) => {
//     setSearch(value);
//     setPage(1);
//   };

//   const handleStatusFilter = (value) => {
//     setStatus(value);
//     setPage(1);
//   };

//   // ========================================
//   // MODALS
//   // ========================================

//   const closeModal = () => {
//     setSelectedCenter(null);
//     setShowRejectForm(false);
//     setRejectionReason("");
//   };

//   const closeCreateForm = () => {
//     if (creating) return;

//     setShowCreateForm(false);
//     setForm(INITIAL_FORM);
//     setOwnerSearch("");
//     setOwnersError("");
//   };

//   // ========================================
//   // RENDER
//   // ========================================

//   return (
//     <div className="admin-centers-page">

//       {/* PAGE HEADER */}

//       <div className="admin-centers-heading">
//         <div>
//           <span className="admin-centers-eyebrow">
//             MANAGEMENT
//           </span>

//           <h1>Learning Centers</h1>

//           <p>
//             Manage learning centers and review registration requests.
//           </p>
//         </div>

//         <div className="centers-header-actions">
//           <button
//             className="centers-refresh-btn"
//             onClick={fetchCenters}
//             disabled={loading}
//           >
//             <RefreshCw
//               size={17}
//               className={loading ? "spin" : ""}
//             />
//             Refresh
//           </button>

//           <button
//             className="centers-create-btn"
//             onClick={() => setShowCreateForm(true)}
//           >
//             <Plus size={18} />
//             Create Center
//           </button>
//         </div>
//       </div>

//       {/* SUMMARY */}

//       <div className="centers-summary">

//         <div className="centers-summary-card">
//           <div className="centers-summary-icon purple">
//             <Building2 size={21} />
//           </div>

//           <div>
//             <span>Total Centers</span>
//             <h3>{totalCenters}</h3>
//           </div>
//         </div>

//         <div className="centers-summary-card">
//           <div className="centers-summary-icon orange">
//             <Clock size={21} />
//           </div>

//           <div>
//             <span>Pending On This Page</span>
//             <h3>
//               {
//                 centers.filter(
//                   (center) => center.status === "pending"
//                 ).length
//               }
//             </h3>
//           </div>
//         </div>

//       </div>

//       {/* FILTERS */}

//       <div className="centers-toolbar">

//         <div className="centers-search">
//           <Search size={18} />

//           <input
//             type="text"
//             placeholder="Search centers..."
//             value={search}
//             onChange={(e) => handleSearch(e.target.value)}
//           />
//         </div>

//         <select
//           value={status}
//           onChange={(e) => handleStatusFilter(e.target.value)}
//         >
//           {STATUSES.map((item) => (
//             <option key={item.value} value={item.value}>
//               {item.label}
//             </option>
//           ))}
//         </select>

//       </div>

//       {/* CENTERS TABLE */}

//       <div className="centers-table-card">

//         <div className="centers-table-header">
//           <div>
//             <h3>All Centers</h3>
//             <p>
//               Review and manage registered learning centers.
//             </p>
//           </div>

//           <span>{totalCenters} Centers</span>
//         </div>

//         {loading ? (
//           <div className="centers-state">
//             <div className="spinner-border text-primary" />
//             <p>Loading centers...</p>
//           </div>
//         ) : centers.length === 0 ? (
//           <div className="centers-state">
//             <Building2 size={38} />

//             <h4>No centers found</h4>

//             <p>
//               There are no centers matching your filters.
//             </p>
//           </div>
//         ) : (
//           <div className="table-responsive">
//             <table className="centers-table">

//               <thead>
//                 <tr>
//                   <th>Center</th>
//                   <th>Owner</th>
//                   <th>Location</th>
//                   <th>Created</th>
//                   <th>Status</th>
//                   <th>Actions</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {centers.map((center) => (
//                   <tr key={center._id}>

//                     <td>
//                       <div className="center-info">
//                         <div className="center-logo">
//                           {center.logo?.url ? (
//                             <img
//                               src={center.logo.url}
//                               alt={center.name}
//                             />
//                           ) : (
//                             <Building2 size={20} />
//                           )}
//                         </div>

//                         <div>
//                           <strong>{center.name}</strong>
//                           <small>
//                             {center.contactEmail || "No email"}
//                           </small>
//                         </div>
//                       </div>
//                     </td>

//                     <td>
//                       <div>
//                         <strong className="center-owner-name">
//                           {getOwnerName(center)}
//                         </strong>

//                         <small className="center-owner-email">
//                           {getOwnerEmail(center)}
//                         </small>
//                       </div>
//                     </td>

//                     <td>
//                       <div className="center-location">
//                         <MapPin size={15} />
//                         <span>
//                           {getLocation(center.address)}
//                         </span>
//                       </div>
//                     </td>

//                     <td>
//                       <div className="center-date">
//                         <CalendarDays size={15} />
//                         {formatDate(center.createdAt)}
//                       </div>
//                     </td>

//                     <td>
//                       <span className={`center-status ${center.status}`}>
//                         {getStatusLabel(center.status)}
//                       </span>
//                     </td>

//                     <td>
//                       <div className="center-actions">

//                         <button
//                           className="center-action view"
//                           title="View details"
//                           onClick={() => handleViewCenter(center._id)}
//                         >
//                           <Eye size={16} />
//                         </button>

//                         {center.status === "pending" && (
//                           <>
//                             <button
//                               className="center-action approve"
//                               title="Approve center"
//                               disabled={updatingId === center._id}
//                               onClick={() =>
//                                 updateCenterStatus(center, "approved")
//                               }
//                             >
//                               <CheckCircle size={16} />
//                             </button>

//                             <button
//                               className="center-action reject"
//                               title="Reject center"
//                               disabled={updatingId === center._id}
//                               onClick={() => {
//                                 setSelectedCenter(center);
//                                 setShowRejectForm(true);
//                                 setRejectionReason("");
//                               }}
//                             >
//                               <XCircle size={16} />
//                             </button>
//                           </>
//                         )}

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
//           <div className="centers-pagination">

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

//       {/* CREATE CENTER MODAL */}

//       {showCreateForm && (
//         <div
//           className="center-modal-overlay"
//           onClick={closeCreateForm}
//         >
//           <div
//             className="center-modal create-center-modal"
//             onClick={(e) => e.stopPropagation()}
//           >

//             <div className="center-modal-header">
//               <div>
//                 <span>NEW LEARNING CENTER</span>
//                 <h3>Create Center</h3>
//               </div>

//               <button
//                 type="button"
//                 onClick={closeCreateForm}
//                 disabled={creating}
//               >
//                 <X size={20} />
//               </button>
//             </div>

//             <form
//               className="create-center-form"
//               onSubmit={handleCreateCenter}
//             >

//               {/* OWNER */}

//               <div className="create-center-section">

//                 <h4>
//                   <UserRound size={17} />
//                   Center Owner
//                 </h4>

//                 <label>Search for an owner</label>

//                 <div className="centers-search owner-search">
//                   <Search size={17} />

//                   <input
//                     type="text"
//                     placeholder="Search by name or email..."
//                     value={ownerSearch}
//                     onChange={(e) => setOwnerSearch(e.target.value)}
//                   />
//                 </div>

//                 <label htmlFor="center-owner">
//                   Select Owner *
//                 </label>

//                 <select
//                   id="center-owner"
//                   value={form.owner}
//                   onChange={(e) =>
//                     setForm((prev) => ({
//                       ...prev,
//                       owner: e.target.value
//                     }))
//                   }
//                   required
//                   disabled={ownersLoading}
//                 >
//                   <option value="">
//                     {ownersLoading
//                       ? "Loading center owners..."
//                       : "Choose center owner"}
//                   </option>

//                   {owners.map((owner) => (
//                     <option
//                       key={owner._id}
//                       value={owner._id}
//                     >
//                       {owner.fullName} — {owner.email}
//                     </option>
//                   ))}
//                 </select>

//                 {ownersLoading && (
//                   <small>
//                     Loading available center owners...
//                   </small>
//                 )}

//                 {!ownersLoading && ownersError && (
//                   <small className="text-danger">
//                     {ownersError}
//                   </small>
//                 )}

//                 {!ownersLoading &&
//                   !ownersError &&
//                   owners.length === 0 && (
//                     <div className="center-warning">
//                       <AlertCircle size={18} />

//                       <span>
//                         No center owners found. Create a user with
//                         centerOwner role first.
//                       </span>
//                     </div>
//                   )}

//                 {!ownersLoading && owners.length > 0 && (
//                   <small>
//                     {owners.length} center owner(s) available.
//                   </small>
//                 )}

//               </div>

//               {/* CENTER INFORMATION */}

//               <div className="create-center-section">

//                 <h4>
//                   <Building2 size={17} />
//                   Center Information
//                 </h4>

//                 <label>Center Name *</label>

//                 <input
//                   name="name"
//                   value={form.name}
//                   onChange={handleFormChange}
//                   placeholder="Enter center name"
//                   minLength={3}
//                   maxLength={150}
//                   required
//                 />

//                 <label>Description</label>

//                 <textarea
//                   name="description"
//                   value={form.description}
//                   onChange={handleFormChange}
//                   placeholder="Write a short description..."
//                   rows={3}
//                   maxLength={2000}
//                 />

//                 <div className="create-center-grid">

//                   <div>
//                     <label>Contact Phone *</label>

//                     <input
//                       name="contactPhone"
//                       type="tel"
//                       value={form.contactPhone}
//                       onChange={handleFormChange}
//                       placeholder="01XXXXXXXXX"
//                       required
//                     />
//                   </div>

//                   <div>
//                     <label>Contact Email</label>

//                     <input
//                       name="contactEmail"
//                       type="email"
//                       value={form.contactEmail}
//                       onChange={handleFormChange}
//                       placeholder="center@example.com"
//                     />
//                   </div>

//                 </div>

//               </div>

//               {/* ADDRESS */}

//               <div className="create-center-section">

//                 <h4>
//                   <MapPin size={17} />
//                   Center Address
//                 </h4>

//                 <div className="create-center-grid">

//                   <div>
//                     <label>City *</label>

//                     <input
//                       name="city"
//                       value={form.city}
//                       onChange={handleFormChange}
//                       placeholder="Mansoura"
//                       required
//                     />
//                   </div>

//                   <div>
//                     <label>Area</label>

//                     <input
//                       name="area"
//                       value={form.area}
//                       onChange={handleFormChange}
//                       placeholder="Area"
//                     />
//                   </div>

//                 </div>

//                 <label>Street</label>

//                 <input
//                   name="street"
//                   value={form.street}
//                   onChange={handleFormChange}
//                   placeholder="Street name"
//                 />

//                 <label>Additional Details</label>

//                 <textarea
//                   name="details"
//                   value={form.details}
//                   onChange={handleFormChange}
//                   placeholder="Building number, landmarks..."
//                   rows={2}
//                 />

//               </div>

//               {/* SUBJECTS */}

//               <div className="create-center-section">

//                 <h4>
//                   <BookOpen size={17} />
//                   Available Subjects
//                 </h4>

//                 <div className="center-subjects-grid">

//                   {SUBJECTS.map((subject) => (
//                     <label
//                       key={subject.value}
//                       className={`center-subject-option ${
//                         form.subjects.includes(subject.value)
//                           ? "selected"
//                           : ""
//                       }`}
//                     >

//                       <input
//                         type="checkbox"
//                         checked={form.subjects.includes(subject.value)}
//                         onChange={() => toggleSubject(subject.value)}
//                       />

//                       {subject.label}

//                     </label>
//                   ))}

//                 </div>

//               </div>

//               {/* NOTICE */}

//               <div className="create-center-notice">
//                 <CheckCircle size={18} />

//                 <span>
//                   Centers created by the admin will be approved
//                   automatically.
//                 </span>
//               </div>

//               {/* ACTIONS */}

//               <div className="create-center-actions">

//                 <button
//                   type="button"
//                   className="create-center-cancel"
//                   onClick={closeCreateForm}
//                   disabled={creating}
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   className="centers-create-btn"
//                   disabled={
//                     creating ||
//                     ownersLoading ||
//                     owners.length === 0 ||
//                     !form.owner
//                   }
//                 >
//                   {creating ? (
//                     <>
//                       <span className="spinner-border spinner-border-sm" />
//                       Creating...
//                     </>
//                   ) : (
//                     <>
//                       <Plus size={17} />
//                       Create Center
//                     </>
//                   )}
//                 </button>

//               </div>

//             </form>

//           </div>
//         </div>
//       )}

//       {/* DETAILS LOADING */}

//       {detailsLoading && (
//         <div className="center-modal-overlay">
//           <div className="center-modal-loading">
//             <div className="spinner-border text-primary" />
//             <p>Loading center details...</p>
//           </div>
//         </div>
//       )}

//       {/* CENTER DETAILS / REJECTION MODAL */}

//       {selectedCenter && (
//         <div
//           className="center-modal-overlay"
//           onClick={closeModal}
//         >
//           <div
//             className="center-modal"
//             onClick={(e) => e.stopPropagation()}
//           >

//             <div className="center-modal-header">

//               <div>
//                 <span>
//                   {showRejectForm
//                     ? "REJECT CENTER"
//                     : "CENTER DETAILS"}
//                 </span>

//                 <h3>{selectedCenter.name}</h3>
//               </div>

//               <button onClick={closeModal}>
//                 <X size={20} />
//               </button>

//             </div>

//             <div className="center-modal-body">

//               {showRejectForm ? (
//                 <>

//                   <div className="center-warning">
//                     <AlertCircle size={20} />

//                     <span>
//                       Please provide a reason for rejecting this center.
//                     </span>
//                   </div>

//                   <textarea
//                     rows="4"
//                     value={rejectionReason}
//                     onChange={(e) =>
//                       setRejectionReason(e.target.value)
//                     }
//                     placeholder="Write rejection reason..."
//                   />

//                   <button
//                     className="center-confirm-reject"
//                     disabled={
//                       !rejectionReason.trim() ||
//                       updatingId === selectedCenter._id
//                     }
//                     onClick={() =>
//                       updateCenterStatus(
//                         selectedCenter,
//                         "rejected"
//                       )
//                     }
//                   >
//                     {updatingId === selectedCenter._id
//                       ? "Processing..."
//                       : "Confirm Rejection"}
//                   </button>

//                 </>
//               ) : (
//                 <>

//                   <p>
//                     <Building2 size={16} />
//                     <strong> Center:</strong>{" "}
//                     {selectedCenter.name}
//                   </p>

//                   <p>
//                     <Users size={16} />
//                     <strong> Owner:</strong>{" "}
//                     {getOwnerName(selectedCenter)}
//                   </p>

//                   <p>
//                     <Mail size={16} />
//                     <strong> Email:</strong>{" "}
//                     {selectedCenter.contactEmail ||
//                       getOwnerEmail(selectedCenter)}
//                   </p>

//                   <p>
//                     <Phone size={16} />
//                     <strong> Phone:</strong>{" "}
//                     {selectedCenter.contactPhone || "—"}
//                   </p>

//                   <p>
//                     <MapPin size={16} />
//                     <strong> Location:</strong>{" "}
//                     {getLocation(selectedCenter.address)}
//                   </p>

//                   <p>
//                     <strong>Status:</strong>{" "}
//                     <span className={`center-status ${selectedCenter.status}`}>
//                       {getStatusLabel(selectedCenter.status)}
//                     </span>
//                   </p>

//                   <p>
//                     <strong>Description:</strong>{" "}
//                     {selectedCenter.description ||
//                       "No description provided"}
//                   </p>

//                   <p>
//                     <strong>Created:</strong>{" "}
//                     {formatDate(selectedCenter.createdAt)}
//                   </p>

//                   {selectedCenter.rejectionReason && (
//                     <p>
//                       <strong>Rejection reason:</strong>{" "}
//                       {selectedCenter.rejectionReason}
//                     </p>
//                   )}

//                 </>
//               )}

//             </div>

//           </div>
//         </div>
//       )}

//     </div>
//   );
// };

// export default AdminCenters;



import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Building2,
  MapPin,
  CalendarDays,
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  AlertCircle,
  Mail,
  Phone,
  Users,
  Plus,
  X,
  UserRound,
  BookOpen,
  Image as ImageIcon,
  Trash2,
  Upload,
  GraduationCap
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../../services/api";
import "./AdminCenters.css";

const LIMIT = 10;

const STATUSES = [
  { value: "", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" }
];

const SUBJECTS = [
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const createEmptyCenter = () => ({
  id: crypto.randomUUID(),
  name: "",
  description: "",
  contactPhone: "",
  contactEmail: "",
  city: "",
  area: "",
  street: "",
  details: "",
  subjects: [],
  logo: null,
  coverImage: null,
  logoPreview: "",
  coverPreview: ""
});

const INITIAL_OWNER = {
  fullName: "",
  email: "",
  phone: "",
  password: ""
};

const getCentersFromResponse = (response) => {
  const data = response?.data?.data;

  return {
    centers: data?.centers || [],
    pagination: data?.pagination || {
      currentPage: 1,
      totalPages: 1,
      totalCenters: 0
    }
  };
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
};

const getStatusLabel = (status) => {
  const labels = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    suspended: "Suspended"
  };

  return labels[status] || "Unknown";
};

const getOwnerName = (center) => {
  if (!center?.owner) return "—";

  if (typeof center.owner === "string") {
    return center.owner;
  }

  return center.owner.fullName || "—";
};

const getOwnerEmail = (center) => {
  if (!center?.owner || typeof center.owner === "string") {
    return "—";
  }

  return center.owner.email || "—";
};

const getLocation = (address) => {
  if (!address) return "Location not provided";

  if (typeof address === "string") return address;

  return [
    address.street,
    address.area,
    address.city,
    address.details
  ].filter(Boolean).join(", ") || "Location not provided";
};

const AdminCenters = () => {
  const [centers, setCenters] = useState([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCenters, setTotalCenters] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const [selectedCenter, setSelectedCenter] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  // CREATE OWNER + CENTERS
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [owner, setOwner] = useState(INITIAL_OWNER);
  const [centerForms, setCenterForms] = useState([
    createEmptyCenter()
  ]);

  // FETCH CENTERS
  const fetchCenters = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        page,
        limit: LIMIT
      };

      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const response = await api.get("/centers", { params });
      const result = getCentersFromResponse(response);

      setCenters(result.centers);
      setTotalPages(result.pagination.totalPages || 1);
      setTotalCenters(result.pagination.totalCenters || 0);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load centers"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  // OWNER INPUT
  const handleOwnerChange = (e) => {
    const { name, value } = e.target;

    setOwner((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // CENTER INPUT
  const updateCenter = (id, field, value) => {
    setCenterForms((prev) =>
      prev.map((center) =>
        center.id === id
          ? { ...center, [field]: value }
          : center
      )
    );
  };

  const toggleSubject = (centerId, subject) => {
    setCenterForms((prev) =>
      prev.map((center) => {
        if (center.id !== centerId) return center;

        const exists = center.subjects.includes(subject);

        return {
          ...center,
          subjects: exists
            ? center.subjects.filter((item) => item !== subject)
            : [...center.subjects, subject]
        };
      })
    );
  };

  // IMAGE UPLOAD + PREVIEW
  const handleImageChange = (centerId, field, file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must not exceed 5 MB");
      return;
    }

    const preview = URL.createObjectURL(file);

    setCenterForms((prev) =>
      prev.map((center) => {
        if (center.id !== centerId) return center;

        const oldPreview =
          field === "logo"
            ? center.logoPreview
            : center.coverPreview;

        if (oldPreview) URL.revokeObjectURL(oldPreview);

        return {
          ...center,
          [field]: file,
          [field === "logo" ? "logoPreview" : "coverPreview"]:
            preview
        };
      })
    );
  };

  const removeImage = (centerId, field) => {
    setCenterForms((prev) =>
      prev.map((center) => {
        if (center.id !== centerId) return center;

        const previewField =
          field === "logo" ? "logoPreview" : "coverPreview";

        if (center[previewField]) {
          URL.revokeObjectURL(center[previewField]);
        }

        return {
          ...center,
          [field]: null,
          [previewField]: ""
        };
      })
    );
  };

  // ADD / REMOVE CENTER
  const addCenterForm = () => {
    setCenterForms((prev) => [
      ...prev,
      createEmptyCenter()
    ]);
  };

  const removeCenterForm = (id) => {
    if (centerForms.length === 1) {
      toast.error("At least one center is required");
      return;
    }

    const center = centerForms.find((item) => item.id === id);

    if (center?.logoPreview) {
      URL.revokeObjectURL(center.logoPreview);
    }

    if (center?.coverPreview) {
      URL.revokeObjectURL(center.coverPreview);
    }

    setCenterForms((prev) =>
      prev.filter((center) => center.id !== id)
    );
  };

  // RESET FORM
  const resetCreateForm = () => {
    centerForms.forEach((center) => {
      if (center.logoPreview) URL.revokeObjectURL(center.logoPreview);
      if (center.coverPreview) URL.revokeObjectURL(center.coverPreview);
    });

    setOwner(INITIAL_OWNER);
    setCenterForms([createEmptyCenter()]);
  };

  const closeCreateForm = () => {
    if (creating) return;

    setShowCreateForm(false);
    resetCreateForm();
  };

  // CREATE OWNER WITH MULTIPLE CENTERS
  const handleCreateOwnerAndCenters = async (e) => {
    e.preventDefault();

    if (owner.fullName.trim().length < 3) {
      toast.error("Owner name must be at least 3 characters");
      return;
    }

    if (!owner.email.trim()) {
      toast.error("Owner email is required");
      return;
    }

    if (owner.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    if (centerForms.length === 0) {
      toast.error("Add at least one center");
      return;
    }

    for (let i = 0; i < centerForms.length; i++) {
      const center = centerForms[i];

      if (center.name.trim().length < 3) {
        toast.error(`Center ${i + 1}: Name must be at least 3 characters`);
        return;
      }

      if (!center.contactPhone.trim()) {
        toast.error(`Center ${i + 1}: Contact phone is required`);
        return;
      }

      if (!center.city.trim()) {
        toast.error(`Center ${i + 1}: City is required`);
        return;
      }
    }

    try {
      setCreating(true);

      const formData = new FormData();

      const ownerPayload = {
        fullName: owner.fullName.trim(),
        email: owner.email.trim().toLowerCase(),
        phone: owner.phone.trim(),
        password: owner.password
      };

      const centersPayload = centerForms.map((center) => ({
        name: center.name.trim(),
        description: center.description.trim(),
        contactPhone: center.contactPhone.trim(),
        contactEmail: center.contactEmail.trim(),
        address: {
          city: center.city.trim(),
          area: center.area.trim(),
          street: center.street.trim(),
          details: center.details.trim()
        },
        subjects: center.subjects
      }));

      formData.append("owner", JSON.stringify(ownerPayload));
      formData.append("centers", JSON.stringify(centersPayload));

      centerForms.forEach((center, index) => {
        if (center.logo) {
          formData.append(`center_${index}_logo`, center.logo);
        }

        if (center.coverImage) {
          formData.append(
            `center_${index}_coverImage`,
            center.coverImage
          );
        }
      });

      // This endpoint will be implemented in the backend next.
      await api.post(
        "/centers/admin/create-owner-with-centers",
        formData
      );

      toast.success("Owner and centers created successfully");

      setShowCreateForm(false);
      resetCreateForm();
      setPage(1);

      await fetchCenters();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to create owner and centers"
      );
    } finally {
      setCreating(false);
    }
  };

  // VIEW CENTER DETAILS
  const handleViewCenter = async (centerId) => {
    try {
      setDetailsLoading(true);
      setSelectedCenter(null);
      setShowRejectForm(false);

      const response = await api.get(`/centers/${centerId}`);
      const center = response?.data?.data?.center;

      if (!center) {
        toast.error("Center details not found");
        return;
      }

      setSelectedCenter(center);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to load center details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // APPROVE / REJECT
  const updateCenterStatus = async (center, nextStatus) => {
    if (!center?._id) return;

    if (!["approved", "rejected"].includes(nextStatus)) return;

    if (nextStatus === "rejected" && !rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }

    try {
      setUpdatingId(center._id);

      const body = { status: nextStatus };

      if (nextStatus === "rejected") {
        body.rejectionReason = rejectionReason.trim();
      }

      await api.patch(
        `/centers/${center._id}/review`,
        body
      );

      toast.success(`Center ${nextStatus} successfully`);

      setSelectedCenter(null);
      setShowRejectForm(false);
      setRejectionReason("");

      await fetchCenters();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        `Failed to ${nextStatus} center`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const closeDetailsModal = () => {
    setSelectedCenter(null);
    setShowRejectForm(false);
    setRejectionReason("");
  };

  return (
    <div className="admin-centers-page">

      {/* HEADER */}
      <div className="admin-centers-heading">
        <div>
          <span className="admin-centers-eyebrow">
            MANAGEMENT
          </span>

          <h1>Learning Centers</h1>

          <p>
            Manage learning centers and review registration requests.
          </p>
        </div>

        <div className="centers-header-actions">
          <button
            className="centers-refresh-btn"
            onClick={fetchCenters}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            Refresh
          </button>

          <button
            className="centers-create-btn"
            onClick={() => setShowCreateForm(true)}
          >
            <Plus size={18} />
            Create Owner & Centers
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="centers-summary">
        <div className="centers-summary-card">
          <div className="centers-summary-icon purple">
            <Building2 size={21} />
          </div>

          <div>
            <span>Total Centers</span>
            <h3>{totalCenters}</h3>
          </div>
        </div>

        <div className="centers-summary-card">
          <div className="centers-summary-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending On This Page</span>
            <h3>
              {centers.filter((center) => center.status === "pending").length}
            </h3>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="centers-toolbar">
        <div className="centers-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search centers..."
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
          {STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {/* TABLE */}
      <div className="centers-table-card">
        <div className="centers-table-header">
          <div>
            <h3>All Centers</h3>
            <p>Review and manage registered learning centers.</p>
          </div>

          <span>{totalCenters} Centers</span>
        </div>

        {loading ? (
          <div className="centers-state">
            <div className="spinner-border text-primary" />
            <p>Loading centers...</p>
          </div>
        ) : centers.length === 0 ? (
          <div className="centers-state">
            <Building2 size={38} />
            <h4>No centers found</h4>
            <p>There are no centers matching your filters.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="centers-table">
              <thead>
                <tr>
                  <th>Center</th>
                  <th>Owner</th>
                  <th>Location</th>
                  <th>Created</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {centers.map((center) => (
                  <tr key={center._id}>
                    <td>
                      <div className="center-info">
                        <div className="center-logo">
                          {center.logo?.url ? (
                            <img src={center.logo.url} alt={center.name} />
                          ) : (
                            <Building2 size={20} />
                          )}
                        </div>

                        <div>
                          <strong>{center.name}</strong>
                          <small>
                            {center.contactEmail || "No email"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div>
                        <strong className="center-owner-name">
                          {getOwnerName(center)}
                        </strong>
                        <small className="center-owner-email">
                          {getOwnerEmail(center)}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className="center-location">
                        <MapPin size={15} />
                        <span>{getLocation(center.address)}</span>
                      </div>
                    </td>

                    <td>
                      <div className="center-date">
                        <CalendarDays size={15} />
                        {formatDate(center.createdAt)}
                      </div>
                    </td>

                    <td>
                      <span className={`center-status ${center.status}`}>
                        {getStatusLabel(center.status)}
                      </span>
                    </td>

                    <td>
                      <div className="center-actions">
                        <button
                          className="center-action view"
                          title="View details"
                          onClick={() => handleViewCenter(center._id)}
                        >
                          <Eye size={16} />
                        </button>

                        {center.status === "pending" && (
                          <>
                            <button
                              className="center-action approve"
                              title="Approve center"
                              disabled={updatingId === center._id}
                              onClick={() =>
                                updateCenterStatus(center, "approved")
                              }
                            >
                              <CheckCircle size={16} />
                            </button>

                            <button
                              className="center-action reject"
                              title="Reject center"
                              disabled={updatingId === center._id}
                              onClick={() => {
                                setSelectedCenter(center);
                                setShowRejectForm(true);
                                setRejectionReason("");
                              }}
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="centers-pagination">
            <span>Page {page} of {totalPages}</span>

            <div>
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE OWNER + CENTERS MODAL */}
      {showCreateForm && (
        <div
          className="center-modal-overlay"
          onClick={closeCreateForm}
        >
          <div
            className="center-modal create-center-modal owner-create-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="center-modal-header">
              <div>
                <span>NEW CENTER OWNER</span>
                <h3>Create Owner & Learning Centers</h3>
              </div>

              <button
                type="button"
                onClick={closeCreateForm}
                disabled={creating}
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="create-center-form"
              onSubmit={handleCreateOwnerAndCenters}
            >

              {/* OWNER INFORMATION */}
              <div className="create-center-section">
                <h4>
                  <UserRound size={17} />
                  Owner Account Information
                </h4>

                <div className="create-center-grid">
                  <div>
                    <label>Full Name *</label>
                    <input
                      name="fullName"
                      value={owner.fullName}
                      onChange={handleOwnerChange}
                      placeholder="Owner full name"
                      minLength={3}
                      required
                    />
                  </div>

                  <div>
                    <label>Phone Number</label>
                    <input
                      name="phone"
                      type="tel"
                      value={owner.phone}
                      onChange={handleOwnerChange}
                      placeholder="01XXXXXXXXX"
                    />
                  </div>
                </div>

                <div className="create-center-grid">
                  <div>
                    <label>Email Address *</label>
                    <input
                      name="email"
                      type="email"
                      value={owner.email}
                      onChange={handleOwnerChange}
                      placeholder="owner@example.com"
                      required
                    />
                  </div>

                  <div>
                    <label>Password *</label>
                    <input
                      name="password"
                      type="password"
                      value={owner.password}
                      onChange={handleOwnerChange}
                      placeholder="Minimum 8 characters"
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                <small>
                  An account with the Center Owner role will be created.
                </small>
              </div>

              <div className="owner-centers-divider">
                <div>
                  <h4>
                    <Building2 size={18} />
                    Owner's Learning Centers
                  </h4>
                  <p>
                    Add one or more centers to this owner.
                  </p>
                </div>

                <span>{centerForms.length} Center(s)</span>
              </div>

              {/* DYNAMIC CENTERS */}
              {centerForms.map((center, index) => (
                <div className="owner-center-card" key={center.id}>
                  <div className="owner-center-card-header">
                    <div>
                      <span>CENTER {index + 1}</span>
                      <h4>
                        {center.name.trim() || `New Center ${index + 1}`}
                      </h4>
                    </div>

                    {centerForms.length > 1 && (
                      <button
                        type="button"
                        className="remove-center-btn"
                        onClick={() => removeCenterForm(center.id)}
                        disabled={creating}
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    )}
                  </div>

                  {/* CENTER DETAILS */}
                  <div className="create-center-section">
                    <h4>
                      <Building2 size={17} />
                      Center Information
                    </h4>

                    <label>Center Name *</label>
                    <input
                      value={center.name}
                      onChange={(e) =>
                        updateCenter(center.id, "name", e.target.value)
                      }
                      placeholder="Enter center name"
                      minLength={3}
                      maxLength={150}
                      required
                    />

                    <label>Description</label>
                    <textarea
                      value={center.description}
                      onChange={(e) =>
                        updateCenter(center.id, "description", e.target.value)
                      }
                      placeholder="Write a short description..."
                      rows={3}
                      maxLength={2000}
                    />

                    <div className="create-center-grid">
                      <div>
                        <label>Contact Phone *</label>
                        <input
                          type="tel"
                          value={center.contactPhone}
                          onChange={(e) =>
                            updateCenter(
                              center.id,
                              "contactPhone",
                              e.target.value
                            )
                          }
                          placeholder="01XXXXXXXXX"
                          required
                        />
                      </div>

                      <div>
                        <label>Contact Email</label>
                        <input
                          type="email"
                          value={center.contactEmail}
                          onChange={(e) =>
                            updateCenter(
                              center.id,
                              "contactEmail",
                              e.target.value
                            )
                          }
                          placeholder="center@example.com"
                        />
                      </div>
                    </div>
                  </div>

                  {/* IMAGES */}
                  <div className="create-center-section">
                    <h4>
                      <ImageIcon size={17} />
                      Center Images
                    </h4>

                    <div className="center-image-upload-grid">

                      {/* LOGO */}
                      <div className="center-image-upload">
                        <label>Center Logo</label>

                        <div className="center-logo-preview">
                          {center.logoPreview ? (
                            <img
                              src={center.logoPreview}
                              alt="Center logo preview"
                            />
                          ) : (
                            <Building2 size={32} />
                          )}
                        </div>

                        <label className="image-upload-btn">
                          <Upload size={15} />
                          Choose Logo
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) =>
                              handleImageChange(
                                center.id,
                                "logo",
                                e.target.files?.[0]
                              )
                            }
                          />
                        </label>

                        {center.logo && (
                          <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() => removeImage(center.id, "logo")}
                          >
                            <X size={14} />
                            Remove image
                          </button>
                        )}
                      </div>

                      {/* COVER */}
                      <div className="center-image-upload">
                        <label>Cover Image</label>

                        <div className="center-cover-preview">
                          {center.coverPreview ? (
                            <img
                              src={center.coverPreview}
                              alt="Center cover preview"
                            />
                          ) : (
                            <ImageIcon size={32} />
                          )}
                        </div>

                        <label className="image-upload-btn">
                          <Upload size={15} />
                          Choose Cover
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) =>
                              handleImageChange(
                                center.id,
                                "coverImage",
                                e.target.files?.[0]
                              )
                            }
                          />
                        </label>

                        {center.coverImage && (
                          <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() =>
                              removeImage(center.id, "coverImage")
                            }
                          >
                            <X size={14} />
                            Remove image
                          </button>
                        )}
                      </div>
                    </div>

                    <small>
                      Supported image formats. Maximum size: 5 MB per image.
                    </small>
                  </div>

                  {/* ADDRESS */}
                  <div className="create-center-section">
                    <h4>
                      <MapPin size={17} />
                      Center Address
                    </h4>

                    <div className="create-center-grid">
                      <div>
                        <label>City *</label>
                        <input
                          value={center.city}
                          onChange={(e) =>
                            updateCenter(center.id, "city", e.target.value)
                          }
                          placeholder="Mansoura"
                          required
                        />
                      </div>

                      <div>
                        <label>Area</label>
                        <input
                          value={center.area}
                          onChange={(e) =>
                            updateCenter(center.id, "area", e.target.value)
                          }
                          placeholder="Area"
                        />
                      </div>
                    </div>

                    <label>Street</label>
                    <input
                      value={center.street}
                      onChange={(e) =>
                        updateCenter(center.id, "street", e.target.value)
                      }
                      placeholder="Street name"
                    />

                    <label>Additional Details</label>
                    <textarea
                      value={center.details}
                      onChange={(e) =>
                        updateCenter(center.id, "details", e.target.value)
                      }
                      placeholder="Building number, landmarks..."
                      rows={2}
                    />
                  </div>

                  {/* SUBJECTS */}
                  <div className="create-center-section">
                    <h4>
                      <BookOpen size={17} />
                      Available Subjects
                    </h4>

                    <div className="center-subjects-grid">
                      {SUBJECTS.map((subject) => (
                        <label
                          key={subject.value}
                          className={`center-subject-option ${
                            center.subjects.includes(subject.value)
                              ? "selected"
                              : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={center.subjects.includes(subject.value)}
                            onChange={() =>
                              toggleSubject(center.id, subject.value)
                            }
                          />
                          {subject.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {/* ADD ANOTHER CENTER */}
              <button
                type="button"
                className="add-another-center-btn"
                onClick={addCenterForm}
                disabled={creating}
              >
                <Plus size={17} />
                Add Another Center
              </button>

              {/* NOTICE */}
              <div className="create-center-notice">
                <CheckCircle size={18} />
                <span>
                  All centers created by the admin will be approved
                  automatically.
                </span>
              </div>

              {/* ACTIONS */}
              <div className="create-center-actions">
                <button
                  type="button"
                  className="create-center-cancel"
                  onClick={closeCreateForm}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="centers-create-btn"
                  disabled={creating}
                >
                  {creating ? (
                    <>
                      <span className="spinner-border spinner-border-sm" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Owner & Centers
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILS LOADING */}
      {detailsLoading && (
        <div className="center-modal-overlay">
          <div className="center-modal-loading">
            <div className="spinner-border text-primary" />
            <p>Loading center details...</p>
          </div>
        </div>
      )}

      {/* DETAILS / REJECTION */}
      {selectedCenter && (
        <div
          className="center-modal-overlay"
          onClick={closeDetailsModal}
        >
          <div
            className="center-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="center-modal-header">
              <div>
                <span>
                  {showRejectForm ? "REJECT CENTER" : "CENTER DETAILS"}
                </span>
                <h3>{selectedCenter.name}</h3>
              </div>

              <button onClick={closeDetailsModal}>
                <X size={20} />
              </button>
            </div>

            <div className="center-modal-body">
              {showRejectForm ? (
                <>
                  <div className="center-warning">
                    <AlertCircle size={20} />
                    <span>
                      Please provide a reason for rejecting this center.
                    </span>
                  </div>

                  <textarea
                    rows="4"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Write rejection reason..."
                  />

                  <button
                    className="center-confirm-reject"
                    disabled={
                      !rejectionReason.trim() ||
                      updatingId === selectedCenter._id
                    }
                    onClick={() =>
                      updateCenterStatus(selectedCenter, "rejected")
                    }
                  >
                    {updatingId === selectedCenter._id
                      ? "Processing..."
                      : "Confirm Rejection"}
                  </button>
                </>
              ) : (
                <>
                  {selectedCenter.coverImage?.url && (
                    <img
                      className="center-details-cover"
                      src={selectedCenter.coverImage.url}
                      alt={selectedCenter.name}
                    />
                  )}

                  {selectedCenter.logo?.url && (
                    <img
                      className="center-details-logo"
                      src={selectedCenter.logo.url}
                      alt={`${selectedCenter.name} logo`}
                    />
                  )}

                  <p>
                    <Building2 size={16} />
                    <strong> Center:</strong> {selectedCenter.name}
                  </p>

                  <p>
                    <Users size={16} />
                    <strong> Owner:</strong> {getOwnerName(selectedCenter)}
                  </p>

                  <p>
                    <Mail size={16} />
                    <strong> Email:</strong>{" "}
                    {selectedCenter.contactEmail || getOwnerEmail(selectedCenter)}
                  </p>

                  <p>
                    <Phone size={16} />
                    <strong> Phone:</strong> {selectedCenter.contactPhone || "—"}
                  </p>

                  <p>
                    <MapPin size={16} />
                    <strong> Location:</strong>{" "}
                    {getLocation(selectedCenter.address)}
                  </p>

                  <p>
                    <strong>Status:</strong>{" "}
                    <span className={`center-status ${selectedCenter.status}`}>
                      {getStatusLabel(selectedCenter.status)}
                    </span>
                  </p>

                  <p>
                    <strong>Description:</strong>{" "}
                    {selectedCenter.description || "No description provided"}
                  </p>

                  <p>
                    <strong>Created:</strong>{" "}
                    {formatDate(selectedCenter.createdAt)}
                  </p>

                  {selectedCenter.rejectionReason && (
                    <p>
                      <strong>Rejection reason:</strong>{" "}
                      {selectedCenter.rejectionReason}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCenters;
