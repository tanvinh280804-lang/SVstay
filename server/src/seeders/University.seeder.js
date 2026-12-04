import "dotenv/config";
import University from "../models/University.js";
import connectDB from "../config/database.config.js";
import mongoose from "mongoose";
import { fileURLToPath } from "url";

/**
 * Danh sách trường đại học thật.
 * - Đà Nẵng là trọng tâm của đồ án nên đặt lên đầu.
 * - Hà Nội / TP.HCM chỉ là phần mở rộng, seed số lượng nhỏ.
 * - district là khu vực/cơ sở chính, KHÔNG dùng để suy đoán "gần phòng".
 */
const defaultUniversities = [
    // ==================== ĐÀ NẴNG ====================
    {
        name: "Trường Đại học Bách khoa - Đại học Đà Nẵng",
        short_name: "DUT",
        slug: "dai-hoc-bach-khoa-da-nang",
        city: "Đà Nẵng",
        district: "Liên Chiểu",
        address: "54 Nguyễn Lương Bằng, Hòa Khánh, Liên Chiểu",
        is_active: true,
    },
    {
        name: "Trường Đại học Kinh tế - Đại học Đà Nẵng",
        short_name: "DUE",
        slug: "dai-hoc-kinh-te-da-nang",
        city: "Đà Nẵng",
        district: "Ngũ Hành Sơn",
        address: "71 Ngũ Hành Sơn, Mỹ An, Ngũ Hành Sơn",
        is_active: true,
    },
    {
        name: "Trường Đại học Sư phạm - Đại học Đà Nẵng",
        short_name: "UED",
        slug: "dai-hoc-su-pham-da-nang",
        city: "Đà Nẵng",
        district: "Liên Chiểu",
        address: "459 Tôn Đức Thắng, Hòa Khánh, Liên Chiểu",
        is_active: true,
    },
    {
        name: "Trường Đại học Ngoại ngữ - Đại học Đà Nẵng",
        short_name: "UFL",
        slug: "dai-hoc-ngoai-ngu-da-nang",
        city: "Đà Nẵng",
        district: "Cẩm Lệ",
        address: "131 Lương Nhữ Hộc, Hòa Thọ Đông, Cẩm Lệ",
        is_active: true,
    },
    {
        name: "Trường Đại học Sư phạm Kỹ thuật - Đại học Đà Nẵng",
        short_name: "UTE",
        slug: "dai-hoc-su-pham-ky-thuat-da-nang",
        city: "Đà Nẵng",
        district: "Hải Châu",
        address: "48 Cao Thắng, Thanh Bình, Hải Châu",
        is_active: true,
    },
    {
        name: "Trường Đại học Công nghệ Thông tin và Truyền thông Việt - Hàn",
        short_name: "VKU",
        slug: "dai-hoc-vku-da-nang",
        city: "Đà Nẵng",
        district: "Ngũ Hành Sơn",
        address: "470 Trần Đại Nghĩa, Hòa Quý, Ngũ Hành Sơn",
        is_active: true,
    },
    {
        name: "Viện Nghiên cứu và Đào tạo Việt - Anh - Đại học Đà Nẵng",
        short_name: "VNUK",
        slug: "vien-viet-anh-da-nang",
        city: "Đà Nẵng",
        district: "Hải Châu",
        address: "158A Lê Lợi, Hải Châu 1, Hải Châu",
        is_active: true,
    },
    {
        name: "Trường Đại học Duy Tân",
        short_name: "DTU",
        slug: "dai-hoc-duy-tan",
        city: "Đà Nẵng",
        district: "Thanh Khê",
        address: "254 Nguyễn Văn Linh, Thanh Khê",
        is_active: true,
    },
    {
        name: "Trường Đại học Đông Á",
        short_name: "UDA",
        slug: "dai-hoc-dong-a",
        city: "Đà Nẵng",
        district: "Hải Châu",
        address: "33 Xô Viết Nghệ Tĩnh, Hòa Cường Nam, Hải Châu",
        is_active: true,
    },
    {
        name: "Trường Đại học Kiến trúc Đà Nẵng",
        short_name: "DAU",
        slug: "dai-hoc-kien-truc-da-nang",
        city: "Đà Nẵng",
        district: "Hải Châu",
        address: "566 Núi Thành, Hòa Cường Nam, Hải Châu",
        is_active: true,
    },
    {
        name: "Trường Đại học FPT Đà Nẵng",
        short_name: "FPTU",
        slug: "dai-hoc-fpt-da-nang",
        city: "Đà Nẵng",
        district: "Ngũ Hành Sơn",
        address: "Khu đô thị FPT City, Hòa Hải, Ngũ Hành Sơn",
        is_active: true,
    },
    {
        name: "Trường Đại học Greenwich Việt Nam",
        short_name: "GRE",
        slug: "dai-hoc-greenwich-da-nang",
        city: "Đà Nẵng",
        district: "Sơn Trà",
        address: "658 Ngô Quyền, An Hải Bắc, Sơn Trà",
        is_active: true,
    },

    // ==================== HÀ NỘI (mở rộng) ====================
    {
        name: "Trường Đại học Bách khoa Hà Nội",
        short_name: "HUST",
        slug: "dai-hoc-bach-khoa-ha-noi",
        city: "Hà Nội",
        district: "Hai Bà Trưng",
        address: "Số 1 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng",
        is_active: true,
    },
    {
        name: "Trường Đại học Kinh tế Quốc dân",
        short_name: "NEU",
        slug: "dai-hoc-kinh-te-quoc-dan",
        city: "Hà Nội",
        district: "Hai Bà Trưng",
        address: "207 Giải Phóng, Đồng Tâm, Hai Bà Trưng",
        is_active: true,
    },
    {
        name: "Đại học Quốc gia Hà Nội",
        short_name: "VNU",
        slug: "dai-hoc-quoc-gia-ha-noi",
        city: "Hà Nội",
        district: "Cầu Giấy",
        address: "144 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy",
        is_active: true,
    },

    // ==================== TP. HỒ CHÍ MINH (mở rộng) ====================
    {
        name: "Trường Đại học Bách khoa - Đại học Quốc gia TP.HCM",
        short_name: "HCMUT",
        slug: "dai-hoc-bach-khoa-tp-hcm",
        city: "TP. Hồ Chí Minh",
        district: "Quận 10",
        address: "268 Lý Thường Kiệt, Phường 14, Quận 10",
        is_active: true,
    },
    {
        name: "Trường Đại học Kinh tế TP.HCM",
        short_name: "UEH",
        slug: "dai-hoc-kinh-te-tp-hcm",
        city: "TP. Hồ Chí Minh",
        district: "Quận 3",
        address: "59C Nguyễn Đình Chiểu, Phường 6, Quận 3",
        is_active: true,
    },
    {
        name: "Đại học Quốc gia TP.HCM",
        short_name: "VNU-HCM",
        slug: "dai-hoc-quoc-gia-tp-hcm",
        city: "TP. Hồ Chí Minh",
        district: "Thủ Đức",
        address: "Khu đô thị Đại học Quốc gia, Linh Trung, Thủ Đức",
        is_active: true,
    },
];

const UniversitySeeder = async () => {
    try {
        let insertedCount = 0;
        let skippedCount = 0;

        for (const item of defaultUniversities) {
            const existingUniversity = await University.findOne({
                $or: [
                    { name: item.name },
                    { slug: item.slug },
                ],
            });

            if (existingUniversity) {
                skippedCount++;
                continue;
            }

            await University.create(item);
            insertedCount++;
        }

        console.log(`University seeder completed: ${insertedCount} added, ${skippedCount} already existed.`);
    } catch (error) {
        console.error("Error seeding University:", error);
        throw error;
    }
};

// Allow standalone execution: node src/seeders/University.seeder.js
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    (async () => {
        try {
            await connectDB();
            await UniversitySeeder();
        } catch (error) {
            console.error("Standalone seeding failed:", error);
            process.exit(1);
        } finally {
            await mongoose.connection.close();
            process.exit(0);
        }
    })();
}

export default UniversitySeeder;
