import { ArrowUpRight, Boxes } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link className="brand" to="/" aria-label="BuildFlow home">
          <span className="brand-mark"><Boxes size={17} /></span>
          <span>BuildFlow</span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          <NavLink className={({ isActive }) => isActive ? "nav-link active" : "nav-link"} to="/">Home</NavLink>
          <a className="nav-link" href="/#features">Features</a>
          <a className="nav-link" href="/#how-it-works">How it works</a>
        </nav>
        <div className="nav-actions">
          <NavLink className="nav-link nav-login" to="/login">Login</NavLink>
          <Link className="button button-small button-primary nav-cta" to="/signup">
            Get started <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </header>
  );
}
