import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

interface LocationState {
  email: string;
}

interface OtpResponse {
  id?: string;
  error?: string;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

const OtpConfirmation: React.FC = () => {
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();
  const location = useLocation();
  const { email } = (location.state as LocationState) || {};
  const inputRefs = useRef<HTMLInputElement[]>([]);

  useEffect(() => {
    inputRefs.current[0].focus();
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.value !== "") {
      if (index < 5) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    try {
      const response = await axios.post<OtpResponse>("/api/verify_otp", {
        email: email,
        token: otpString,
      });
      if (response.data.error) {
        setError("Invalid OTP. Please try again.");
        return;
      }
      const userId = response.data.id;
      if (userId) {
        localStorage.setItem("id", userId);
        navigate("/business-information", { state: { userId } });
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      setError(
        (error as ApiError).response?.data?.error || "An error occurred during sign up"
      );
    }
  };

  const handleResendCode = async () => {
    try {
      await axios.post("/api/resend_otp", {
        email,
      });
      setError(""); 
      alert("A new OTP has been sent to your email.");
    } catch (error) {
      console.error("Error resending OTP:", error);
      setError("Failed to resend OTP. Please try again.");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#ffffff",
      }}
    >
      <div style={{ width: "100%", maxWidth: "400px", padding: "20px" }}>
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <img
            src="/images/logoblack.png"
            alt="Company Logo"
            style={{ width: "100px", height: "auto" }}
          />
        </div>
        <h2
          style={{
            textAlign: "center",
            fontFamily: "Inter, sans-serif",
            fontWeight: 500,
            fontSize: "24px",
            color: "#222222",
          }}
        >
          OTP confirmation
        </h2>
        <p
          style={{
            textAlign: "center",
            fontFamily: "Inter, sans-serif",
            fontSize: "16px",
            color: "#606060",
            marginBottom: "20px",
          }}
        >
          We've sent an OTP code to {email}
        </p>
        <p
          style={{
            textAlign: "center",
            fontFamily: "Inter, sans-serif",
            fontSize: "16px",
            color: "#606060",
            marginBottom: "20px",
          }}
        >
          Input code below
        </p>
        {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "20px",
            }}
          >
            {otp.map((data, index) => {
              return (
                <input
                  key={index}
                  type="text"
                  maxLength={1}
                  ref={(el) => {
                    if (el) {
                      inputRefs.current[index] = el;
                    }
                  }}
                  value={data}
                  onChange={(e) => handleChange(e.target, index)}
                  style={{
                    width: "40px",
                    height: "40px",
                    fontSize: "24px",
                    textAlign: "center",
                    border: "1px solid #efefef",
                    borderRadius: "4px",
                    backgroundColor: "#f2f2f2",
                  }}
                />
              );
            })}
          </div>
          <p
            style={{
              textAlign: "center",
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              color: "#606060",
              marginBottom: "20px",
            }}
          >
            Didn't get any code?{" "}
            <span
              onClick={handleResendCode}
              style={{
                color: "#f564a9",
                cursor: "pointer",
              }}
            >
              Resend code
            </span>
          </p>
          <div style={{ width: "100%", marginTop: "20px" }}>
            <button
              type="submit"
              style={{
                width: "100%",
                height: "52px",
                backgroundColor: "#f564a9",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "16px",
                fontFamily: "Inter, sans-serif",
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              Verify OTP
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OtpConfirmation;
