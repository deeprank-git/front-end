"use client";

import { useState, useEffect, useRef } from "react";

const getMockMessages = (projectId) => {
  const idStr = String(projectId).toLowerCase();

  if (idStr === "1" || idStr.includes("visionos")) {
    return [
      { sender: "Sarah K.", text: "Hey team, how are the depth-perception engine optimization tests going?", time: "10:15 AM", color: "bg-blue-500", reactions: { "👍": 2 } },
      { sender: "Alex M.", text: "I've started running trials on low-light occlusion accuracy. Tuning sensor fusion calibration now.", time: "10:18 AM", color: "bg-purple-500", reactions: { "🔥": 1 } },
      { sender: "Chen W.", text: "Great. Sarah, could you review my PR for low-light raycasting when you have a moment?", time: "10:20 AM", color: "bg-orange-500", reactions: {} },
      { sender: "Manager", text: "Excellent work, Alex and Chen. Let's make sure we hit our calibration goals before the mid-week review.", time: "10:30 AM", color: "bg-indigo-600", reactions: { "❤️": 3 } },
      { sender: "Priya S.", text: "I'll coordinate the sensor accuracy audit tomorrow morning.", time: "10:35 AM", color: "bg-pink-500", reactions: {} }
    ];
  }
  if (idStr === "2" || idStr === "p2" || idStr.includes("quantum")) {
    return [
      { sender: "Alex M.", text: "The distributed sync layer is now running with lower conflict resolution times across three nodes.", time: "Yesterday", color: "bg-purple-500", reactions: { "👍": 1 } },
      { sender: "Jordan D.", text: "Nice! What about multi-region latency?", time: "Yesterday", color: "bg-emerald-500", reactions: {} },
      { sender: "Manager", text: "Let's perform a load test with 50 nodes to check for latency spikes.", time: "Yesterday", color: "bg-indigo-600", reactions: { "💡": 2 } },
      { sender: "David", text: "Sounds good. Setting up the script for that test today.", time: "9:05 AM", color: "bg-slate-500", reactions: {} }
    ];
  }
  if (idStr === "3" || idStr === "p3" || idStr.includes("neural")) {
    return [
      { sender: "Sarah K.", text: "The signal acquisition latency is hovering around 12ms. Almost down to our 10ms target!", time: "11:00 AM", color: "bg-blue-500", reactions: { "🚀": 3 } },
      { sender: "Chen W.", text: "I updated the BCI SDK interface yesterday. The buffers look much more stable.", time: "11:12 AM", color: "bg-orange-500", reactions: {} },
      { sender: "Manager", text: "Let's focus on firmware latencies next. Let me know if you need more testing rigs.", time: "11:30 AM", color: "bg-indigo-600", reactions: { "👍": 2 } }
    ];
  }
  if (idStr === "4" || idStr.includes("ethereal") || idStr.includes("ui kit")) {
    return [
      { sender: "Jordan D.", text: "Completed the WCAG 2.2 AA audit for core inputs. Working on fluid animations next.", time: "2:15 PM", color: "bg-emerald-500", reactions: { "🎨": 2, "👍": 1 } },
      { sender: "Manager", text: "Excellent. Let's make sure the dark-mode tokens are updated in the design token package.", time: "2:45 PM", color: "bg-indigo-600", reactions: { "❤️": 1 } }
    ];
  }
  if (idStr === "5" || idStr.includes("analytics")) {
    return [
      { sender: "Sarah K.", text: "We successfully delivered the redesigned suite! Metrics API is running perfectly post-launch.", time: "Jun 12", color: "bg-blue-500", reactions: { "🎉": 4, "👏": 3 } },
      { sender: "Alex M.", text: "Yes! Zero critical bugs reported. High five team!", time: "Jun 12", color: "bg-purple-500", reactions: { "🙌": 2 } },
      { sender: "Manager", text: "Outstanding delivery. This is a huge win for the analytics suite. Congrats!", time: "Jun 12", color: "bg-indigo-600", reactions: { "⭐": 2 } }
    ];
  }
  if (idStr === "6" || idStr.includes("onboarding")) {
    return [
      { sender: "Priya S.", text: "Onboarding completion rate is up from 52% to 89%! A/B test has completed.", time: "Yesterday", color: "bg-pink-500", reactions: { "📈": 3 } },
      { sender: "Jordan D.", text: "Wow, that's a massive improvement in cut time-to-value!", time: "Yesterday", color: "bg-emerald-500", reactions: { "🔥": 2 } },
      { sender: "Manager", text: "Sensational work. Let's present these results in the general meeting on Friday.", time: "10:00 AM", color: "bg-indigo-600", reactions: { "👍": 1 } }
    ];
  }

  // Custom projects
  return [
    { sender: "Manager", text: "Welcome to the new project chat! Let's align on the roadmap and tasks.", time: "9:00 AM", color: "bg-indigo-600", reactions: {} }
  ];
};

