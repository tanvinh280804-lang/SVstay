import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bot,
  Sparkles,
  Send,
  X,
  RotateCcw,
  AlertTriangle,
  ChevronDown,
  Building2,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import { sendMessageToBot } from "../../../services/Customer/AIChatBot.service";

// Các gợi ý câu hỏi nhanh
const QUICK_SUGGESTIONS = [
  "Phòng trọ dưới 3 triệu ở Cầu Giấy",
  "Có phòng nào có gác lửng, máy giặt không?",
  "Ký túc xá / Sleepbox giá rẻ gần ĐHQG",
  "Phòng trọ khép kín ở Bình Thạnh giá bao nhiêu?",
];

// Tin nhắn chào mừng mặc định
const INITIAL_MESSAGE = {
  role: "model",
  text: "Xin chào bạn! Mình là **SVstay AI** 🏠 – Trợ lý tư vấn phòng trọ ảo. Mình có thể giúp bạn tìm phòng trọ giá tốt, kiểm tra chi phí điện nước, tiện ích, vị trí hoặc thông tin liên hệ chủ trọ trực tiếp từ hệ thống. Bạn đang tìm phòng ở khu vực nào?",
  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
};

export default function AIChatBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Tự động cuộn xuống tin nhắn mới nhất
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, loading]);

  // Xử lý gửi tin nhắn
  const handleSend = async (textToSend) => {
    const text = (textToSend || inputValue).trim();
    if (!text || loading) return;

    // Tin nhắn của người dùng
    const userMsg = {
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue("");
    setLoading(true);
    setIsQuotaExceeded(false);

    try {
      // Chuẩn bị history cho API (chỉ lấy text & role)
      const historyPayload = newMessages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await sendMessageToBot({
        message: text,
        history: historyPayload,
      });

      if (res?.isQuotaExceeded) {
        setIsQuotaExceeded(true);
      }

      const botReply = {
        role: "model",
        text: res?.reply || "Đã xảy ra lỗi, vui lòng thử lại!",
        isQuota: res?.isQuotaExceeded || false,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (err) {
      const errorMsg = {
        role: "model",
        text: err?.message || "Lỗi kết nối tới hệ thống AI. Vui lòng thử lại sau!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Xóa lịch sử chat và làm mới
  const handleResetChat = () => {
    setMessages([
      {
        ...INITIAL_MESSAGE,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setIsQuotaExceeded(false);
  };

  /**
   * Phân tích văn bản markdown cơ bản thành các thẻ HTML an toàn
   * Hỗ trợ in đậm (**text**), gạch đầu dòng (- ), và liên kết phòng trọ (/rooms/...)
   */
  const renderFormattedText = (rawText) => {
    if (!rawText) return null;

    // Tách dòng
    const lines = rawText.split("\n");

    return lines.map((line, lineIdx) => {
      // Dòng gạch đầu dòng
      const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ");
      const cleanLine = isBullet ? line.trim().slice(2) : line;

      // Tìm kiếm các đường dẫn /rooms/... hoặc [text](/rooms/...)
      const parts = cleanLine.split(/(\[.*?\]\(.*?\)|\/rooms\/[a-zA-Z0-9_-]+)/g);

      const parsedContent = parts.map((part, partIdx) => {
        // Khớp dạng markdown link: [Xem chi tiết](/rooms/slug)
        const mdLinkMatch = part.match(/\[(.*?)\]\((.*?)\)/);
        if (mdLinkMatch) {
          const [, title, url] = mdLinkMatch;
          return (
            <Link
              key={partIdx}
              to={url}
              className="inline-flex items-center gap-1 font-bold text-emerald-700 underline hover:text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded transition"
              onClick={() => setIsOpen(false)}
            >
              <span>{title}</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          );
        }

        // Khớp dạng đường dẫn trực tiếp: /rooms/slug-phong
        if (part.startsWith("/rooms/")) {
          return (
            <Link
              key={partIdx}
              to={part}
              className="inline-flex items-center gap-1 font-bold text-emerald-700 underline hover:text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded transition"
              onClick={() => setIsOpen(false)}
            >
              <span>Xem phòng</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          );
        }

        // Xử lý in đậm **text**
        const boldParts = part.split(/(\*\*.*?\*\*)/g);
        return boldParts.map((bPart, bIdx) => {
          if (bPart.startsWith("**") && bPart.endsWith("**")) {
            return (
              <strong key={bIdx} className="font-bold text-slate-900">
                {bPart.slice(2, -2)}
              </strong>
            );
          }
          return bPart;
        });
      });

      if (isBullet) {
        return (
          <div key={lineIdx} className="flex items-start gap-2 my-1">
            <span className="text-emerald-600 font-bold">•</span>
            <div className="flex-1">{parsedContent}</div>
          </div>
        );
      }

      return (
        <p key={lineIdx} className={line.trim() === "" ? "h-2" : "my-0.5"}>
          {parsedContent}
        </p>
      );
    });
  };

  return (
    <>
      {/* Nút bấm nổi mở Chatbot (FAB) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#113A2E] via-[#1a4a3c] to-[#1F5E4B] px-4 py-3 text-white shadow-2xl shadow-emerald-900/30 transition-all duration-300 hover:scale-105 hover:shadow-emerald-900/50 cursor-pointer group border border-white/20"
          aria-label="Mở trợ lý AI tìm phòng"
        >
          <div className="relative flex items-center justify-center">
            <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div className="flex flex-col text-left pr-1">
            <span className="text-xs font-bold leading-tight flex items-center gap-1">
              <span>Hỏi AI tìm phòng</span>
              <span className="bg-amber-400 text-slate-900 text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                AI
              </span>
            </span>
            <span className="text-[10px] text-white/80">Tư vấn phòng 24/7</span>
          </div>
        </button>
      )}

      {/* Cửa sổ Chatbot dạng Modal Drawer */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex w-[calc(100vw-32px)] sm:w-[420px] h-[590px] max-h-[85vh] flex-col rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          
          {/* Header Chatbot */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#113A2E] via-[#174638] to-[#1F5E4B] px-5 py-4 text-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 shadow-inner">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#113A2E]"></span>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm text-white tracking-wide">
                    SVstay AI Trợ Lý
                  </h3>
                  <span className="bg-emerald-400/25 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    Online
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100/80">
                  Tư vấn phòng trọ trực tiếp từ Database
                </p>
              </div>
            </div>

            {/* Các nút điều khiển */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                className="w-8 h-8 rounded-lg text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
                title="Làm mới cuộc trò chuyện"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg text-white/70 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
                title="Đóng cửa sổ chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Banner thông báo nếu hết Quota */}
          {isQuotaExceeded && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-start gap-2.5 shrink-0 text-amber-900 text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Hệ thống AI hiện đang tạm thời hết lượt yêu cầu (quota).</p>
                <p className="text-amber-700 mt-0.5">
                  Bạn có thể xem danh sách tất cả phòng trọ trực tiếp tại{" "}
                  <Link
                    to="/rooms"
                    onClick={() => setIsOpen(false)}
                    className="font-bold underline text-amber-900 hover:text-amber-950"
                  >
                    Trang danh sách phòng trọ
                  </Link>
                  .
                </p>
              </div>
            </div>
          )}

          {/* Vùng tin nhắn (Message Body) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60 text-sm">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";

              return (
                <div
                  key={idx}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed shadow-xs ${
                      isUser
                        ? "bg-[#113A2E] text-white rounded-br-xs"
                        : msg.isQuota
                        ? "bg-amber-50 text-amber-950 border border-amber-200 rounded-bl-xs"
                        : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs"
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 mb-1.5 pb-1 border-b border-slate-100 text-[11px] font-bold text-[#113A2E]">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>SVstay AI</span>
                      </div>
                    )}

                    <div className="text-[13px] break-words">
                      {isUser ? msg.text : renderFormattedText(msg.text)}
                    </div>
                  </div>

                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Trạng thái đang gõ / Đang tìm kiếm */}
            {loading && (
              <div className="flex items-start gap-2">
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 rounded-bl-xs shadow-xs flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce"></span>
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    AI đang tra cứu dữ liệu phòng trọ...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Gợi ý câu hỏi nhanh (Suggestions chips) */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
            {QUICK_SUGGESTIONS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => handleSend(item)}
                className="whitespace-nowrap rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-transparent px-3 py-1 text-xs text-slate-600 transition cursor-pointer disabled:opacity-50"
              >
                {item}
              </button>
            ))}
          </div>

          {/* Ô nhập tin nhắn */}
          <div className="p-3 bg-white border-t border-slate-200 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                placeholder="Hỏi AI về phòng trọ, giá cả, khu vực..."
                className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-[#113A2E] transition disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || loading}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#113A2E] text-white hover:bg-[#1a4a3c] transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0 shadow-sm"
                aria-label="Gửi tin nhắn"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <p className="text-[10px] text-center text-slate-400 mt-1.5">
              AI tư vấn dựa trên danh sách phòng trọ có thực tế trong hệ thống SVstay
            </p>
          </div>

        </div>
      )}
    </>
  );
}
