import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import LoadingPage from "../../components/LoadingPage";

interface StripeTokenResponse {
  success: boolean;
  access_token?: string;
  error?: string;
}

const AccountCreatedSuccessly: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const authorizationProcessed = useRef<boolean>(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    const handleAuthorization = async (): Promise<void> => {
      if (authorizationProcessed.current) return;
      authorizationProcessed.current = true;

      const urlParams = new URLSearchParams(location.search);
      const authorization_code: string | null = urlParams.get("code");

      if (authorization_code) {
        try {
          const response = await axios.post<StripeTokenResponse>("/api/stripe/get_access_token", {
            code: authorization_code,
          });
        } catch (error) {
          console.error("Error connecting Stripe account:", error);
          setError("Failed to connect Stripe account. Please try again.");
        }
      }

      setIsLoading(false);

      // Set a timeout to navigate after showing the success message
      timer = setTimeout(() => {
        navigate("/main-menu");
      }, 3500);
    };

    handleAuthorization();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [location, navigate]);

  if (isLoading) {
    return (
      <div style={{ height: "100vh" }}>
        <LoadingPage />
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#fcfcfc",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "450px",
          padding: "40px",
          textAlign: "center",
        }}
      >
        <img
          src="/images/success.png"
          alt="Success"
          style={{
            width: "80px",
            height: "80px",
          }}
        />
        <h2
          style={{
            fontFamily: "Inter, sans-serif",
            fontWeight: 600,
            fontSize: "26px",
            color: "#222222",
          }}
        >
          Account Created Successfully!✨
        </h2>
        <p
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "16px",
            fontWeight: 500,
            color: "#5C5C5C",
            marginBottom: "30px",
          }}
        >
          You will be redirected to your dashboard shortly.
        </p>
        {error && (
          <p
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              color: "red",
              marginTop: "10px",
            }}
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
};

export default AccountCreatedSuccessly;
