
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  GraduationCap,
  BookOpen,
  Users,
  Sparkles
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext/AuthContext";
import "./login.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = formData.email.trim().toLowerCase();

    if (!email || !formData.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await login({
        email,
        password: formData.password
      });

      toast.success("Welcome back!");

      navigate("/", { replace: true });

    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please try again.";

      toast.error(message);

      if (
        error.response?.status === 403 &&
        error.response?.data?.requiresEmailVerification
      ) {
        navigate("/verify-email", {
          replace: true,
          state: { email }
        });
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="visual-content">
          <Link to="/login" className="login-brand">
            <span className="brand-icon">
              <GraduationCap size={27} />
            </span>
            <span>eduora</span>
          </Link>

          <div className="visual-message">
            <span className="visual-eyebrow">
              <Sparkles size={15} />
              LEARN. GROW. ACHIEVE.
            </span>

            <h1>
              Your journey to
              <br />
              <span>knowledge</span>
              <br />
              starts here.
            </h1>

            <p>
              A smarter way to connect students, teachers,
              and learning centers in one place.
            </p>
          </div>

          <div className="visual-features">
            <div className="visual-feature">
              <span>
                <BookOpen size={19} />
              </span>

              <div>
                <strong>Learn smarter</strong>
                <small>Access lessons and quizzes</small>
              </div>
            </div>

            <div className="visual-feature">
              <span>
                <Users size={19} />
              </span>

              <div>
                <strong>Stay connected</strong>
                <small>Learn with your educational community</small>
              </div>
            </div>
          </div>

          <div className="visual-footer">
            © {new Date().getFullYear()} Eduora. All rights reserved.
          </div>
        </div>

        <div className="visual-decoration decoration-one" />
        <div className="visual-decoration decoration-two" />
      </section>

      <section className="login-form-section">
        <div className="login-form-wrapper">

          <div className="mobile-brand">
            <span className="brand-icon">
              <GraduationCap size={25} />
            </span>
            <span>eduora</span>
          </div>

          <div className="login-heading">
            <span className="form-eyebrow">
              WELCOME BACK
            </span>

            <h2>Sign in to your account</h2>

            <p>
              Enter your details to continue your learning journey.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">

            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <div className="input-wrapper">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="password-label-row">
                <label htmlFor="password">Password</label>

                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>

              <div className="input-wrapper">
                <Lock size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="login-spinner" />
              ) : (
                <>
                  Sign in
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          <div className="login-bottom">
            <p>
              Don't have an account?{" "}
              <Link to="/register">Create account</Link>
            </p>
          </div>

          <div className="login-security">
            <Lock size={14} />
            Your information is protected and secure.
          </div>

        </div>
      </section>
    </main>
  );
}

export default Login;
