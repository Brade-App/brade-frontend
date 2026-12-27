import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import LoadingPage from "../../components/LoadingPage";

interface SumUpResponse {
  success: boolean;
  error?: string;
}

interface PostMessage {
  type: string;
}

const SumUpRedirect: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const handleRedirect = async (): Promise<void> => {
      const urlParams = new URLSearchParams(location.search);
      const code: string | null = urlParams.get("code");
      const state: string | null = urlParams.get("state");

      if (code && state === "2cFCsY36y95lFHk4") {
        try {
          const response = await axios.post<SumUpResponse>(
            "/api/sumup/record-sumup-transactions",
            {
              id: localStorage.getItem("id"),
              code: code,
              redirect_uri: `${window.location.origin}/sumup-redirect`,
            }
          );
          const message: PostMessage = { type: "SUMUP_CONNECT_SUCCESS" };
          window.opener.postMessage(message, "*");
        } catch (error) {
          console.error("Error handling SumUp redirect:", error);
          const message: PostMessage = { type: "SUMUP_CONNECT_ERROR" };
          window.opener.postMessage(message, "*");
        }
      } else {
        const message: PostMessage = { type: "SUMUP_CONNECT_ERROR" };
        window.opener.postMessage(message, "*");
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

export default SumUpRedirect;
