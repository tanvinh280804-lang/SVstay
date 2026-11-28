import { customerApi } from "../../config/axios.config.jsx";

/**
 * Gửi tin nhắn đến AI Chatbot tư vấn phòng trọ
 * @param {Object} data - { message: string, history: Array<{ role: 'user'|'model', text: string }> }
 * @returns {Promise<{ reply: string, isQuotaExceeded?: boolean, success?: boolean, error?: string }>}
 */
export const sendMessageToBot = async ({ message, history = [] }) => {
  try {
    const response = await customerApi.post("/chatbot", {
      message,
      history,
    });
    return response;
  } catch (error) {
    console.error("Lỗi khi gửi tin nhắn tới AI Chatbot:", error);

    const status = error.status || error.response?.status;
    const responseData = error.response?.data || error;

    // Kiểm tra nếu lỗi do hết quota (429)
    if (status === 429 || responseData?.isQuotaExceeded) {
      return {
        success: false,
        isQuotaExceeded: true,
        reply:
          responseData?.reply ||
          responseData?.message ||
          "Hệ thống AI hiện đang tạm thời hết lượt yêu cầu (quota) trong ngày/phút. Quý khách vui lòng thử lại sau ít phút hoặc tra cứu danh sách phòng trực tiếp trên website SVstay!",
      };
    }

    // Lỗi khác
    return {
      success: false,
      isQuotaExceeded: false,
      error:
        responseData?.message ||
        error.message ||
        "Đã xảy ra lỗi khi kết nối tới máy chủ AI. Vui lòng thử lại sau!",
      reply:
        responseData?.reply ||
        responseData?.message ||
        "Xin lỗi, hiện tại hệ thống AI đang gặp sự cố kết nối. Bạn vui lòng thử lại sau ít phút nhé!",
    };
  }
};

export default {
  sendMessageToBot,
};
