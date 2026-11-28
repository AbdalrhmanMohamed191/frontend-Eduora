// import { Routes, Route } from "react-router-dom";

// // AUTH PAGES
// import Login from "./pages/auth/login/Login";
// import Register from "./pages/auth/register/Register";
// import ForgotPassword from "./pages/auth/forgotPassword/ForgotPassword";
// import ResetPassword from "./pages/auth/resetPassword/ResetPassword";
// import VerifyEmail from "./pages/auth/verify-email/VerifyEmail";

// // ROUTE COMPONENTS
// import ProtectedRoute from "./routes/ProtectedRoute";
// import RoleRedirect from "./routes/RoleRedirect";

// // DASHBOARD LAYOUT
// import DashboardLayout from "./layouts/DashboardLayout";

// // ADMIN PAGES
// import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";
// import AdminUsers from "./pages/admin/users/AdminUsers";
// import AdminCenters from "./pages/admin/centers/AdminCenters";
// import AdminTeachers from "./pages/admin/teachers/AdminTeachers";
// import AdminStudents from "./pages/admin/students/AdminStudents";
// import AdminReports from "./pages/admin/reports/AdminReports";
// import AdminSettings from "./pages/admin/settings/AdminSettings";

// // CENTER OWNER PAGES
// import CenterDashboard from "./pages/center/dashboard/CenterDashboard";
// import CenterTeachers from "./pages/center/teachers/CenterTeachers";
// import CenterStudents from "./pages/center/students/CenterStudents";
// import CenterContent from "./pages/center/content/CenterContent";
// import CenterSubjects from "./pages/center/Subjects/CenterSubjects";
// import CenterReports from "./pages/center/reports/CenterReports";
// import CenterSettings from "./pages/center/settings/CenterSettings";

// // TEACHER PAGES
// import TeacherDashboard from "./pages/teacher/dashboard/TeacherDashboard";
// import TeacherCenters from "./pages/teacher/centers/TeacherCenters";
// import TeacherInvitations from "./pages/teacher/invitations/TeacherInvitations";
// import TeacherLessons from "./pages/teacher/lessons/TeacherLessons";
// import TeacherPosts from "./pages/teacher/posts/TeacherPosts";
// import TeacherStudents from "./pages/teacher/students/TeacherStudents";
// import TeacherQuestions from "./pages/teacher/questions/TeacherQuestions";
// import TeacherQuizzes from "./pages/teacher/quizzes/TeacherQuizzes";
// import TeacherResults from "./pages/teacher/result/TeacherResults";
// import TeacherSettings from "./pages/teacher/settings/TeacherSettings";

// // STUDENT PAGES
// import StudentDashboard from "./pages/student/dashboard/StudentDashboard";
// import StudentPosts from "./pages/student/posts/StudentPosts";
// import StudentCenters from "./pages/student/centers/StudentCenters";
// import StudentLessons from "./pages/student/lessons/StudentLessons";
// import StudentTeachers from "./pages/student/teachers/StudentTeachers";
// import StudentQuizzes from "./pages/student/quizzes/StudentQuizzes";
// import StudentQuizResult from "./pages/student/result/StudentResults";
// import StudentResults from "./pages/student/result/StudentResults";
// import StudentSettings from "./pages/student/settings/StudentSettings";

// // UNAUTHORIZED PAGE
// const Unauthorized = () => (
//   <div className="container py-5 text-center">
//     <h2>Access Denied</h2>
//     <p>You don't have permission to access this page.</p>
//     <a href="/login" className="btn btn-primary">
//       Back to Login
//     </a>
//   </div>
// );

// function App() {
//   return (
//     <Routes>
//       {/* PUBLIC ROUTES */}
//       <Route path="/" element={<RoleRedirect />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route path="/forgot-password" element={<ForgotPassword />} />
//       <Route path="/reset-password/:token" element={<ResetPassword />} />
//       <Route path="/verify-email" element={<VerifyEmail />} />

//       {/* AUTHENTICATED ROUTES */}
//       <Route element={<ProtectedRoute />}>
//         <Route path="/dashboard" element={<RoleRedirect />} />

