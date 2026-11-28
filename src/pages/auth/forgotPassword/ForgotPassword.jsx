import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  LockKeyhole
} from "lucide-react";

import { forgotPassword } from "../../../services/authService";
import "./forgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      await forgotPassword(normalizedEmail);

      setSubmitted(true);
      toast.success("If the account exists, a reset link will be sent.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="forgot-page">
      <section className="forgot-card">
        <Link to="/login" className="forgot-brand">
          <span className="forgot-brand-icon">
            <GraduationCap size={25} />
          </span>
          eduora
        </Link>

        <div className="forgot-icon">
          {submitted ? (
            <Mail size={30} />
          ) : (
            <LockKeyhole size={30} />
          )}
        </div>

        {submitted ? (
          <div className="forgot-content">
            <span className="forgot-eyebrow">CHECK YOUR EMAIL</span>

            <h1>Check your inbox</h1>

            <p>
              If an account exists with <strong>{email}</strong>,
              you will receive a password reset link shortly.
            </p>

            <button
              type="button"
              className="forgot-submit"
              onClick={() => setSubmitted(false)}
            >
              Try another email
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <div className="forgot-content">
            <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>

            <h1>Forgot password?</h1>

            <p>
              Don't worry. Enter your email address and we'll
              send you a link to reset your password.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="forgotEmail">Email address</label>

              <div className="forgot-input">
                <Mail size={18} />

                <input
                  id="forgotEmail"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <button
                type="submit"
                className="forgot-submit"
                disabled={loading}
              >
                {loading ? (
                  <span className="forgot-spinner" />
                ) : (
                  <>
                    Send reset link
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        <Link to="/login" className="forgot-back">
          <ArrowLeft size={17} />
          Back to sign in
        </Link>

        <div className="forgot-security">
          <LockKeyhole size={14} />
          Your account security matters to us.
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;