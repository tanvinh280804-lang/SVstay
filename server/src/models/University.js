import mongoose from "mongoose";
import slugify from "slugify";

const universitySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Tên trường đại học là bắt buộc"],
        unique: [true, "Trường đại học đã tồn tại"],
        trim: true,
    },

    short_name: {
        type: String,
        trim: true,
        default: "",
    },

    slug: {
        type: String,
        required: [true, "Slug trường đại học là bắt buộc"],
        unique: [true, "Slug trường đại học đã tồn tại"],
        trim: true,
    },

    city: {
        type: String,
        required: [true, "Thành phố là bắt buộc"],
        trim: true,
    },

    // Khu vực/cơ sở chính - chỉ để tham khảo, không dùng để suy đoán "gần"
    district: {
        type: String,
        trim: true,
        default: "",
    },

    address: {
        type: String,
        trim: true,
        default: "",
    },

    is_active: {
        type: Boolean,
        default: true,
    },

}, { timestamps: true });

universitySchema.pre('validate', function () {
    if (this.name && !this.slug) {
        this.slug = slugify(this.name, { lower: true, strict: true, locale: 'vi' });
    }
});

const University = mongoose.model("University", universitySchema);

export default University;