//         {/* ADMIN */}
//         <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
//           <Route path="/admin" element={<DashboardLayout />}>
//             <Route index element={<AdminDashboard />} />
//             <Route path="dashboard" element={<AdminDashboard />} />
//             <Route path="users" element={<AdminUsers />} />
//             <Route path="centers" element={<AdminCenters />} />
//             <Route path="teachers" element={<AdminTeachers />} />
//             <Route path="students" element={<AdminStudents />} />
//             <Route path="reports" element={<AdminReports />} />
//             <Route path="settings" element={<AdminSettings />} />
//           </Route>
//         </Route>

//         {/* CENTER OWNER */}
//         <Route element={<ProtectedRoute allowedRoles={["centerOwner"]} />}>
//           <Route path="/center" element={<DashboardLayout />}>
//             <Route index element={<CenterDashboard />} />
//             <Route path="dashboard" element={<CenterDashboard />} />
//             <Route path="teachers" element={<CenterTeachers />} />
//             <Route path="students" element={<CenterStudents />} />
//             <Route path="subjects" element={<CenterSubjects />} />
//             <Route path="content" element={<CenterContent />} />
//             <Route path="reports" element={<CenterReports />} />
//             <Route path="settings" element={<CenterSettings />} />
//           </Route>
//         </Route>

//         {/* TEACHER */}
//         <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
//           <Route path="/teacher" element={<DashboardLayout />}>
//             <Route index element={<TeacherDashboard />} />
//             <Route path="dashboard" element={<TeacherDashboard />} />
//             <Route path="centers" element={<TeacherCenters />} />
//             <Route path="invitations" element={<TeacherInvitations />} />
//             <Route path="lessons" element={<TeacherLessons />} />
//             <Route path="posts" element={<TeacherPosts />} />
//             <Route path="students" element={<TeacherStudents />} />
//             <Route path="questions" element={<TeacherQuestions />} />
//             <Route path="quizzes" element={<TeacherQuizzes />} />
//             <Route path="results" element={<TeacherResults />} />
//             <Route path="settings" element={<TeacherSettings />} />
//           </Route>
//         </Route>

//         {/* STUDENT */}
//         <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
//           <Route path="/student" element={<DashboardLayout />}>
//             <Route index element={<StudentDashboard />} />
//             <Route path="dashboard" element={<StudentDashboard />} />
//             <Route path="posts" element={<StudentPosts />} />
//             <Route path="centers" element={<StudentCenters />} />
//             <Route path="lessons" element={<StudentLessons />} />
//             <Route path="teachers" element={<StudentTeachers />} />
//             <Route path="quizzes" element={<StudentQuizzes />} />
//             <Route
//               path="quizzes/:attemptId/result"
//               element={<StudentQuizResult />}
//             />
//             <Route path="results" element={<StudentResults />} />
//             <Route path="settings" element={<StudentSettings />} />
//           </Route>
//         </Route>
//       </Route>

//       {/* UNAUTHORIZED */}
//       <Route path="/unauthorized" element={<Unauthorized />} />

//       {/* FALLBACK */}
//       <Route path="*" element={<RoleRedirect />} />
//     </Routes>
//   );
// }

// export default App;




import { Routes, Route } from "react-router-dom";

// AUTH PAGES
import Login from "./pages/auth/login/Login";
import Register from "./pages/auth/register/Register";
import ForgotPassword from "./pages/auth/forgotPassword/ForgotPassword";
import ResetPassword from "./pages/auth/resetPassword/ResetPassword";
import VerifyEmail from "./pages/auth/verify-email/VerifyEmail";

// ROUTE COMPONENTS
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRedirect from "./routes/RoleRedirect";

// DASHBOARD LAYOUT
import DashboardLayout from "./layouts/DashboardLayout";

// ADMIN PAGES
import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";
import AdminUsers from "./pages/admin/users/AdminUsers";
import AdminCenters from "./pages/admin/centers/AdminCenters";
import AdminTeachers from "./pages/admin/teachers/AdminTeachers";
import AdminStudents from "./pages/admin/students/AdminStudents";
import AdminReports from "./pages/admin/reports/AdminReports";
import AdminSettings from "./pages/admin/settings/AdminSettings";

// CENTER OWNER PAGES
import CenterDashboard from "./pages/center/dashboard/CenterDashboard";
import CenterTeachers from "./pages/center/teachers/CenterTeachers";
import CenterStudents from "./pages/center/students/CenterStudents";
import CenterContent from "./pages/center/content/CenterContent";
import CenterSubjects from "./pages/center/Subjects/CenterSubjects";
import CenterReports from "./pages/center/reports/CenterReports";
import CenterSettings from "./pages/center/settings/CenterSettings";

