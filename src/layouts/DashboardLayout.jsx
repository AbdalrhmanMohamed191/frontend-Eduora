
// import { Outlet } from "react-router-dom";
// import { useAuth } from "../../src/context/AuthContext/AuthContext";

// import DashboardSidebar from "../layouts/DashboardSidebar";
// import DashboardHeader from "../layouts/DashboardHeader";

// import "./DashboardLayout.css";

// const DashboardLayout = () => {
//   const { user, logout } = useAuth();

//   return (
//     <div className="dashboard-layout">

//       <DashboardSidebar
//         role={user?.role}
//       />

//       <div className="dashboard-main">

//         <DashboardHeader
//           user={user}
//           onLogout={logout}
//         />

//         <main className="dashboard-content">
//           <Outlet />
//         </main>

//       </div>

//     </div>
//   );
// };

// export default DashboardLayout;



import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../../src/context/AuthContext/AuthContext";

import DashboardSidebar from "../layouts/DashboardSidebar";
import DashboardHeader from "../layouts/DashboardHeader";

import "./DashboardLayout.css";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="dashboard-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      <DashboardSidebar
        role={user?.role}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="dashboard-main">
        <DashboardHeader
          user={user}
          onLogout={logout}
          onMenuClick={() => setSidebarOpen((prev) => !prev)}
        />

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
