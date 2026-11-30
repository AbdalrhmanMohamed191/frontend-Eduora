
// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import {
//   BookOpen,
//   Search,
//   RefreshCw,
//   PlayCircle,
//   Clock,
//   CalendarDays,
//   GraduationCap,
//   Building2,
//   FileText,
//   Download,
//   X,
//   ChevronLeft,
//   ChevronRight,
//   AlertCircle,
//   Video,
//   BookMarked,
//   Filter,
//   ExternalLink
// } from "lucide-react";

// import api from "../../../services/api";
// import "./StudentLessons.css";

// const SUBJECTS = [
//   { value: "", label: "All Subjects" },
//   { value: "chemistry", label: "Chemistry" },
//   { value: "mathematics", label: "Mathematics" },
//   { value: "arabic", label: "Arabic" },
//   { value: "biology", label: "Biology" },
//   { value: "physics", label: "Physics" },
//   { value: "english", label: "English" },
//   { value: "other", label: "Other" }
// ];

// const PAGE_LIMIT = 9;

// const getSubjectLabel = (subject) => {
//   return (
//     SUBJECTS.find((item) => item.value === subject)?.label ||
//     subject ||
//     "General"
//   );
// };

// const formatDate = (date) => {
//   if (!date) return "Recently published";

//   return new Date(date).toLocaleDateString("en-US", {
//     month: "short",
//     day: "numeric",
//     year: "numeric"
//   });
// };

// const formatDuration = (duration) => {
//   if (!duration || duration <= 0) return "No duration specified";

//   return `${duration} min`;
// };

// const getFileIcon = (fileType) => {
//   switch (fileType) {
//     case "pdf":
//       return FileText;
//     case "image":
//       return BookOpen;
//     case "document":
//       return FileText;
//     default:
//       return Download;
//   }
// };

// const StudentLessons = () => {
//   const [lessons, setLessons] = useState([]);
//   const [centers, setCenters] = useState([]);

//   const [selectedCenter, setSelectedCenter] = useState("");
//   const [selectedSubject, setSelectedSubject] = useState("");

//   const [searchTerm, setSearchTerm] = useState("");

//   const [selectedLesson, setSelectedLesson] = useState(null);
//   const [showDetails, setShowDetails] = useState(false);

//   const [loading, setLoading] = useState(true);
//   const [detailsLoading, setDetailsLoading] = useState(false);
//   const [error, setError] = useState("");

//   const [pagination, setPagination] = useState({
//     page: 1,
//     limit: PAGE_LIMIT,
//     total: 0,
//     totalPages: 0
//   });

//   // ============================================
//   // FETCH LESSONS
//   // ============================================

//   const fetchLessons = useCallback(async (page = 1) => {
//     try {
//       setLoading(true);
//       setError("");

//       const params = {
//         page,
//         limit: PAGE_LIMIT
//       };

//       if (selectedCenter) {
//         params.centerId = selectedCenter;
//       }

//       if (selectedSubject) {
//         params.subject = selectedSubject;
//       }

//       const response = await api.get(
//         "/student-content/lessons",
//         { params }
//       );

//       const data = response.data?.data || {};

//       setLessons(data.lessons || []);

//       setPagination(
//         data.pagination || {
//           page: 1,
//           limit: PAGE_LIMIT,
//           total: 0,
//           totalPages: 0
//         }
//       );
//     } catch (err) {
//       console.error("Fetch Student Lessons Error:", err);

//       setLessons([]);
//       setError(
//         err.response?.data?.message ||
//         "Failed to load lessons. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [selectedCenter, selectedSubject]);

//   useEffect(() => {
//     fetchLessons(1);
//   }, [fetchLessons]);

//   // ============================================
//   // FETCH STUDENT CENTERS
//   // ============================================

//   const fetchCenters = useCallback(async () => {
//     try {
//       const response = await api.get("/centers/my-enrollments");

//       const data = response.data?.data || {};

