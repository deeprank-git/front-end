"use client";

const avatarColor = (name) => {
  const colors = [
    "bg-blue-500", "bg-purple-500", "bg-cyan-500",
    "bg-green-500", "bg-rose-500", "bg-orange-500", "bg-indigo-500",
  ];
  return colors[(name || "?").charCodeAt(0) % colors.length];
};

const initials = (name) =>
  (name || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function ChatMessage({ message, isOwn }) {
  const { senderName, text, timestamp, attachment } = message;

  return (
    <div className={`flex gap-2.5 items-end animate-fade-in-up ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold text-white shadow-sm ${avatarColor(senderName)}`}
        title={senderName}
      >
        {initials(senderName)}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col max-w-[72%] ${isOwn ? "items-end" : "items-start"}`}>
        <div className="flex items-baseline gap-2 mb-1">
          {!isOwn && (
            <span className="text-[11px] font-bold text-slate-600">{senderName}</span>
          )}
          <span className="text-[10px] text-slate-400 font-medium">{timestamp}</span>
        </div>

        {/* Text bubble */}
        {text && (
          <div
            className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
              isOwn
                ? "bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white rounded-br-sm"
                : "bg-white text-slate-700 border border-slate-100 shadow-sm rounded-bl-sm"
            }`}
          >
            {text}
          </div>
        )}

        {/* Attachment preview */}
        {attachment && (
          <div
            className={`mt-1.5 flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium ${
              isOwn
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-slate-50 border-slate-200 text-slate-600"
            }`}
          >
            {/* Icon based on type */}
            {attachment.type === "image" ? (
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            )}
            <span className="truncate max-w-[160px]">{attachment.name}</span>
            {attachment.size && (
              <span className="text-[10px] opacity-60 flex-shrink-0">{attachment.size}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
