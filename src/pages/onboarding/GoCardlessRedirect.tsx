import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import LoadingPage from "../../components/LoadingPage";

interface GoCardlessResponse {
  success: boolean;
  error?: string;
}

interface PostMessage {
  type: string;
}

const GoCardlessRedirect: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleRedirect = async (): Promise<void> => {
      const requisitionId: string | null = localStorage.getItem("requisistion_id");
      
      if (requisitionId) {
        try {
          const response = await axios.post<GoCardlessResponse>(
            "/api/gocardless/record-bank-transactions",
            {
              id: localStorage.getItem("id"),
              requisition_id: requisitionId,
            },
          );
          localStorage.removeItem("requisistion_id");
          if (window.opener && window.opener.postMessage) {
            const message: PostMessage = { type: "GOCARDLESS_CONNECT_SUCCESS" };
            window.opener.postMessage(message, "*");
            // Close popup after sending message
            setTimeout(() => {
              window.close();
            }, 1000);
          } else {
            // Fallback: use localStorage to communicate result and redirect
            localStorage.setItem("gocardless_connection_status", "success");
            localStorage.setItem("gocardless_connection_timestamp", Date.now().toString());
            
            // Redirect to account created success page
            navigate("/account-created-success");
          }
        } catch (error) {
          if (window.opener && window.opener.postMessage) {
            const message: PostMessage = { type: "GOCARDLESS_CONNECT_ERROR" };
            window.opener.postMessage(message, "*");
            // Close popup after sending message
            setTimeout(() => {
              window.close();
            }, 1000);
          } else {
            // Fallback: use localStorage to communicate result and redirect
            localStorage.setItem("gocardless_connection_status", "error");
            localStorage.setItem("gocardless_connection_timestamp", Date.now().toString());
            
            // Redirect to account created success page
            navigate("/account-created-success");
          }
        }
      } else {
        if (window.opener && window.opener.postMessage) {
          const message: PostMessage = { type: "GOCARDLESS_CONNECT_ERROR" };
          window.opener.postMessage(message, "*");
          // Close popup after sending message
          setTimeout(() => {
            window.close();
          }, 1000);
        } else {
          // Fallback: use localStorage to communicate result and redirect
          localStorage.setItem("gocardless_connection_status", "error");
          localStorage.setItem("gocardless_connection_timestamp", Date.now().toString());
          
          // Redirect to account created success page
          navigate("/account-created-success");
        }
      }
    };

    // Call the async function without the .catch() wrapper
    handleRedirect();
  }, [location, navigate]);

  return (
    <div style={{ height: "100vh" }}>
      <LoadingPage />
    </div>
  );
};

export default GoCardlessRedirect;
