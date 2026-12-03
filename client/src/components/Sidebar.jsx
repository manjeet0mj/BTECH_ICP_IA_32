import { Boxes, LayoutDashboard, LogOut, PlusCircle, Settings } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  function logout() {
    window.localStorage.removeItem("buildflow-token");
    window.localStorage.removeItem("buildflow-authenticated");
    navigate("/login", { replace: true });
  }

  return (
    <aside className="dashboard-sidebar">
      <NavLink to="/" className="brand dashboard-brand"><span className="brand-mark"><Boxes size={17} /></span>BuildFlow</NavLink>
      <span className="sidebar-label">WORKSPACE</span>
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" end><LayoutDashboard size={16} /> Overview</NavLink>
        <NavLink to="/dashboard#builds"><Boxes size={16} /> My builds</NavLink>
        <NavLink to="/builder"><PlusCircle size={16} /> Create a build</NavLink>
        <a href="/dashboard#settings"><Settings size={16} /> Settings</a>
      </nav>
      <button type="button" className="sidebar-logout" onClick={logout}><LogOut size={15} /> Log out</button>
    </aside>
  );
}
