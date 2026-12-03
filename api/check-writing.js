const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 8;
const requests = new Map();

function send(res, status, payload) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function allowedOrigin(origin) {
  const configured = (process.env.ALLOWED_ORIGINS || "")
    .split(",").map(x => x.trim()).filter(Boolean);
  return Boolean(origin && configured.includes(origin));
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || "";
  if (origin && !allowedOrigin(origin)) {
    return send(res, 403, { error: "Nguồn truy cập chưa được cho phép. Hãy kiểm tra ALLOWED_ORIGINS trên Vercel." });
  }
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return send(res, 405, { error: "Chỉ hỗ trợ POST." });
  if (!process.env.GEMINI_API_KEY) {
    return send(res, 503, { error: "Backend chưa được cấu hình GEMINI_API_KEY trong Vercel." });
  }

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    return send(res, 429, { error: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng đợi khoảng 10 phút rồi thử lại." });
  }
  recent.push(now);
  requests.set(ip, recent);

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const essay = typeof body?.text === "string" ? body.text.trim() : "";
  const level = typeof body?.level === "string" ? body.level.slice(0, 40) : "A1";
  if (essay.length < 10) return send(res, 400, { error: "Bài viết quá ngắn. Hãy nhập ít nhất 10 ký tự." });
  if (essay.length > 4000) return send(res, 413, { error: "Bài viết vượt quá giới hạn 4.000 ký tự." });

  const prompt = `Bạn là giáo viên tiếng Anh giàu kinh nghiệm, chuyên dạy người Việt. Hãy đánh giá bài viết tiếng Anh của học viên ở trình độ mục tiêu ${level}. Ưu tiên giữ đúng trình độ, không biến bài A1 thành văn phong học thuật. Hãy sửa chính xác nhưng không tự bịa ý mới. Giải thích bằng tiếng Việt, ví dụ ngắn gọn, dễ hiểu. Phân biệt lỗi ngữ pháp thực sự với lựa chọn diễn đạt chỉ là gợi ý. Nếu câu đã đúng và tự nhiên, không tạo lỗi giả.

Bài viết của học viên:
""" ${essay} """

Chỉ trả về JSON hợp lệ theo cấu trúc:
{
 "overall_score": 0,
 "level_estimate": "Ước lượng trình độ của riêng bài viết, không phải chứng chỉ CEFR",
 "summary_vi": "Nhận xét tổng quan bằng tiếng Việt",
 "corrected_text": "Toàn bộ bài viết đã chỉnh sửa, giữ nguyên ý",
 "grammar_errors": [{"original":"cụm/câu gốc","correction":"cách sửa","explanation_vi":"giải thích bằng tiếng Việt"}],
 "vocabulary_suggestions": [{"original":"từ/cụm từ gốc","suggestion":"từ/cụm từ gợi ý","reason_vi":"lý do và sắc thái"}],
 "naturalness_notes": [{"note_vi":"nhận xét về độ tự nhiên"}],
 "good_points": [{"point_vi":"điểm học viên đã làm tốt"}],
 "next_steps": [{"task_vi":"bài tập nhỏ cụ thể để cải thiện"}]
}
overall_score là điểm tham khảo 0-100 dựa trên độ chính xác, từ vựng, mạch lạc và khả năng truyền đạt ở trình độ mục tiêu. Các mảng không có nội dung thì trả về mảng rỗng. Không thêm markdown hoặc văn bản ngoài JSON.`;

  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json", maxOutputTokens: 1800 }
        }),
        signal: controller.signal
      }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return send(res, status, {
        error: response.status === 429
          ? "Gemini đang giới hạn lượt miễn phí. Hãy chờ rồi thử lại."
          : "Gemini chưa xử lý được yêu cầu. Hãy kiểm tra model/API key hoặc thử lại sau."
      });
    }
    const raw = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!raw) return send(res, 502, { error: "Gemini không trả về nội dung. Hãy thử lại." });
    const result = JSON.parse(raw.replace(/^\`\`\`json\s*/i, "").replace(/\s*\`\`\`$/, ""));
    if (typeof result.corrected_text !== "string") throw new Error("Invalid AI response schema");
    return send(res, 200, { result });
  } catch (error) {
    if (error.name === "AbortError") return send(res, 504, { error: "AI phản hồi quá lâu. Hãy thử lại." });
    return send(res, 502, { error: "Không thể kết nối dịch vụ AI hoặc phân tích phản hồi." });
  } finally {
    clearTimeout(timeout);
  }
};
