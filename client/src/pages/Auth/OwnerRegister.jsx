import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  CreditCard,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { ownerRegister } from "../../Services/Auth/OwnerLogin.service";

const inputClass =
  "h-11 w-full rounded-lg bg-[#F7F7F3] pl-10 pr-3 text-sm text-[#19211D] outline-none transition placeholder:text-[#8A948E] focus:bg-white focus:ring-2 focus:ring-[#174C3C]/20";

const passwordInputClass =
  "h-11 w-full rounded-lg bg-[#F7F7F3] pl-10 pr-11 text-sm text-[#19211D] outline-none transition placeholder:text-[#8A948E] focus:bg-white focus:ring-2 focus:ring-[#174C3C]/20";

const initialForm = {
  full_name: "",
  email: "",
  phone_number: "",
  identity_card: "",
  address: "",
  password: "",
  confirm_password: "",
};

const approvalSteps = [
  "Điền thông tin chủ trọ và gửi yêu cầu đăng ký",
  "Admin kiểm tra CCCD và thông tin liên hệ",
  "Tài khoản được kích hoạt, bạn có thể đăng nhập",
];

export default function OwnerRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setErrorMessage("");
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const fail = (message) => {
    setErrorMessage(message);
    toast.warning(message);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const fullName = form.full_name.trim();
    const email = form.email.trim();
    const phone = form.phone_number.trim();
    const identityCard = form.identity_card.trim();
    const address = form.address.trim();

    if (!fullName || !email || !phone || !identityCard || !address || !form.password) {
      return fail("Vui lòng nhập đầy đủ thông tin đăng ký.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return fail("Email không hợp lệ.");
    }
    if (!/^[0-9+\s.-]{9,15}$/.test(phone)) {
      return fail("Số điện thoại không hợp lệ.");
    }
    if (!/^[0-9]{9,12}$/.test(identityCard)) {
      return fail("Số CCCD phải gồm 9 đến 12 chữ số.");
    }
    if (address.length < 5) {
      return fail("Vui lòng nhập địa chỉ cụ thể (ít nhất 5 ký tự).");
    }
    if (form.password.length < 8) {
      return fail("Mật khẩu phải có ít nhất 8 ký tự.");
    }
    if (form.password !== form.confirm_password) {
      return fail("Mật khẩu xác nhận không khớp.");
    }

    try {
      setLoading(true);
      setErrorMessage("");
      const result = await ownerRegister({
        full_name: fullName,
        email,
        phone_number: phone,
        identity_card: identityCard,
        address,
        password: form.password,
      });
      toast.success(
        result?.message || "Đã gửi yêu cầu đăng ký. Vui lòng chờ Admin phê duyệt."
      );
      navigate("/owner/login", {
        replace: true,
        state: { registeredEmail: email },
      });
    } catch (error) {
      const errorMsg =
        error.message ||
        error.response?.data?.message ||
        "Không thể gửi yêu cầu đăng ký. Vui lòng thử lại!";
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen w-full bg-[#F5F5F0] py-8 lg:py-12"
      style={{ fontFamily: '"Be Vietnam Pro", Inter, system-ui, sans-serif' }}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold">
          <Link to="/" className="flex items-center gap-1 text-[#526159] transition hover:text-[#0F382C]">
            <ArrowLeft size={16} />
            Trang chủ
          </Link>
          <span className="text-[#E2E8E4]">/</span>
          <span className="text-[#4F5A54]">Đăng ký Chủ nhà</span>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Cột trái: form đăng ký chủ trọ */}
          <section className="relative overflow-hidden rounded-xl bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 lg:p-10">
            <div className="pointer-events-none absolute -left-24 -top-24 h-60 w-60 rounded-full bg-[#b8eed8]/30 blur-3xl" />

            <div className="relative z-10 mb-8">
              <p className="text-xs font-bold uppercase tracking-wider text-[#174C3C]">Cổng dành cho Chủ nhà</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#19211D] sm:text-[28px] sm:leading-9">
                Đăng ký tài khoản Chủ trọ
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4F5A54]">
                Gửi thông tin để Admin xét duyệt. Tài khoản chỉ đăng nhập được sau khi được phê duyệt.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
              <div>
                <label htmlFor="ownerFullName" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                  Họ và tên
                </label>
                <div className="relative">
                  <UserRound size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                  <input
                    id="ownerFullName"
                    type="text"
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Nguyễn Văn A"
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ownerEmail" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                  <input
                    id="ownerEmail"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="chutro@example.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ownerPhone" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                    <input
                      id="ownerPhone"
                      type="tel"
                      name="phone_number"
                      value={form.phone_number}
                      onChange={handleChange}
                      placeholder="0987654321"
                      autoComplete="tel"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ownerIdentityCard" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                    Số CCCD
                  </label>
                  <div className="relative">
                    <CreditCard size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                    <input
                      id="ownerIdentityCard"
                      type="text"
                      name="identity_card"
                      value={form.identity_card}
                      onChange={handleChange}
                      placeholder="012345678901"
                      inputMode="numeric"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="ownerAddress" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                  Địa chỉ
                </label>
                <div className="relative">
                  <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                  <input
                    id="ownerAddress"
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Số nhà, đường, phường, quận, tỉnh/thành phố"
                    autoComplete="street-address"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ownerPassword" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <LockKeyhole size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                    <input
                      id="ownerPassword"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Ít nhất 8 ký tự"
                      autoComplete="new-password"
                      className={passwordInputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#526159] transition hover:text-[#19211D]"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="ownerConfirmPassword" className="mb-1.5 block text-xs font-semibold text-[#19211D]">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <LockKeyhole size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#526159]" />
                    <input
                      id="ownerConfirmPassword"
                      type={showPassword ? "text" : "password"}
                      name="confirm_password"
                      value={form.confirm_password}
                      onChange={handleChange}
                      placeholder="Nhập lại mật khẩu"
                      autoComplete="new-password"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEE2E2] px-3 py-2.5 text-xs leading-relaxed text-[#B91C1C]"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#174C3C] text-sm font-semibold tracking-wide text-white shadow-sm transition-all duration-200 hover:bg-[#0f362a] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Đang gửi yêu cầu...
                    </>
                  ) : (
                    <>
                      <Building2 size={20} />
                      GỬI YÊU CẦU ĐĂNG KÝ
                    </>
                  )}
                </button>
              </div>
            </form>

            <p className="relative z-10 mt-4 text-center text-xs text-[#4F5A54]">
              Đã có tài khoản Chủ trọ?{" "}
              <Link to="/owner/login" className="font-semibold text-[#174C3C] hover:underline">
                Đăng nhập ngay
              </Link>
            </p>
          </section>

          {/* Cột phải: panel xanh */}
          <aside className="relative hidden flex-col justify-between overflow-hidden rounded-xl bg-[#0F382C] p-8 text-white lg:sticky lg:top-8 lg:col-span-5 lg:flex">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#174C3C]/50 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-[#174C3C]/40 blur-2xl" />

            <div className="relative">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Building2 size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold leading-none tracking-tight">SVstay</span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-200/80">
                    Dành cho Chủ nhà
                  </span>
                </div>
              </div>

              <div className="mt-10 inline-flex items-center gap-2 rounded-md border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                <Clock3 size={14} />
                Duyệt tài khoản trong 24 giờ
              </div>

              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight">
                Đăng tin minh bạch, tiếp cận sinh viên.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-emerald-50/80">
                SVstay kiểm tra thông tin chủ trọ trước khi kích hoạt để đảm bảo môi trường thuê an toàn.
              </p>

              <ol className="mt-8 space-y-3.5">
                {approvalSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm text-emerald-50/90">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-300/15 text-[11px] font-bold text-emerald-200">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative mt-10 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-emerald-50/70">
              <ShieldCheck size={15} className="text-emerald-300" />
              Thông tin CCCD chỉ dùng để xét duyệt và được bảo mật
            </div>
          </aside>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[#707974] lg:hidden">
          <CheckCircle2 size={14} className="text-[#174C3C]" />
          Tài khoản được kích hoạt sau khi Admin phê duyệt
        </div>
      </div>
    </main>
  );
}