// TEACHER PAGES
import TeacherDashboard from "./pages/teacher/dashboard/TeacherDashboard";
import TeacherCenters from "./pages/teacher/centers/TeacherCenters";
import TeacherInvitations from "./pages/teacher/invitations/TeacherInvitations";
import TeacherLessons from "./pages/teacher/lessons/TeacherLessons";
import TeacherPosts from "./pages/teacher/posts/TeacherPosts";
import TeacherStudents from "./pages/teacher/students/TeacherStudents";
import TeacherQuestions from "./pages/teacher/questions/TeacherQuestions";
import TeacherQuizzes from "./pages/teacher/quizzes/TeacherQuizzes";
import TeacherResults from "./pages/teacher/result/TeacherResults";
import TeacherSettings from "./pages/teacher/settings/TeacherSettings";

// STUDENT PAGES
import StudentDashboard from "./pages/student/dashboard/StudentDashboard";
import StudentPosts from "./pages/student/posts/StudentPosts";
import StudentCenters from "./pages/student/centers/StudentCenters";
import StudentLessons from "./pages/student/lessons/StudentLessons";
import StudentTeachers from "./pages/student/teachers/StudentTeachers";
import StudentQuizzes from "./pages/student/quizzes/StudentQuizzes";
import StudentResults from "./pages/student/result/StudentResults";
import StudentSettings from "./pages/student/settings/StudentSettings";


// STUDENT RESULT DETAILS
// NOTE: This must be a separate component that displays one attempt result.
// Create this file if it doesn't exist.
import StudentQuizResult from "./pages/student/result/StudentQuizResult";

// UNAUTHORIZED PAGE
const Unauthorized = () => (
  <div className="container py-5 text-center">
    <h2>Access Denied</h2>
    <p>You don't have permission to access this page.</p>

    <a href="/login" className="btn btn-primary">
      Back to Login
    </a>
  </div>
);

function App() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<RoleRedirect />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* AUTHENTICATED ROUTES */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<RoleRedirect />} />

        {/* ADMIN */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="centers" element={<AdminCenters />} />
            <Route path="teachers" element={<AdminTeachers />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>

        {/* CENTER OWNER */}
        <Route element={<ProtectedRoute allowedRoles={["centerOwner"]} />}>
          <Route path="/center" element={<DashboardLayout />}>
            <Route index element={<CenterDashboard />} />
            <Route path="dashboard" element={<CenterDashboard />} />
            <Route path="teachers" element={<CenterTeachers />} />
            <Route path="students" element={<CenterStudents />} />
            <Route path="subjects" element={<CenterSubjects />} />
            <Route path="content" element={<CenterContent />} />
            <Route path="reports" element={<CenterReports />} />
            <Route path="settings" element={<CenterSettings />} />
          </Route>
        </Route>

        {/* TEACHER */}
        <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
          <Route path="/teacher" element={<DashboardLayout />}>
            <Route index element={<TeacherDashboard />} />
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="centers" element={<TeacherCenters />} />
            <Route path="invitations" element={<TeacherInvitations />} />
            <Route path="lessons" element={<TeacherLessons />} />
            <Route path="posts" element={<TeacherPosts />} />
            <Route path="students" element={<TeacherStudents />} />
            <Route path="questions" element={<TeacherQuestions />} />
            <Route path="quizzes" element={<TeacherQuizzes />} />
            <Route path="results" element={<TeacherResults />} />
            <Route path="settings" element={<TeacherSettings />} />
          </Route>
        </Route>

        {/* STUDENT */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/student" element={<DashboardLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="posts" element={<StudentPosts />} />
            <Route path="centers" element={<StudentCenters />} />
            <Route path="lessons" element={<StudentLessons />} />
            <Route path="teachers" element={<StudentTeachers />} />
            <Route path="quizzes" element={<StudentQuizzes />} />

            {/* QUIZ RESULT DETAILS */}
            <Route
              path="quizzes/:attemptId/result"
              element={<StudentQuizResult />}
            />

            {/* ALL QUIZ RESULTS */}
            <Route path="results" element={<StudentResults />} />

            <Route path="settings" element={<StudentSettings />} />
          </Route>
        </Route>
      </Route>

      {/* UNAUTHORIZED */}
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* FALLBACK */}
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  );
}

export default App;
