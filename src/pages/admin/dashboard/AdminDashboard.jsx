
import {
  Users,
  Building2,
  GraduationCap,
  UserRound,
  BookOpen,
  ClipboardList,
  ArrowUpRight,
  Activity
} from "lucide-react";

import "./AdminDashboard.css";

const stats = [
  {
    title: "Total Users",
    value: "—",
    description: "All registered accounts",
    icon: Users,
    color: "purple"
  },
  {
    title: "Learning Centers",
    value: "—",
    description: "Registered centers",
    icon: Building2,
    color: "blue"
  },
  {
    title: "Teachers",
    value: "—",
    description: "Active teachers",
    icon: GraduationCap,
    color: "orange"
  },
  {
    title: "Students",
    value: "—",
    description: "Registered students",
    icon: UserRound,
    color: "green"
  }
];

const quickLinks = [
  {
    title: "Manage Users",
    description: "View and manage platform accounts",
    icon: Users,
    path: "/admin/users"
  },
  {
    title: "Manage Centers",
    description: "Review and manage learning centers",
    icon: Building2,
    path: "/admin/centers"
  },
  {
    title: "Manage Teachers",
    description: "View registered teachers",
    icon: GraduationCap,
    path: "/admin/teachers"
  },
  {
    title: "Platform Reports",
    description: "Explore platform performance",
    icon: Activity,
    path: "/admin/reports"
  }
];

const AdminDashboard = () => {
  return (
    <div className="admin-dashboard">

      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">OVERVIEW</span>
          <h2>Dashboard Overview</h2>
          <p>Monitor and manage your Eduora platform.</p>
        </div>

        <div className="admin-date">
          <Activity size={17} />
          Platform Overview
        </div>
      </div>

      {/* STATISTICS */}

      <section className="admin-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="admin-stat-card" key={item.title}>
              <div className={`admin-stat-icon ${item.color}`}>
                <Icon size={22} />
              </div>

              <div className="admin-stat-info">
                <span>{item.title}</span>
                <h3>{item.value}</h3>
                <p>{item.description}</p>
              </div>

              <ArrowUpRight
                className="admin-stat-arrow"
                size={18}
              />
            </div>
          );
        })}
      </section>

      {/* PLATFORM CONTENT */}

      <section className="admin-overview-grid">

        <div className="admin-panel admin-platform-panel">
          <div className="admin-panel-heading">
            <div>
              <h4>Platform Management</h4>
              <p>Quick access to platform sections</p>
            </div>

            <div className="admin-panel-heading-icon">
              <BookOpen size={19} />
            </div>
          </div>

          <div className="admin-quick-links">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  href={item.path}
                  className="admin-quick-link"
                  key={item.title}
                >
                  <div className="admin-quick-icon">
                    <Icon size={20} />
                  </div>

                  <div className="admin-quick-content">
                    <h5>{item.title}</h5>
                    <p>{item.description}</p>
                  </div>

                  <ArrowUpRight size={17} />
                </a>
              );
            })}
          </div>
        </div>

        <div className="admin-panel admin-activity-panel">
          <div className="admin-panel-heading">
            <div>
              <h4>Recent Activity</h4>
              <p>Latest platform updates</p>
            </div>

            <div className="admin-panel-heading-icon">
              <ClipboardList size={19} />
            </div>
          </div>

          <div className="admin-empty-state">
            <div className="admin-empty-icon">
              <Activity size={25} />
            </div>

            <h5>Activity will appear here</h5>
            <p>
              Recent registrations, center requests and
              platform updates will be displayed here.
            </p>
          </div>
        </div>

      </section>

    </div>
  );
};

export default AdminDashboard;
