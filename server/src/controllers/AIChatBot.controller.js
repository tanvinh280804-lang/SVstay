import * as AIChatBotService from "../services/AIChatBot.service.js";

/**
 * Controller tiếp nhận yêu cầu chat từ Khách hàng
 * POST /api/customer/chatbot
 */
export const chatWithBot = async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Vui lòng nhập nội dung câu hỏi cho trợ lý AI.",
            });
        }

        const result = await AIChatBotService.chatWithAIService({
            message: message.trim(),
            history: Array.isArray(history) ? history : [],
        });

        // Xử lý trường hợp hết Quota (Rate limit)
        if (result.isQuotaExceeded) {
            return res.status(429).json({
                message: result.error,
                reply: result.error,
                isQuotaExceeded: true,
            });
        }

        // Xử lý các lỗi khác
        if (result.error) {
            return res.status(500).json({
                message: result.error,
                reply: result.error,
                isQuotaExceeded: false,
            });
        }

        return res.status(200).json(result);
    } catch (error) {
        console.error("Lỗi trong AIChatBot controller:", error);
        return res.status(500).json({
            message: error.message || "Lỗi hệ thống khi xử lý trợ lý AI.",
        });
    }
};

export default {
    chatWithBot,
};
