import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import LoadingPage from "../../components/LoadingPage";

interface SquareResponse {
  success: boolean;
  error?: string;
}

interface PostMessage {
  type: string;
}

const SquareRedirect: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const handleRedirect = async (): Promise<void> => {
      const urlParams = new URLSearchParams(location.search);
      const code: string | null = urlParams.get("code");
      if (code) {
        try {
          const response = await axios.post<SquareResponse>(
            "/api/square/record-square-transactions",
            {
              id: localStorage.getItem("id"),
              code: code,
            }
          );
          const message: PostMessage = { type: "SQUARE_CONNECT_SUCCESS" };
          window.opener.postMessage(message, "*");
        } catch (error) {
          console.error("Error handling Square redirect:", error);
          const message: PostMessage = { type: "SQUARE_CONNECT_ERROR" };
          window.opener.postMessage(message, "*");
        }
      } else {
        const message: PostMessage = { type: "SQUARE_CONNECT_ERROR" };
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

export default SquareRedirect;
