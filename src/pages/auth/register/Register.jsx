
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  Sparkles,
  CheckCircle2
} from "lucide-react";

import { registerUser } from "../../../services/authService";
import "./register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    if (fullName.length < 3) {
      toast.error("Name must contain at least 3 characters.");
      return;
    }

    if (!email || !phone || !formData.password) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        fullName,
        email,
        phone,
        password: formData.password
      });

      toast.success("Account created! Check your email for the verification code.");

      navigate("/verify-email", {
        replace: true,
        state: {
          email
        }
      });

    } catch (error) {
      // console.log("REGISTER ERROR:", error);
      // console.log("STATUS:", error.response?.status);
      // console.log(
      //   "REQUEST URL:",
      //   error.config?.baseURL + error.config?.url
      // );
      // console.log("SERVER RESPONSE:", error.response?.data);

      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        error.message ||
        "Registration failed. Please try again.";

      toast.error(message);

      // If the account was created but email delivery failed,
      // let the user open verification and request another code.
      if (
        error.response?.status === 503 &&
        error.response?.data?.requiresEmailVerification
      ) {
        navigate("/verify-email", {
          replace: true,
          state: {
            email
          }
        });
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <section className="register-visual">
        <div className="register-visual-content">
          <Link to="/login" className="register-brand">
            <span className="register-brand-icon">
              <GraduationCap size={27} />
            </span>
            <span>eduora</span>
          </Link>

          <div className="register-visual-message">
            <span className="register-eyebrow">
              <Sparkles size={15} />
              YOUR FUTURE STARTS TODAY
            </span>

            <h1>
              Make learning
              <br />
              <span>your greatest</span>
              <br />
              advantage.
            </h1>

            <p>
              Join a smarter learning community.
              Discover lessons, take quizzes, and
              track your progress all in one place.
            </p>

            <div className="register-benefits">
              <div>
                <CheckCircle2 size={18} />
                Access your learning materials
              </div>

              <div>
                <CheckCircle2 size={18} />
                Stay updated with your teachers
              </div>

              <div>
                <CheckCircle2 size={18} />
                Track your academic progress
              </div>
            </div>
          </div>

          <div className="register-visual-footer">
            © {new Date().getFullYear()} Eduora. All rights reserved.
          </div>
        </div>

        <div className="register-decoration register-decoration-one" />
        <div className="register-decoration register-decoration-two" />
      </section>

      <section className="register-form-section">
        <div className="register-form-wrapper">
          <div className="register-mobile-brand">
            <span className="register-brand-icon">
              <GraduationCap size={25} />
            </span>
            <span>eduora</span>
          </div>

          <div className="register-heading">
            <span className="register-form-eyebrow">
              GET STARTED
            </span>

            <h2>Create your account</h2>

            <p>
              Fill in your details and become part of Eduora.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="register-field">
              <label htmlFor="fullName">Full name</label>

              <div className="register-input-wrapper">
                <UserRound size={18} />

                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  autoComplete="name"
                  minLength={3}
                  maxLength={100}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="registerEmail">Email address</label>

              <div className="register-input-wrapper">
                <Mail size={18} />

                <input
                  id="registerEmail"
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

            <div className="register-field">
              <label htmlFor="phone">Phone number</label>

              <div className="register-input-wrapper">
                <Phone size={18} />

                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="registerPassword">Password</label>

              <div className="register-input-wrapper">
                <Lock size={18} />

                <input
                  id="registerPassword"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="confirmPassword">Confirm password</label>

              <div className="register-input-wrapper">
                <Lock size={18} />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="register-spinner" />
              ) : (
                <>
                  Create account
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <div className="register-login-link">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </div>

          <div className="register-security">
            <Lock size={14} />
            Your information is protected and secure.
          </div>
        </div>
      </section>
    </main>
  );
}

export default Register;
