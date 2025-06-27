import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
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
  
  console.log("GoCardlessRedirect component rendered", { location });

  useEffect(() => {
    console.log("GoCardlessRedirect useEffect triggered");
    
    const handleRedirect = async (): Promise<void> => {
      console.log("handleRedirect function started");
      const requisitionId: string | null = localStorage.getItem("requisistion_id");
      console.log("requisitionId:", requisitionId);
      
      if (requisitionId) {
        try {
          console.log("Making API call to record bank transactions");
          console.log("Request payload:", {
            id: localStorage.getItem("id"),
            requisition_id: requisitionId,
          });
          
          const response = await axios.post<GoCardlessResponse>(
            "/api/gocardless/record-bank-transactions",
            {
              id: localStorage.getItem("id"),
              requisition_id: requisitionId,
            },
          );
          console.log("API call successful:", response.data);
          localStorage.removeItem("requisistion_id");
          console.log("window.opener:", window.opener);
          console.log("window.opener.postMessage:", window.opener?.postMessage);
          if (window.opener && window.opener.postMessage) {
            const message: PostMessage = { type: "GOCARDLESS_CONNECT_SUCCESS" };
            console.log("Sending success message to opener:", message);
            window.opener.postMessage(message, "*");
          } else {
            console.log("GoCardless connection successful, but unable to communicate with opener.");
            console.log("window.opener is null or doesn't have postMessage");
            
            // Fallback: redirect to success page if we can't communicate with opener

            
          }
        } catch (error) {
          console.error("Error handling GoCardless redirect:", error);
          console.error("Error details:", {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            config: error.config
          });
          if (window.opener && window.opener.postMessage) {
            const message: PostMessage = { type: "GOCARDLESS_CONNECT_ERROR" };
            console.log("Sending error message to opener:", message);
            window.opener.postMessage(message, "*");
          } else {
            console.log("GoCardless connection failed, and unable to communicate with opener.");
          }
        }
      } else {
        console.log("No requisition ID found in localStorage");
        if (window.opener && window.opener.postMessage) {
          const message: PostMessage = { type: "GOCARDLESS_CONNECT_ERROR" };
          console.log("Sending error message to opener (no requisition ID):", message);
          window.opener.postMessage(message, "*");
        } else {
          console.log("No requisition ID received, and unable to communicate with opener.");
        }
      }
      
      // Add a delay before closing to ensure the message is sent
      console.log("Waiting 2 seconds before closing window...");
      setTimeout(() => {
        console.log("Closing window now");
        //window.close();
      }, 2000);
    };

    // Call the async function without the .catch() wrapper
    handleRedirect();
  }, [location]);

  return (
    <div style={{ height: "100vh" }}>
      <LoadingPage />
    </div>
  );
};

export default GoCardlessRedirect;
