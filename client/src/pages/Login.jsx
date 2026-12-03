import { useState } from "react";
import { ArrowRight, Boxes, LoaderCircle } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../services/api.js";
import { loginAccount } from "../services/authService.js";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await loginAccount(values);
      const token = result?.accessToken || result?.token;
      if (token) window.localStorage.setItem("buildflow-token", token);
      window.localStorage.setItem("buildflow-authenticated", "true");
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand auth-brand" to="/"><span className="brand-mark"><Boxes size={17} /></span>BuildFlow</Link>
        <span className="eyebrow">WELCOME BACK</span>
        <h1>Sign in to your workspace.</h1>
        <p>Access your saved builds and continue where you left off.</p>
        {location.state?.message && <div className="success-message">{location.state.message}</div>}
        <form className="auth-form" onSubmit={submit}>
          <label className="field"><span>Email</span><input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></label>
          <label className="field"><span>Password</span><input type="password" autoComplete="current-password" required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} /></label>
          {error && <div className="inline-error" role="alert">{error}</div>}
          {!import.meta.env.VITE_API_URL && <small className="api-notice">Authentication requires the backend URL in VITE_API_URL.</small>}
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><LoaderCircle size={15} className="spin" /> Signing in…</> : <>Login <ArrowRight size={15} /></>}</button>
        </form>
        <div className="auth-switch">New to BuildFlow? <Link to="/signup">Create an account</Link></div>
      </section>
    </main>
  );
}
