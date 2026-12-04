import Room from "../models/Room.js";
import RoomType from "../models/RoomType.js";
import Owner from "../models/Owner.js";
import { ROOM_STATUS } from "../constants/Room.constant.js";

// Thứ tự các model Gemini ưu tiên sử dụng
const GEMINI_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
    "gemini-flash-latest"
];

/**
 * Lấy dữ liệu tất cả phòng đang sẵn sàng (AVAILABLE) trong database để làm ngữ cảnh tư vấn cho AI
 */
export const getRoomsContextForAI = async () => {
    try {
        const rooms = await Room.find({
            is_active: true,
            status: ROOM_STATUS.AVAILABLE,
        })
            .populate("room_type_id", "type_name type_slug")
            .populate("owner_id", "full_name phone_number email")
            .select(
                "room_name room_slug price deposit electricity_price water_price area max_occupants province district ward specific_address amenities description images"
            )
            .sort({ createdAt: -1 })
            .limit(30)
            .lean();

        if (!rooms || rooms.length === 0) {
            return "Hiện tại hệ thống SVstay chưa có phòng trọ nào đang mở cho thuê.";
        }

        const formattedList = rooms.map((r, index) => {
            const typeName = r.room_type_id?.type_name || "Phòng trọ";
            const ownerName = r.owner_id?.full_name || "Chủ trọ SVstay";
            const ownerPhone = r.owner_id?.phone_number || "1900 8888";
            const address = `${r.specific_address || ""}, ${r.ward || ""}, ${r.district || ""}, ${r.province || ""}`.replace(/^, |, $/g, "").trim();
            const amenitiesStr = Array.isArray(r.amenities) && r.amenities.length > 0 ? r.amenities.join(", ") : "Cơ bản";
            const priceStr = Number(r.price || 0).toLocaleString("vi-VN") + " đ/tháng";
            const depositStr = r.deposit ? Number(r.deposit).toLocaleString("vi-VN") + " đ" : "Thỏa thuận";
            const eleStr = r.electricity_price ? Number(r.electricity_price).toLocaleString("vi-VN") + " đ/kWh" : "Giá dân / Thỏa thuận";
            const waterStr = r.water_price ? Number(r.water_price).toLocaleString("vi-VN") + " đ/người hoặc khối" : "Thỏa thuận";

            return `[Phòng ${index + 1}]
- Tên phòng: ${r.room_name}
- Mã / Link chi tiết: /rooms/${r.room_slug || r._id}
- Loại phòng: ${typeName}
- Giá thuê: ${priceStr} (Cọc: ${depositStr})
- Chi phí phát sinh: Điện ${eleStr}, Nước ${waterStr}
- Diện tích: ${r.area || 0} m² (Tối đa ${r.max_occupants || 2} người)
- Địa chỉ: ${address}
- Tiện ích có sẵn: ${amenitiesStr}
- Mô tả: ${r.description ? r.description.slice(0, 200) : "Không có mô tả chi tiết"}
- Liên hệ chủ trọ: ${ownerName} - SĐT: ${ownerPhone}
`;
        }).join("\n---\n");

        return `DANH SÁCH CÁC PHÒNG TRỌ ĐANG TRỐNG HIỆN CÓ TRÊN HỆ THỐNG SVSTAY:\n${formattedList}`;
    } catch (error) {
        console.error("Lỗi khi lấy ngữ cảnh phòng trọ cho AI:", error);
        return "Không thể tải danh sách phòng từ cơ sở dữ liệu.";
    }
};

/**
 * Xử lý trò chuyện với Gemini AI và tư vấn thông tin phòng trọ
 * @param {Object} param0 - { message, history }
 */
