
// import { NavLink } from "react-router-dom";
// import {
//   LayoutDashboard,
//   Users,
//   GraduationCap,
//   BookOpen,
//   ClipboardList,
//   FileQuestion,
//   Settings,
//   Building2,
//   Bell,
//   UserRound,
//   BarChart3,
//   UserPlus
// } from "lucide-react";

// import "./DashboardSidebar.css";

// const MENU_ITEMS = {
//   admin: [
//     { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
//     { label: "Users", path: "/admin/users", icon: Users },
//     { label: "Centers", path: "/admin/centers", icon: Building2 },
//     { label: "Teachers", path: "/admin/teachers", icon: GraduationCap },
//     { label: "Students", path: "/admin/students", icon: UserRound },
//     { label: "Reports", path: "/admin/reports", icon: BarChart3 },
//     { label: "Settings", path: "/admin/settings", icon: Settings }
//   ],

//   centerOwner: [
//     { label: "Dashboard", path: "/center/dashboard", icon: LayoutDashboard },
//     { label: "Teachers", path: "/center/teachers", icon: GraduationCap },
//     { label: "Students", path: "/center/students", icon: Users },
//     { label: "Subjects", path: "/center/subjects", icon: BookOpen },
//     { label: "Content", path: "/center/content", icon: FileQuestion },
//     { label: "Reports", path: "/center/reports", icon: BarChart3 },
//     { label: "Settings", path: "/center/settings", icon: Settings }
//   ],
// teacher: [
//   { label: "Dashboard", path: "/teacher/dashboard", icon: LayoutDashboard },
//   { label: "My Centers", path: "/teacher/centers", icon: Building2 },
//   { label: "Invitations", path: "/teacher/invitations", icon: UserPlus },
//   { label: "My Lessons", path: "/teacher/lessons", icon: BookOpen },
//   { label: "Questions Bank", path: "/teacher/questions", icon: FileQuestion },
//   { label: "Quizzes", path: "/teacher/quizzes", icon: ClipboardList },
//   { label: "Quiz Results", path: "/teacher/results", icon: BarChart3 },
//   { label: "Students", path: "/teacher/students", icon: Users },
//   { label: "Posts", path: "/teacher/posts", icon: Bell },
//   { label: "Settings", path: "/teacher/settings", icon: Settings }
// ],

// student: [
//   { label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
//   { label: "My Lessons", path: "/student/lessons", icon: BookOpen },
//   { label: "Teachers", path: "/student/teachers", icon: GraduationCap },
//   { label: "Posts", path: "/student/posts", icon: Bell },
//   { label: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
//   { label: "My Results", path: "/student/results", icon: BarChart3 },
//   { label: "My Centers", path: "/student/centers", icon: Building2 },
//   { label: "Settings", path: "/student/settings", icon: Settings }
// ]
// };

// const DashboardSidebar = ({ role }) => {
//   const menuItems = MENU_ITEMS[role] || [];

//   return (
//     <aside className="dashboard-sidebar">
//       <div className="sidebar-brand">
//         <div className="brand-icon">E</div>
//         <span>Eduora</span>
//       </div>

//       <div className="sidebar-menu">
//         <p className="sidebar-label">MENU</p>

//         {menuItems.map((item) => {
//           const Icon = item.icon;

//           return (
//             <NavLink
//               key={item.path}
//               to={item.path}
//               end={item.path.endsWith("/dashboard")}
//               className={({ isActive }) =>
//                 `sidebar-link ${isActive ? "active" : ""}`
//               }
//             >
//               <Icon size={19} strokeWidth={1.8} />
//               <span>{item.label}</span>
//             </NavLink>
//           );
//         })}
//       </div>

//       <div className="sidebar-footer">
//         <span>Eduora Platform</span>
//         <small>Learning Management System</small>
//       </div>
//     </aside>
//   );
// };

// export default DashboardSidebar;




import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  FileQuestion,
  Settings,
  Building2,
  Bell,
  UserRound,
  BarChart3,
  UserPlus,
  X
} from "lucide-react";

import "./DashboardSidebar.css";

const MENU_ITEMS = {
  admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Centers", path: "/admin/centers", icon: Building2 },
    { label: "Teachers", path: "/admin/teachers", icon: GraduationCap },
    { label: "Students", path: "/admin/students", icon: UserRound },
    { label: "Reports", path: "/admin/reports", icon: BarChart3 },
    { label: "Settings", path: "/admin/settings", icon: Settings }
  ],

  centerOwner: [
    { label: "Dashboard", path: "/center/dashboard", icon: LayoutDashboard },
    { label: "Teachers", path: "/center/teachers", icon: GraduationCap },
    { label: "Students", path: "/center/students", icon: Users },
    { label: "Subjects", path: "/center/subjects", icon: BookOpen },
    { label: "Content", path: "/center/content", icon: FileQuestion },
    { label: "Reports", path: "/center/reports", icon: BarChart3 },
    { label: "Settings", path: "/center/settings", icon: Settings }
  ],

  teacher: [
    { label: "Dashboard", path: "/teacher/dashboard", icon: LayoutDashboard },
    { label: "My Centers", path: "/teacher/centers", icon: Building2 },
    { label: "Invitations", path: "/teacher/invitations", icon: UserPlus },
    { label: "My Lessons", path: "/teacher/lessons", icon: BookOpen },
    { label: "Questions Bank", path: "/teacher/questions", icon: FileQuestion },
    { label: "Quizzes", path: "/teacher/quizzes", icon: ClipboardList },
    { label: "Quiz Results", path: "/teacher/results", icon: BarChart3 },
    { label: "Students", path: "/teacher/students", icon: Users },
    { label: "Posts", path: "/teacher/posts", icon: Bell },
    { label: "Settings", path: "/teacher/settings", icon: Settings }
  ],

  student: [
    { label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
    { label: "My Lessons", path: "/student/lessons", icon: BookOpen },
    { label: "Teachers", path: "/student/teachers", icon: GraduationCap },
    { label: "Posts", path: "/student/posts", icon: Bell },
    { label: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
    { label: "My Results", path: "/student/results", icon: BarChart3 },
    { label: "My Centers", path: "/student/centers", icon: Building2 },
    { label: "Settings", path: "/student/settings", icon: Settings }
  ]
};

const DashboardSidebar = ({ role, isOpen, onClose }) => {
  const menuItems = MENU_ITEMS[role] || [];

  return (
    <aside
      className={`dashboard-sidebar ${isOpen ? "sidebar-open" : ""}`}
    >
      <div className="sidebar-brand">
        <div className="brand-icon">E</div>
        <span>Eduora</span>

        <button
          type="button"
          className="sidebar-close-button"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={21} />
        </button>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-label">MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path.endsWith("/dashboard")}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <span>Eduora Platform</span>
        <small>Learning Management System</small>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