//       setCenters(
//         data.centers ||
//         data.enrollments ||
//         []
//       );
//     } catch (err) {
//       console.error("Fetch Student Centers Error:", err);
//     }
//   }, []);

//   useEffect(() => {
//     fetchCenters();
//   }, [fetchCenters]);

//   // ============================================
//   // SEARCH
//   // ============================================

//   const filteredLessons = useMemo(() => {
//     const normalizedSearch = searchTerm.trim().toLowerCase();

//     if (!normalizedSearch) return lessons;

//     return lessons.filter((lesson) => {
//       const title = lesson.title?.toLowerCase() || "";
//       const description = lesson.description?.toLowerCase() || "";
//       const subject = getSubjectLabel(lesson.subject).toLowerCase();
//       const teacher = lesson.teacher?.fullName?.toLowerCase() || "";
//       const center = lesson.center?.name?.toLowerCase() || "";

//       return (
//         title.includes(normalizedSearch) ||
//         description.includes(normalizedSearch) ||
//         subject.includes(normalizedSearch) ||
//         teacher.includes(normalizedSearch) ||
//         center.includes(normalizedSearch)
//       );
//     });
//   }, [lessons, searchTerm]);

//   // ============================================
//   // OPEN LESSON DETAILS
//   // ============================================

//   const handleOpenLesson = async (lesson) => {
//     try {
//       setShowDetails(true);
//       setDetailsLoading(true);
//       setSelectedLesson(null);

//       const response = await api.get(
//         `/student-content/lessons/${lesson._id}`
//       );

//       setSelectedLesson(response.data?.data?.lesson || null);
//     } catch (err) {
//       console.error("Fetch Lesson Details Error:", err);

//       setShowDetails(false);

//       setError(
//         err.response?.data?.message ||
//         "Failed to load lesson details."
//       );
//     } finally {
//       setDetailsLoading(false);
//     }
//   };

//   const handleCloseDetails = () => {
//     setShowDetails(false);
//     setSelectedLesson(null);
//   };

//   // ============================================
//   // PAGINATION
//   // ============================================

//   const handlePageChange = (page) => {
//     if (
//       page < 1 ||
//       page > pagination.totalPages ||
//       page === pagination.page
//     ) {
//       return;
//     }

//     fetchLessons(page);
//     window.scrollTo({
//       top: 0,
//       behavior: "smooth"
//     });
//   };

//   // ============================================
//   // RENDER
//   // ============================================

//   return (
//     <div className="student-lessons-page">

//       {/* PAGE HEADER */}
//       <div className="student-lessons-header">
//         <div>
//           <div className="student-lessons-eyebrow">
//             <GraduationCap size={16} />
//             Learning Space
//           </div>

//           <h1>My Lessons</h1>

//           <p>
//             Explore your lessons, learn at your own pace,
//             and keep moving forward.
//           </p>
//         </div>

//         <button
//           className="student-lessons-refresh"
//           onClick={() => fetchLessons(pagination.page)}
//           disabled={loading}
//         >
//           <RefreshCw
//             size={17}
//             className={loading ? "student-spin" : ""}
//           />
//           Refresh
//         </button>
//       </div>

//       {/* STATS */}
//       <div className="student-lessons-stats">
//         <div className="student-stat-card">
//           <div className="student-stat-icon purple">
//             <BookOpen size={22} />
//           </div>

//           <div>
//             <span>Total Lessons</span>
//             <strong>{pagination.total}</strong>
//           </div>
//         </div>

//         <div className="student-stat-card">
//           <div className="student-stat-icon blue">
//             <Building2 size={22} />
//           </div>

//           <div>
//             <span>My Centers</span>
//             <strong>{centers.length}</strong>
//           </div>
//         </div>

//         <div className="student-stat-card">
//           <div className="student-stat-icon green">
//             <BookMarked size={22} />
//           </div>

//           <div>
//             <span>Current Page</span>
//             <strong>
//               {pagination.page} / {Math.max(pagination.totalPages, 1)}
//             </strong>
//           </div>
//         </div>
//       </div>

