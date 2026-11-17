import api from "./api.js";

const testApiConnection = async () => {
  try {
    const response = await api.get("/auth/me");
    console.log("API Connected:", response.data);
  } catch (error) {
    if (error.response) {
      console.log("Backend responded with status:", error.response.status);
      console.log("API connection is working.");
    } else {
      console.error("Backend connection failed:", error.message);
    }
  }
};

export default testApiConnection;