export default function ProjectChatRoom({ projectId, userRole, userName, members }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [hoveredMsgId, setHoveredMsgId] = useState(null);
  const messagesEndRef = useRef(null);

  // Derive all active participants based on project members and universal manager access
  const participants = [];

  // Manager is always a permanent participant
  participants.push({
    name: "Manager",
    role: "Manager",
    avatarText: "M",
    color: "bg-indigo-600",
    avatar: null
  });

  // Project members
  (members || []).forEach((m) => {
    let name = "";
    let color = "bg-blue-500";
    let avatar = null;

    if (typeof m === "string") {
      name = m;
    } else if (m && typeof m === "object") {
      name = m.name;
      color = m.color || "bg-blue-500";
      avatar = m.avatar || null;
    }

    if (name && name.toLowerCase() !== "manager") {
      participants.push({
        name,
        role: "Employee",
        avatarText: name.charAt(0),
        color,
        avatar
      });
    }
  });

  // Add the current user to participants if not present
  const currentName = userRole === "manager" ? "Manager" : (userName || "Adrian Cole");
  if (!participants.some((p) => p.name.toLowerCase() === currentName.toLowerCase())) {
    participants.push({
      name: currentName,
      role: userRole === "manager" ? "Manager" : "Employee",
      avatarText: currentName.charAt(0),
      color: userRole === "manager" ? "bg-indigo-600" : "bg-emerald-500",
      avatar: null
    });
  }

  // Load chat messages when project shifts
  useEffect(() => {
    const defaultMsgs = getMockMessages(projectId);

    // Filter messages to only display senders who are active participants
    const filteredMsgs = defaultMsgs.filter((msg) =>
      participants.some(
        (p) => p.name.toLowerCase() === msg.sender.toLowerCase() || msg.sender === "Manager"
      )
    );

    setMessages(filteredMsgs);
  }, [projectId]);

  // Keep chat scrolled to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const senderName = userRole === "manager" ? "Manager" : (userName || "Adrian Cole");
    const senderColor = userRole === "manager" ? "bg-indigo-600" : "bg-emerald-500";

    const newMsg = {
      sender: senderName,
      text: inputValue.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      color: senderColor,
      reactions: {}
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputValue("");
  };

  const handleReact = (msgIdx, emoji) => {
    setMessages(prev => prev.map((msg, idx) => {
      if (idx !== msgIdx) return msg;
      const reactions = { ...(msg.reactions || {}) };
      reactions[emoji] = (reactions[emoji] || 0) + 1;
      return { ...msg, reactions };
    }));
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 text-slate-800 overflow-hidden shadow-sm">

      {/* Chat Room Header */}
      <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-wide">Project Discussion</h3>
            <p className="text-[10px] text-slate-500 font-semibold uppercase mt-0.5">
              {participants.length} Active Participants
            </p>
          </div>
        </div>

        {/* Active members avatars preview */}
        <div className="flex -space-x-1.5 overflow-hidden">
          {participants.slice(0, 4).map((p, idx) => (
            p.avatar ? (
              <img
                key={idx}
                src={p.avatar}
                alt={p.name}
                className="inline-block h-6 w-6 rounded-full ring-2 ring-white object-cover"
                title={p.name}
              />
            ) : (
              <div
                key={idx}
                className={`w-6 h-6 rounded-full ring-2 ring-white ${p.color} flex items-center justify-center text-[10px] font-bold text-white shadow-sm`}
                title={p.name}
              >
                {p.avatarText}
              </div>
            )
          ))}
          {participants.length > 4 && (
            <div className="w-6 h-6 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">
              +{participants.length - 4}
            </div>
          )}
        </div>
      </div>

      {/* Messages List Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 bg-slate-50/30 custom-scrollbar">
        {messages.length > 0 ? (
          messages.map((msg, idx) => {
            const isMe = msg.sender.toLowerCase() === currentName.toLowerCase();
            const matchingPart = participants.find(p => p.name.toLowerCase() === msg.sender.toLowerCase());

            // Me bubble: premium blue/indigo gradient with interactive scale/shadow on hover
            // Others bubble: soft white with slate borders and subtle shadows
            const bubbleClasses = isMe
              ? "bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 text-white rounded-tr-none shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
              : "bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300";

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredMsgId(idx)}
                onMouseLeave={() => setHoveredMsgId(null)}
                className={`flex gap-2.5 items-start relative ${isMe ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                {matchingPart?.avatar ? (
                  <img
                    src={matchingPart.avatar}
                    alt={msg.sender}
                    className="w-7 h-7 rounded-full object-cover flex-shrink-0 mt-0.5 border border-slate-200 shadow-sm"
                  />
                ) : (
                  <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-extrabold text-white mt-0.5 shadow-sm ${matchingPart?.color || msg.color || "bg-slate-500"}`}>
                    {msg.sender.charAt(0)}
                  </div>
                )}

                {/* Bubble Container */}
                <div className={`flex flex-col max-w-[75%] ${isMe ? "items-end" : "items-start"}`}>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-[11px] font-bold text-slate-600">{msg.sender}</span>
                    <span className="text-[9px] text-slate-400 font-semibold">{msg.time}</span>
                  </div>

                  <div className={`px-3.5 py-2 text-xs rounded-xl leading-relaxed whitespace-pre-wrap ${bubbleClasses}`}>
                    {msg.text}
                  </div>

                  {/* Render Message Reactions */}
                  {msg.reactions && Object.entries(msg.reactions).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {Object.entries(msg.reactions).map(([emoji, count]) => (
                        <button
                          key={emoji}
                          onClick={() => handleReact(idx, emoji)}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 text-[10px] font-bold text-slate-500 shadow-sm transition-all duration-200"
                        >
                          <span>{emoji}</span>
                          <span>{count}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Floating Reaction Selector (Interactive on hover) */}
                {hoveredMsgId === idx && (
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 z-20 flex items-center gap-1.5 bg-white border border-slate-200 rounded-full shadow-lg px-2.5 py-1 animate-fade-in transition-all duration-200 ${isMe ? "right-full mr-2.5" : "left-full ml-2.5"
                      }`}
                  >
                    {["👍", "❤️", "🔥", "🚀", "💡"].map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => handleReact(idx, emoji)}
                        className="hover:scale-130 active:scale-95 transition-transform text-xs"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

              </div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400">
            <svg className="w-8 h-8 mb-2 opacity-40 text-blue-500 animate-bounce" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.92 1.786c-.082.095-.08.24-.015.322a.236.236 0 00.325.031c.826-.58 1.722-.847 2.502-.56.452.166.892.278 1.348.278z" />
            </svg>
            <p className="text-xs font-bold text-slate-600">No messages in this scope</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Start the conversation below.</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Form */}
      <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={`Message project channel as ${currentName}...`}
          className="flex-1 min-w-0 bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-200"
        />
        <button
          type="submit"
          className="p-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center flex-shrink-0 disabled:opacity-50 disabled:hover:scale-100 hover:scale-105 active:scale-95 shadow-sm shadow-blue-500/10"
          disabled={!inputValue.trim()}
        >
          <svg className="w-4 h-4 transform rotate-90" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