//       {/* FILTERS */}
//       <div className="student-lessons-filters">
//         <div className="student-lessons-search">
//           <Search size={19} />

//           <input
//             type="text"
//             placeholder="Search lessons, teachers, subjects..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />

//           {searchTerm && (
//             <button onClick={() => setSearchTerm("")}>
//               <X size={17} />
//             </button>
//           )}
//         </div>

//         <div className="student-filter-select">
//           <Building2 size={17} />

//           <select
//             value={selectedCenter}
//             onChange={(e) => {
//               setSelectedCenter(e.target.value);
//             }}
//           >
//             <option value="">All My Centers</option>

//             {centers.map((item) => {
//               const center = item.center || item;

//               return (
//                 <option
//                   key={center._id}
//                   value={center._id}
//                 >
//                   {center.name}
//                 </option>
//               );
//             })}
//           </select>
//         </div>

//         <div className="student-filter-select">
//           <Filter size={17} />

//           <select
//             value={selectedSubject}
//             onChange={(e) => setSelectedSubject(e.target.value)}
//           >
//             {SUBJECTS.map((subject) => (
//               <option
//                 key={subject.value}
//                 value={subject.value}
//               >
//                 {subject.label}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* ERROR */}
//       {error && (
//         <div className="student-lessons-error">
//           <AlertCircle size={19} />
//           <span>{error}</span>

//           <button onClick={() => fetchLessons(pagination.page)}>
//             Try Again
//           </button>
//         </div>
//       )}

//       {/* LOADING */}
//       {loading ? (
//         <div className="student-lessons-loading">
//           <div className="student-lessons-loader" />
//           <p>Loading your lessons...</p>
//         </div>
//       ) : filteredLessons.length === 0 ? (
//         <div className="student-lessons-empty">
//           <div className="student-empty-icon">
//             <BookOpen size={36} />
//           </div>

//           <h3>
//             {searchTerm
//               ? "No lessons found"
//               : "No lessons available yet"}
//           </h3>

//           <p>
//             {searchTerm
//               ? "Try changing your search or filters."
//               : "Published lessons from your enrolled centers will appear here."}
//           </p>

//           {searchTerm && (
//             <button onClick={() => setSearchTerm("")}>
//               Clear Search
//             </button>
//           )}
//         </div>
//       ) : (
//         <>
//           {/* LESSONS GRID */}
//           <div className="student-lessons-grid">
//             {filteredLessons.map((lesson) => (
//               <article
//                 className="student-lesson-card"
//                 key={lesson._id}
//               >
//                 <div className="student-lesson-card-top">
//                   <div className="student-lesson-subject">
//                     {getSubjectLabel(lesson.subject)}
//                   </div>

//                   <span className="student-lesson-published">
//                     Published
//                   </span>
//                 </div>

//                 <div className="student-lesson-card-icon">
//                   <BookOpen size={30} />
//                 </div>

//                 <div className="student-lesson-card-content">
//                   <h3>{lesson.title}</h3>

//                   <p>
//                     {lesson.description ||
//                       "Explore this lesson and improve your knowledge."}
//                   </p>

//                   <div className="student-lesson-teacher">
//                     <div className="student-teacher-avatar">
//                       {lesson.teacher?.avatar ? (
//                         <img
//                           src={lesson.teacher.avatar}
//                           alt={lesson.teacher.fullName}
//                         />
//                       ) : (
//                         <GraduationCap size={17} />
//                       )}
//                     </div>

//                     <span>
//                       {lesson.teacher?.fullName || "Teacher"}
//                     </span>
//                   </div>

//                   <div className="student-lesson-meta">
//                     <span>
//                       <Clock size={15} />
//                       {formatDuration(lesson.duration)}
//                     </span>

//                     <span>
//                       <CalendarDays size={15} />
//                       {formatDate(lesson.publishedAt)}
//                     </span>
//                   </div>

//                   <div className="student-lesson-center">
//                     <Building2 size={15} />
//                     {lesson.center?.name || "My Center"}
//                   </div>

