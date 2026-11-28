
// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   Bell,
//   ChevronDown,
//   LogOut,
//   UserRound,
//   Settings
// } from "lucide-react";

// import "./DashboardHeader.css";

// const DashboardHeader = ({ user, onLogout }) => {
//   const [menuOpen, setMenuOpen] = useState(false);
//   const navigate = useNavigate();

//   const handleLogout = async () => {
//     try {
//       await onLogout();
//       navigate("/login", { replace: true });
//     } catch (error) {
//       console.error("Logout failed:", error);
//     }
//   };

//   const initials = user?.fullName
//     ? user.fullName
//         .split(" ")
//         .slice(0, 2)
//         .map((word) => word[0])
//         .join("")
//         .toUpperCase()
//     : "U";

//   return (
//     <header className="dashboard-header">

//       <div className="header-welcome">
//         <h5>Welcome back, {user?.fullName?.split(" ")[0] || "User"}!</h5>
//         <p>Here's what's happening with your account today.</p>
//       </div>

//       <div className="header-actions">

//         <button
//           type="button"
//           className="header-icon-button"
//           aria-label="Notifications"
//         >
//           <Bell size={20} />
//           <span className="notification-dot" />
//         </button>

//         <div className="header-profile">

//           <button
//             type="button"
//             className="profile-trigger"
//             onClick={() => setMenuOpen((prev) => !prev)}
//             aria-expanded={menuOpen}
//           >
//             {user?.avatar?.url ? (
//               <img
//                 src={user.avatar.url}
//                 alt={user.fullName}
//                 className="profile-avatar"
//               />
//             ) : (
//               <div className="profile-avatar profile-initials">
//                 {initials}
//               </div>
//             )}

//             <div className="profile-info">
//               <strong>{user?.fullName || "User"}</strong>
//               <span>{user?.role || "Student"}</span>
//             </div>

//             <ChevronDown size={17} />
//           </button>

//           {menuOpen && (
//             <>
//               <button
//                 type="button"
//                 className="dropdown-backdrop"
//                 aria-label="Close menu"
//                 onClick={() => setMenuOpen(false)}
//               />

//               <div className="profile-dropdown">

//                 <Link
//                   to="/profile"
//                   onClick={() => setMenuOpen(false)}
//                 >
//                   <UserRound size={17} />
//                   My Profile
//                 </Link>

//                 <Link
//                   to="/settings"
//                   onClick={() => setMenuOpen(false)}
//                 >
//                   <Settings size={17} />
//                   Settings
//                 </Link>

//                 <button
//                   type="button"
//                   className="dropdown-logout"
//                   onClick={handleLogout}
//                 >
//                   <LogOut size={17} />
//                   Logout
//                 </button>

//               </div>
//             </>
//           )}

//         </div>

//       </div>

//     </header>
//   );
// };

// export default DashboardHeader;



import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
  Settings,
  Menu
} from "lucide-react";

import "./DashboardHeader.css";

const DashboardHeader = ({ user, onLogout, onMenuClick }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await onLogout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()
    : "U";

  const settingsPath = {
    admin: "/admin/settings",
    centerOwner: "/center/settings",
    teacher: "/teacher/settings",
    student: "/student/settings"
  }[user?.role] || "/";

  return (
    <header className="dashboard-header">

      <div className="header-left">

        <button
          type="button"
          className="header-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={23} />
        </button>

        <div className="header-welcome">
          <h5>
            Welcome back, {user?.fullName?.split(" ")[0] || "User"}!
          </h5>
          <p>Here's what's happening with your account today.</p>
        </div>

      </div>

      <div className="header-actions">

        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="header-profile">

          <button
            type="button"
            className="profile-trigger"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
          >
            {user?.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt={user.fullName || "User"}
                className="profile-avatar"
              />
            ) : (
              <div className="profile-avatar profile-initials">
                {initials}
              </div>
            )}

            <div className="profile-info">
              <strong>{user?.fullName || "User"}</strong>
              <span>{user?.role || "Student"}</span>
            </div>

            <ChevronDown size={17} className="profile-chevron" />
          </button>

          {menuOpen && (
            <>
              <button
                type="button"
                className="dropdown-backdrop"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              />

              <div className="profile-dropdown">

                <Link
                  to={settingsPath}
                  onClick={() => setMenuOpen(false)}
                >
                  <Settings size={17} />
                  Settings
                </Link>

                <button
                  type="button"
                  className="dropdown-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Logout
                </button>

              </div>
            </>
          )}

        </div>

      </div>

    </header>
  );
};

export default DashboardHeader;
