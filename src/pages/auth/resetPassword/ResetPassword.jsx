import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  CheckCircle2
} from "lucide-react";

import { resetPassword } from "../../../services/authService";
import "./ResetPassword.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Invalid or missing reset link.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword(token, password);

      setCompleted(true);
      toast.success("Password reset successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Reset link is invalid or has expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reset-page">
      <section className="reset-card">
        <Link to="/login" className="reset-brand">
          <span className="reset-brand-icon">
            <GraduationCap size={25} />
          </span>
          eduora
        </Link>

        <div className="reset-icon">
          {completed ? (
            <CheckCircle2 size={31} />
          ) : (
            <Lock size={30} />
          )}
        </div>

        {completed ? (
          <div className="reset-content">
            <span className="reset-eyebrow">ALL DONE</span>

            <h1>Password updated!</h1>

            <p>
              Your password has been changed successfully.
              You can now sign in using your new password.
            </p>

            <button
              type="button"
              className="reset-submit"
              onClick={() => navigate("/login", { replace: true })}
            >
              Go to sign in
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <div className="reset-content">
            <span className="reset-eyebrow">SECURE YOUR ACCOUNT</span>

            <h1>Create new password</h1>

            <p>
              Choose a strong password that you haven't used before.
            </p>

            <form onSubmit={handleSubmit}>
              <label htmlFor="newPassword">New password</label>

              <div className="reset-input">
                <Lock size={18} />

                <input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <label htmlFor="confirmNewPassword">
                Confirm new password
              </label>

              <div className="reset-input">
                <Lock size={18} />

                <input
                  id="confirmNewPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <div className="reset-hint">
                Your password must contain at least 8 characters.
              </div>

              <button
                type="submit"
                className="reset-submit"
                disabled={loading}
              >
                {loading ? (
                  <span className="reset-spinner" />
                ) : (
                  <>
                    Reset password
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        <Link to="/login" className="reset-back">
          <ArrowLeft size={17} />
          Back to sign in
        </Link>

        <div className="reset-security">
          <Lock size={14} />
          Your account security matters to us.
        </div>
      </section>
    </main>
  );
}

export default ResetPassword;