//                   <button
//                     className="student-lesson-open"
//                     onClick={() => handleOpenLesson(lesson)}
//                   >
//                     Open Lesson
//                     <ExternalLink size={16} />
//                   </button>
//                 </div>
//               </article>
//             ))}
//           </div>

//           {/* PAGINATION */}
//           {pagination.totalPages > 1 && (
//             <div className="student-lessons-pagination">
//               <button
//                 onClick={() => handlePageChange(pagination.page - 1)}
//                 disabled={pagination.page <= 1}
//               >
//                 <ChevronLeft size={18} />
//                 Previous
//               </button>

//               <div className="student-page-number">
//                 Page <strong>{pagination.page}</strong> of{" "}
//                 <strong>{pagination.totalPages}</strong>
//               </div>

//               <button
//                 onClick={() => handlePageChange(pagination.page + 1)}
//                 disabled={pagination.page >= pagination.totalPages}
//               >
//                 Next
//                 <ChevronRight size={18} />
//               </button>
//             </div>
//           )}
//         </>
//       )}

//       {/* LESSON DETAILS MODAL */}
//       {showDetails && (
//         <div
//           className="student-lesson-modal-overlay"
//           onClick={handleCloseDetails}
//         >
//           <div
//             className="student-lesson-modal"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="student-lesson-modal-header">
//               <div>
//                 <span>LESSON DETAILS</span>
//                 <h2>{selectedLesson?.title || "Loading Lesson"}</h2>
//               </div>

//               <button
//                 className="student-modal-close"
//                 onClick={handleCloseDetails}
//               >
//                 <X size={21} />
//               </button>
//             </div>

//             <div className="student-lesson-modal-body">
//               {detailsLoading ? (
//                 <div className="student-modal-loading">
//                   <div className="student-lessons-loader" />
//                   <p>Loading lesson details...</p>
//                 </div>
//               ) : selectedLesson ? (
//                 <>
//                   <div className="student-details-info">
//                     <span>
//                       <BookOpen size={16} />
//                       {getSubjectLabel(selectedLesson.subject)}
//                     </span>

//                     <span>
//                       <Clock size={16} />
//                       {formatDuration(selectedLesson.duration)}
//                     </span>

//                     <span>
//                       <Building2 size={16} />
//                       {selectedLesson.center?.name || "My Center"}
//                     </span>
//                   </div>

//                   <div className="student-details-teacher">
//                     <div className="student-teacher-avatar large">
//                       {selectedLesson.teacher?.avatar ? (
//                         <img
//                           src={selectedLesson.teacher.avatar}
//                           alt={selectedLesson.teacher.fullName}
//                         />
//                       ) : (
//                         <GraduationCap size={22} />
//                       )}
//                     </div>

//                     <div>
//                       <span>Presented by</span>
//                       <strong>
//                         {selectedLesson.teacher?.fullName || "Teacher"}
//                       </strong>
//                     </div>
//                   </div>

//                   {selectedLesson.description && (
//                     <section className="student-details-section">
//                       <h3>About this lesson</h3>
//                       <p>{selectedLesson.description}</p>
//                     </section>
//                   )}

//                   {selectedLesson.content && (
//                     <section className="student-details-section">
//                       <h3>Lesson Content</h3>

//                       <div className="student-lesson-rich-content">
//                         {selectedLesson.content}
//                       </div>
//                     </section>
//                   )}

//                   {selectedLesson.videoUrl && (
//                     <section className="student-details-section">
//                       <h3>
//                         <Video size={19} />
//                         Lesson Video
//                       </h3>

//                       <a
//                         href={selectedLesson.videoUrl}
//                         target="_blank"
//                         rel="noreferrer"
//                         className="student-video-link"
//                       >
//                         <PlayCircle size={23} />
//                         Watch Lesson Video
//                         <ExternalLink size={16} />
//                       </a>
//                     </section>
//                   )}

