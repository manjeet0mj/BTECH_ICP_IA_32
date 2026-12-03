import { useState } from "react";
import { ArrowRight, Boxes, LoaderCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../services/api.js";
import { registerAccount } from "../services/authService.js";

export default function Signup() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (values.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const result = await registerAccount({ name: values.name, email: values.email, password: values.password });
      const token = result?.accessToken || result?.token;
      if (token) {
        window.localStorage.setItem("buildflow-token", token);
        window.localStorage.setItem("buildflow-authenticated", "true");
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/login", { replace: true, state: { message: "Account created. Sign in to continue." } });
      }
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
        <span className="eyebrow">GET STARTED</span>
        <h1>Create your account.</h1>
        <p>Set up a workspace for your e-commerce projects.</p>
        <form className="auth-form" onSubmit={submit}>
          <label className="field"><span>Full name</span><input autoComplete="name" required maxLength={100} value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /></label>
          <label className="field"><span>Email</span><input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></label>
          <label className="field"><span>Password</span><input type="password" autoComplete="new-password" minLength={8} required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} /></label>
          <label className="field"><span>Confirm password</span><input type="password" autoComplete="new-password" minLength={8} required value={values.confirmPassword} onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })} /></label>
          {error && <div className="inline-error" role="alert">{error}</div>}
          {!import.meta.env.VITE_API_URL && <small className="api-notice">Account creation requires the backend URL in VITE_API_URL.</small>}
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? <><LoaderCircle size={15} className="spin" /> Creating account…</> : <>Create account <ArrowRight size={15} /></>}</button>
        </form>
        <div className="auth-switch">Already registered? <Link to="/login">Log in</Link></div>
      </section>
    </main>
  );
}
