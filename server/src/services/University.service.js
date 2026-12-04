import University from "../models/University.js";

/**
 * Đà Nẵng là trọng tâm của dự án nên luôn xếp đầu danh sách,
 * Hà Nội / TP.HCM chỉ là phần mở rộng.
 */
const CITY_PRIORITY = {
    "Đà Nẵng": 0,
    "Hà Nội": 1,
    "TP. Hồ Chí Minh": 2,
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Lấy danh sách trường đại học đang hoạt động để Owner chọn và Customer lọc.
 * @param {string} city - Lọc theo thành phố (không bắt buộc)
 */
export const getAllUniversitiesService = async (city = "") => {
    try {
        const filter = { is_active: true };
        if (city && city.trim()) {
            filter.city = new RegExp(escapeRegex(city.trim()), "i");
        }

        const universities = await University.find(filter).lean();
        universities.sort((a, b) => {
            const priorityA = CITY_PRIORITY[a.city] ?? 99;
            const priorityB = CITY_PRIORITY[b.city] ?? 99;
            if (priorityA !== priorityB) return priorityA - priorityB;
            return String(a.name).localeCompare(String(b.name), "vi");
        });

        return { universities };
    } catch (error) {
        console.error(`Error in getAllUniversitiesService: ${error.message}`);
        return { error: "Lỗi hệ thống khi lấy danh sách trường đại học." };
    }
};

export default {
    getAllUniversitiesService,
};