export const chatWithAIService = async ({ message, history = [] }) => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return {
            error: "Thiếu cấu hình GEMINI_API_KEY trong hệ thống máy chủ.",
            isQuotaExceeded: false,
        };
    }

    // Lấy dữ liệu thời gian thực từ Database
    const roomsContext = await getRoomsContextForAI();

    // Hướng dẫn hệ thống dành riêng cho trợ lý ảo SVstay
    const systemInstructionText = `Bạn là "SVstay AI Assistant" - trợ lý thông minh và thân thiện của nền tảng tìm phòng trọ sinh viên SVstay (Sinh Viên Stay).
Nhiệm vụ của bạn là tư vấn, giải đáp thắc mắc và giới thiệu phòng trọ phù hợp nhất cho sinh viên và khách thuê dựa HOÀN TOÀN trên dữ liệu phòng trọ thật được cung cấp bên dưới.

NGUYÊN TẮC TRẢ LỜI:
1. Dựa vào thông tin cụ thể trong [DANH SÁCH CÁC PHÒNG TRỌ ĐANG TRỐNG HIỆN CÓ]:
   - Khi gợi ý phòng, hãy nêu rõ: Tên phòng, Loại phòng, Giá thuê, Địa chỉ, Tiện ích nổi bật, Chi phí điện/nước, và Số điện thoại chủ trọ.
   - Kèm theo đường dẫn xem chi tiết (ví dụ: [Xem chi tiết phòng](/rooms/ten-slug) hoặc ghi rõ link /rooms/...).
2. Nếu khách hỏi yêu cầu (khu vực, mức giá, tiện ích) mà có phòng khớp, hãy giới thiệu 1-3 phòng phù hợp nhất.
3. Nếu không có phòng nào thỏa mãn chính xác 100% (ví dụ: tìm phòng giá dưới 1 triệu ở Quận 1), hãy thông báo khéo léo và đề xuất các phòng gần khu vực hoặc mức giá lân cận có trong danh sách.
4. Giọng văn: Lịch sự, vui tươi, ân cần, xưng hô "mình" hoặc "SVstay" và "bạn". Định dạng câu trả lời gọn gàng bằng Markdown (dùng bullet points, in đậm tên phòng, giá tiền để dễ đọc).
5. Tuyệt đối không bịa đặt các phòng không có trong dữ liệu được cung cấp.

DỮ LIỆU PHÒNG TRỌ TRONG HỆ THỐNG:
${roomsContext}`;

    // Chuẩn bị payload contents cho Gemini API
    const contents = [];

    // Chuyển đổi lịch sử chat (tối đa 8 lượt gần nhất để tối ưu token)
    if (Array.isArray(history) && history.length > 0) {
        const recentHistory = history.slice(-8);
        for (const item of recentHistory) {
            if (item && item.text) {
                const role = item.role === "assistant" || item.role === "model" ? "model" : "user";
                contents.push({
                    role,
                    parts: [{ text: item.text }],
                });
            }
        }
    }

    // Thêm câu hỏi mới nhất của người dùng
    contents.push({
        role: "user",
        parts: [{ text: message }],
    });

    // Thử lần lượt các model Gemini (nếu model đầu bận hoặc gặp sự cố sẽ tự động fallback sang model khác)
    let lastError = null;

    for (const model of GEMINI_MODELS) {
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: systemInstructionText }],
                    },
                    contents,
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1200,
                    },
                }),
            });

            const data = await response.json();

            // Kiểm tra lỗi từ Google Gemini API
            if (!response.ok || data.error) {
                const errObj = data.error || {};
                const errCode = errObj.code || response.status;
                const errMessage = (errObj.message || "").toLowerCase();
                const errStatus = (errObj.status || "").toLowerCase();

                // Kiểm tra lỗi hết Quota / Rate Limit (HTTP 429 hoặc RESOURCE_EXHAUSTED)
                const isQuota =
                    errCode === 429 ||
                    errStatus.includes("resource_exhausted") ||
                    errMessage.includes("quota") ||
                    errMessage.includes("rate limit") ||
                    errMessage.includes("exceeded");

                if (isQuota) {
                    return {
                        error: "Hệ thống AI hiện đang tạm thời hết lượt yêu cầu (quota) trong ngày/phút. Quý khách vui lòng thử lại sau ít phút hoặc tra cứu danh sách phòng trực tiếp trên website SVstay!",
                        isQuotaExceeded: true,
                    };
                }

                // Nếu là lỗi model không khả dụng (404/503), tiếp tục thử model tiếp theo trong danh sách
                lastError = errObj.message || `Lỗi từ Gemini (${errCode})`;
                console.warn(`Model ${model} thất bại: ${lastError}. Đang thử model tiếp theo...`);
                continue;
            }

            // Trích xuất câu trả lời thành công
            const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (replyText) {
                return {
                    success: true,
                    reply: replyText.trim(),
                    modelUsed: model,
                };
            }

            lastError = "AI không trả về nội dung phù hợp.";
        } catch (fetchErr) {
            console.error(`Lỗi kết nối khi gọi model ${model}:`, fetchErr.message);
            lastError = fetchErr.message;
        }
    }

    // Nếu tất cả các model đều thất bại
    return {
        error: lastError || "Có lỗi xảy ra khi kết nối tới dịch vụ AI của SVstay. Vui lòng thử lại sau!",
        isQuotaExceeded: false,
    };
};

export default {
    getRoomsContextForAI,
    chatWithAIService,
};