//                   {selectedLesson.attachments?.length > 0 && (
//                     <section className="student-details-section">
//                       <h3>
//                         <FileText size={19} />
//                         Lesson Attachments
//                       </h3>

//                       <div className="student-lesson-attachments">
//                         {selectedLesson.attachments.map((file, index) => {
//                           const FileIcon = getFileIcon(file.fileType);

//                           return (
//                             <a
//                               href={file.url}
//                               target="_blank"
//                               rel="noreferrer"
//                               key={`${file.url}-${index}`}
//                               className="student-attachment-item"
//                             >
//                               <div className="student-attachment-icon">
//                                 <FileIcon size={20} />
//                               </div>

//                               <div className="student-attachment-info">
//                                 <strong>{file.name}</strong>

//                                 <span>
//                                   {file.fileType?.toUpperCase() || "FILE"}
//                                   {file.size > 0 &&
//                                     ` • ${(file.size / 1024 / 1024).toFixed(2)} MB`}
//                                 </span>
//                               </div>

//                               <Download size={19} />
//                             </a>
//                           );
//                         })}
//                       </div>
//                     </section>
//                   )}

//                   {!selectedLesson.content &&
//                     !selectedLesson.videoUrl &&
//                     !selectedLesson.attachments?.length && (
//                       <div className="student-no-lesson-material">
//                         <BookOpen size={25} />
//                         <p>
//                           No additional materials have been added to this
//                           lesson yet.
//                         </p>
//                       </div>
//                     )}
//                 </>
//               ) : (
//                 <div className="student-lessons-error">
//                   Failed to load lesson details.
//                 </div>
//               )}
//             </div>

//             <div className="student-lesson-modal-footer">
//               <button onClick={handleCloseDetails}>
//                 Close Lesson
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default StudentLessons;




import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  RefreshCw,
  PlayCircle,
  Clock,
  CalendarDays,
  GraduationCap,
  Building2,
  FileText,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Video,
  BookMarked,
  Filter,
  ExternalLink
} from "lucide-react";

import api from "../../../services/api";
import "./StudentLessons.css";

const SUBJECTS = [
  { value: "", label: "All Subjects" },
  { value: "chemistry", label: "Chemistry" },
  { value: "mathematics", label: "Mathematics" },
  { value: "arabic", label: "Arabic" },
  { value: "biology", label: "Biology" },
  { value: "physics", label: "Physics" },
  { value: "english", label: "English" },
  { value: "other", label: "Other" }
];

const PAGE_LIMIT = 9;

const isPlayableVideoUrl = (url) => {
  if (typeof url !== "string" || !url.trim()) return false;

  const cleanUrl = url.split("?")[0].toLowerCase();

  return (
    /\.(mp4|webm|ogg|mov|m4v)$/i.test(cleanUrl) ||
    (cleanUrl.includes("res.cloudinary.com") &&
      cleanUrl.includes("/video/upload/"))
  );
};

const getSubjectLabel = (subject) => {
  return (
    SUBJECTS.find((item) => item.value === subject)?.label ||
    subject ||
    "General"
  );
};

