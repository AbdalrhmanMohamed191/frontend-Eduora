
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  verifyEmail,
  resendVerificationOtp
} from "../../../services/authService";
import "./VerifyEmail.css";

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Enter the 6-digit verification code.");
      return;
    }

    try {
      setLoading(true);

      const response = await verifyEmail({
        email: email.trim(),
        otp
      });

      toast.success(
        response.data?.message || "Email verified successfully!"
      );

      navigate("/login", { replace: true });

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      setResending(true);

      const response = await resendVerificationOtp({
        email: email.trim()
      });

      toast.success(
        response.data?.message ||
        "A new verification code has been sent."
      );

      setOtp("");

    } catch (error) {
      const message = error.response?.data?.message ||
        "Could not resend verification code.";

      toast.error(message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="verify-page">
      <div className="verify-card">

        <div className="verify-logo">
          <span className="verify-logo-icon">E</span>
          <span>Eduora</span>
        </div>

        <div className="verify-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="m3 7 9 6 9-6" />
            <path d="m16 16 2 2 4-4" />
          </svg>
        </div>

        <div className="verify-heading">
          <h1>Verify your email</h1>
          <p>
            We've sent a 6-digit verification code to your email address.
            Enter the code below to activate your Eduora account.
          </p>
        </div>

        <form onSubmit={handleVerify} className="verify-form">

          <div className="verify-field">
            <label htmlFor="verify-email">Email address</label>

            <input
              id="verify-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoComplete="email"
            />
          </div>

          <div className="verify-field">
            <label htmlFor="verify-otp">Verification code</label>

            <input
              id="verify-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="verify-otp-input"
              required
            />

            <span className="verify-hint">
              Enter the 6-digit code sent to your inbox.
            </span>
          </div>

          <button
            type="submit"
            className="verify-submit"
            disabled={loading || otp.length !== 6 || !email.trim()}
          >
            {loading ? "Verifying..." : "Verify email"}
          </button>

        </form>

        <div className="verify-resend">
          <span>Didn't receive the code?</span>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || !email.trim()}
          >
            {resending ? "Sending..." : "Resend code"}
          </button>
        </div>

        <button
          type="button"
          className="verify-back"
          onClick={() => navigate("/login")}
        >
          Back to login
        </button>

        <div className="verify-footer">
          © {new Date().getFullYear()} Eduora. All rights reserved.
        </div>

      </div>
    </div>
  );
};

export default VerifyEmail;
