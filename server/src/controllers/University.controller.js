import * as UniversityService from "../services/University.service.js";

/**
 * Lấy danh sách trường đại học cho bộ lọc và form Chủ trọ
 * GET /api/customer/universities và /api/owner/universities
 */
export const getAllUniversities = async (req, res) => {
    try {
        const result = await UniversityService.getAllUniversitiesService(req.query.city);

        if (result.error) {
            return res.status(400).json({ message: result.error });
        }

        return res.status(200).json({
            message: "Lấy danh sách trường đại học thành công.",
            ...result,
        });
    } catch (error) {
        console.error(`Error in getAllUniversities controller: ${error.message}`);
        return res.status(500).json({
            message: "Lỗi hệ thống khi lấy danh sách trường đại học.",
        });
    }
};

export default {
    getAllUniversities,
};