const formatDate = (date) => {
  if (!date) return "Recently published";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

const formatDuration = (duration) => {
  if (!duration || duration <= 0) return "No duration specified";

  return `${duration} min`;
};

const getFileIcon = (fileType) => {
  switch (fileType) {
    case "pdf":
      return FileText;
    case "image":
      return BookOpen;
    case "document":
      return FileText;
    default:
      return Download;
  }
};

const StudentLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [centers, setCenters] = useState([]);

  const [selectedCenter, setSelectedCenter] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0
  });

  // Cloudinary video object + legacy videoUrl support
  const lessonVideoUrl =
    selectedLesson?.video?.url ||
    selectedLesson?.videoUrl ||
    null;

  // ============================================
  // FETCH LESSONS
  // ============================================

  const fetchLessons = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: PAGE_LIMIT
      };

      if (selectedCenter) {
        params.centerId = selectedCenter;
      }

      if (selectedSubject) {
        params.subject = selectedSubject;
      }

      const response = await api.get(
        "/student-content/lessons",
        { params }
      );

      const data = response.data?.data || {};

      setLessons(data.lessons || []);

      setPagination(
        data.pagination || {
          page: 1,
          limit: PAGE_LIMIT,
          total: 0,
          totalPages: 0
        }
      );
    } catch (err) {
      console.error("Fetch Student Lessons Error:", err);

      setLessons([]);
      setError(
        err.response?.data?.message ||
        "Failed to load lessons. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedCenter, selectedSubject]);

  useEffect(() => {
    fetchLessons(1);
  }, [fetchLessons]);

  // ============================================
  // FETCH STUDENT CENTERS
  // ============================================

  const fetchCenters = useCallback(async () => {
    try {
      const response = await api.get("/centers/my-enrollments");

      const data = response.data?.data || {};

      setCenters(
        data.centers ||
        data.enrollments ||
        []
      );
    } catch (err) {
      console.error("Fetch Student Centers Error:", err);
    }
  }, []);

  useEffect(() => {
    fetchCenters();
  }, [fetchCenters]);

  // ============================================
  // SEARCH
  // ============================================

  const filteredLessons = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) return lessons;

    return lessons.filter((lesson) => {
      const title = lesson.title?.toLowerCase() || "";
      const description = lesson.description?.toLowerCase() || "";
      const subject = getSubjectLabel(lesson.subject).toLowerCase();
      const teacher = lesson.teacher?.fullName?.toLowerCase() || "";
      const center = lesson.center?.name?.toLowerCase() || "";

      return (
        title.includes(normalizedSearch) ||
        description.includes(normalizedSearch) ||
        subject.includes(normalizedSearch) ||
        teacher.includes(normalizedSearch) ||
        center.includes(normalizedSearch)
      );
    });
  }, [lessons, searchTerm]);

  // ============================================
  // OPEN LESSON DETAILS
  // ============================================

  const handleOpenLesson = async (lesson) => {
    try {
      setShowDetails(true);
      setDetailsLoading(true);
      setSelectedLesson(null);

      const response = await api.get(
        `/student-content/lessons/${lesson._id}`
      );

      const lessonData = response.data?.data?.lesson || null;

      // console.log("FULL LESSON DATA:", lessonData);
      // console.log("VIDEO OBJECT:", lessonData?.video);
      // console.log("VIDEO URL:", lessonData?.video?.url);
      // console.log("VIDEO URL FIELD:", lessonData?.videoUrl);

      setSelectedLesson(lessonData);
    } catch (err) {
      console.error("Fetch Lesson Details Error:", err);

      setShowDetails(false);

      setError(
        err.response?.data?.message ||
        "Failed to load lesson details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedLesson(null);
  };

  // ============================================
  // PAGINATION
  // ============================================

  const handlePageChange = (page) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.page
    ) {
      return;
    }

    fetchLessons(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="student-lessons-page">

      {/* PAGE HEADER */}
      <div className="student-lessons-header">
        <div>
          <div className="student-lessons-eyebrow">
            <GraduationCap size={16} />
            Learning Space
          </div>

          <h1>My Lessons</h1>

          <p>
            Explore your lessons, learn at your own pace,
            and keep moving forward.
          </p>
        </div>

        <button
          className="student-lessons-refresh"
          onClick={() => fetchLessons(pagination.page)}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "student-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATS */}
      <div className="student-lessons-stats">
        <div className="student-stat-card">
          <div className="student-stat-icon purple">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Total Lessons</span>
            <strong>{pagination.total}</strong>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon blue">
            <Building2 size={22} />
          </div>

          <div>
            <span>My Centers</span>
            <strong>{centers.length}</strong>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon green">
            <BookMarked size={22} />
          </div>

          <div>
            <span>Current Page</span>
            <strong>
              {pagination.page} / {Math.max(pagination.totalPages, 1)}
            </strong>
          </div>
        </div>
      </div>

      {/* FILTERS */}
      <div className="student-lessons-filters">
        <div className="student-lessons-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search lessons, teachers, subjects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {searchTerm && (
            <button onClick={() => setSearchTerm("")}>
              <X size={17} />
            </button>
          )}
        </div>

        <div className="student-filter-select">
          <Building2 size={17} />

          <select
            value={selectedCenter}
            onChange={(e) => setSelectedCenter(e.target.value)}
          >
            <option value="">All My Centers</option>

            {centers.map((item) => {
              const center = item.center || item;

              return (
                <option
                  key={center._id}
                  value={center._id}
                >
                  {center.name}
                </option>
              );
            })}
          </select>
        </div>

        <div className="student-filter-select">
          <Filter size={17} />

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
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
      </div>

      {/* ERROR */}
      {error && (
        <div className="student-lessons-error">
          <AlertCircle size={19} />
          <span>{error}</span>

          <button onClick={() => fetchLessons(pagination.page)}>
            Try Again
          </button>
        </div>
      )}

      {/* LOADING / LESSONS */}
      {loading ? (
        <div className="student-lessons-loading">
          <div className="student-lessons-loader" />
          <p>Loading your lessons...</p>
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="student-lessons-empty">
          <div className="student-empty-icon">
            <BookOpen size={36} />
          </div>

          <h3>
            {searchTerm
              ? "No lessons found"
              : "No lessons available yet"}
          </h3>

          <p>
            {searchTerm
              ? "Try changing your search or filters."
              : "Published lessons from your enrolled centers will appear here."}
          </p>

          {searchTerm && (
            <button onClick={() => setSearchTerm("")}>
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <>
          {/* LESSONS GRID */}
          <div className="student-lessons-grid">
            {filteredLessons.map((lesson) => (
              <article
                className="student-lesson-card"
                key={lesson._id}
              >
                <div className="student-lesson-card-top">
                  <div className="student-lesson-subject">
                    {getSubjectLabel(lesson.subject)}
                  </div>

                  <span className="student-lesson-published">
                    Published
                  </span>
                </div>

                <div className="student-lesson-card-icon">
                  <BookOpen size={30} />
                </div>

                <div className="student-lesson-card-content">
                  <h3>{lesson.title}</h3>

                  <p>
                    {lesson.description ||
                      "Explore this lesson and improve your knowledge."}
                  </p>

                  <div className="student-lesson-teacher">
                    <div className="student-teacher-avatar">
                      {lesson.teacher?.avatar ? (
                        <img
                          src={lesson.teacher.avatar}
                          alt={lesson.teacher.fullName}
                        />
                      ) : (
                        <GraduationCap size={17} />
                      )}
                    </div>

                    <span>
                      {lesson.teacher?.fullName || "Teacher"}
                    </span>
                  </div>

                  <div className="student-lesson-meta">
                    <span>
                      <Clock size={15} />
                      {formatDuration(lesson.duration)}
                    </span>

                    <span>
                      <CalendarDays size={15} />
                      {formatDate(lesson.publishedAt)}
                    </span>
                  </div>

                  <div className="student-lesson-center">
                    <Building2 size={15} />
                    {lesson.center?.name || "My Center"}
                  </div>

                  <button
                    className="student-lesson-open"
                    onClick={() => handleOpenLesson(lesson)}
                  >
                    Open Lesson
                    <ExternalLink size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* PAGINATION */}
          {pagination.totalPages > 1 && (
            <div className="student-lessons-pagination">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <div className="student-page-number">
                Page <strong>{pagination.page}</strong> of{" "}
                <strong>{pagination.totalPages}</strong>
              </div>

              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}

      {/* LESSON DETAILS MODAL */}
      {showDetails && (
        <div
          className="student-lesson-modal-overlay"
          onClick={handleCloseDetails}
        >
          <div
            className="student-lesson-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="student-lesson-modal-header">
              <div>
                <span>LESSON DETAILS</span>
                <h2>{selectedLesson?.title || "Loading Lesson"}</h2>
              </div>

              <button
                className="student-modal-close"
                onClick={handleCloseDetails}
              >
                <X size={21} />
              </button>
            </div>

            <div className="student-lesson-modal-body">
              {detailsLoading ? (
                <div className="student-modal-loading">
                  <div className="student-lessons-loader" />
                  <p>Loading lesson details...</p>
                </div>
              ) : selectedLesson ? (
                <>
                  <div className="student-details-info">
                    <span>
                      <BookOpen size={16} />
                      {getSubjectLabel(selectedLesson.subject)}
                    </span>

                    <span>
                      <Clock size={16} />
                      {formatDuration(selectedLesson.duration)}
                    </span>

                    <span>
                      <Building2 size={16} />
                      {selectedLesson.center?.name || "My Center"}
                    </span>
                  </div>

                  <div className="student-details-teacher">
                    <div className="student-teacher-avatar large">
                      {selectedLesson.teacher?.avatar ? (
                        <img
                          src={selectedLesson.teacher.avatar}
                          alt={selectedLesson.teacher.fullName}
                        />
                      ) : (
                        <GraduationCap size={22} />
                      )}
                    </div>

                    <div>
                      <span>Presented by</span>
                      <strong>
                        {selectedLesson.teacher?.fullName || "Teacher"}
                      </strong>
                    </div>
                  </div>

                  {selectedLesson.description && (
                    <section className="student-details-section">
                      <h3>About this lesson</h3>
                      <p>{selectedLesson.description}</p>
                    </section>
                  )}

                  {selectedLesson.content && (
                    <section className="student-details-section">
                      <h3>Lesson Content</h3>

                      <div className="student-lesson-rich-content">
                        {selectedLesson.content}
                      </div>
                    </section>
                  )}

                  {/* VIDEO PLAYER */}
                  {lessonVideoUrl && (
                    <section className="student-details-section">
                      <h3>
                        <Video size={19} />
                        Lesson Video
                      </h3>

                      {isPlayableVideoUrl(lessonVideoUrl) ? (
                        <div className="student-lesson-video-player">
                          <video
                            controls
                            playsInline
                            preload="metadata"
                            src={lessonVideoUrl}
                          >
                            Your browser does not support video playback.
                          </video>
                        </div>
                      ) : (
                        <a
                          href={lessonVideoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="student-video-link"
                        >
                          <PlayCircle size={23} />
                          Watch Lesson Video
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </section>
                  )}

                  {/* ATTACHMENTS */}
                  {selectedLesson.attachments?.length > 0 && (
                    <section className="student-details-section">
                      <h3>
                        <FileText size={19} />
                        Lesson Attachments
                      </h3>

                      <div className="student-lesson-attachments">
                        {selectedLesson.attachments.map((file, index) => {
                          const FileIcon = getFileIcon(file.fileType);

                          return (
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              key={`${file.url}-${index}`}
                              className="student-attachment-item"
                            >
                              <div className="student-attachment-icon">
                                <FileIcon size={20} />
                              </div>

                              <div className="student-attachment-info">
                                <strong>{file.name}</strong>

                                <span>
                                  {file.fileType?.toUpperCase() || "FILE"}
                                  {file.size > 0 &&
                                    ` • ${(file.size / 1024 / 1024).toFixed(2)} MB`}
                                </span>
                              </div>

                              <Download size={19} />
                            </a>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* EMPTY MATERIALS */}
                  {!selectedLesson.content &&
                    !lessonVideoUrl &&
                    !selectedLesson.attachments?.length && (
                      <div className="student-no-lesson-material">
                        <BookOpen size={25} />
                        <p>
                          No additional materials have been added to this
                          lesson yet.
                        </p>
                      </div>
                    )}
                </>
              ) : (
                <div className="student-lessons-error">
                  Failed to load lesson details.
                </div>
              )}
            </div>

            <div className="student-lesson-modal-footer">
              <button onClick={handleCloseDetails}>
                Close Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentLessons;
