import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import LoadingPage from "../../components/LoadingPage";

interface StripeResponse {
  success: boolean;
  error?: string;
}

interface PostMessage {
  type: string;
}

const StripeRedirect: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const handleRedirect = async (): Promise<void> => {
      const urlParams = new URLSearchParams(location.search);
      const code: string | null = urlParams.get("code");
      if (code) {
        try {
          const response = await axios.post<StripeResponse>(
            "/api/stripe/record-stripe-transactions",
            {
              id: localStorage.getItem("id"),
              code: code,
            }
          );
          if (window.opener && window.opener.postMessage) {
            const message: PostMessage = { type: "STRIPE_CONNECT_SUCCESS" };
            window.opener.postMessage(message, "*");
          } else {
            console.log(
              "Stripe connection successful, but unable to communicate with opener."
            );
          }
        } catch (error) {
          console.error("Error handling Stripe redirect:", error);
          if (window.opener && window.opener.postMessage) {
            const message: PostMessage = { type: "STRIPE_CONNECT_ERROR" };
            window.opener.postMessage(message, "*");
          } else {
            console.log(
              "Stripe connection failed, and unable to communicate with opener."
            );
          }
        }
      } else {
        if (window.opener && window.opener.postMessage) {
          const message: PostMessage = { type: "STRIPE_CONNECT_ERROR" };
          window.opener.postMessage(message, "*");
        } else {
          console.log(
            "No code received, and unable to communicate with opener."
          );
        }
      }
      window.close();
    };

    handleRedirect();
  }, [location]);

  return (
    <div style={{ height: "100vh" }}>
      <LoadingPage />
    </div>
  );
};

export default StripeRedirect;
