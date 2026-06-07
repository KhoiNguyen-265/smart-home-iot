import { Lightbulb, ToggleLeft, ToggleRight } from "lucide-react";

function LightCard({ status, onToggle, theme }) {
    const isDark = theme === "dark";
    const isOn = status === 1;

    return (
        <div
            className={`glass p-6 rounded-2xl relative overflow-hidden transition-all duration-300 shadow-lg border ${
                isDark
                    ? "border-cyber-border/80 bg-black/40 shadow-black/30"
                    : "border-white/80 bg-white/70 shadow-slate-200/40"
            }`}
        >
            {/* Decorative Glowing Mesh in background */}
            <div
                className={`absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl transition-all duration-500 pointer-events-none ${
                    isOn
                        ? isDark
                            ? "bg-cyber-amber/20"
                            : "bg-amber-300/30"
                        : "bg-transparent opacity-0"
                }`}
            ></div>

            <div className="flex items-center justify-between mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div
                        className={`p-2.5 rounded-xl border transition-all duration-300 ${
                            isOn
                                ? isDark
                                    ? "bg-cyber-neonAmber border-cyber-amber/30 text-cyber-amber shadow-neonAmber/20"
                                    : "bg-amber-50 border-amber-200 text-amber-500 shadow-sm shadow-amber-100"
                                : isDark
                                  ? "bg-black/40 border-cyber-border text-cyber-textMuted"
                                  : "bg-slate-50 border-slate-200 text-slate-400"
                        }`}
                    >
                        <Lightbulb
                            className={`w-6 h-6 transition-all duration-300 ${
                                isOn ? "animate-pulse" : ""
                            }`}
                        />
                    </div>
                    <div>
                        <h2
                            className={`font-extrabold text-lg transition-colors ${
                                isDark ? "text-white" : "text-slate-800"
                            }`}
                        >
                            Đèn phòng khách
                        </h2>
                        <p
                            className={`text-xs font-semibold transition-colors ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-slate-500"
                            }`}
                        >
                            Điều khiển thiết bị chiếu sáng
                        </p>
                    </div>
                </div>

                <button
                    onClick={onToggle}
                    className="cursor-pointer focus:outline-none transition-transform active:scale-95"
                >
                    {isOn ? (
                        <ToggleRight className="w-14 h-10 text-cyber-amber drop-shadow-sm" />
                    ) : (
                        <ToggleLeft
                            className={`w-14 h-10 transition-colors ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-slate-300 hover:text-slate-400"
                            }`}
                        />
                    )}
                </button>
            </div>

            <div
                className={`h-28 rounded-xl border flex items-center justify-center overflow-hidden relative transition-all duration-300 ${
                    isOn
                        ? isDark
                            ? "bg-cyber-neonAmber/10 border-cyber-amber/30"
                            : "bg-linear-to-br from-amber-50/80 to-amber-100/30 border-amber-200/70 shadow-inner"
                        : isDark
                          ? "bg-black/30 border-cyber-border/60"
                          : "bg-slate-50/60 border-slate-100 shadow-inner"
                }`}
            >
                {isOn ? (
                    <div className="text-center relative z-10">
                        <span className="text-sm font-extrabold text-cyber-amber uppercase tracking-widest block drop-shadow-sm">
                            ĐANG BẬT
                        </span>
                        <span
                            className={`text-xs mt-1.5 font-semibold block transition-colors ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-amber-700/80"
                            }`}
                        >
                            Đèn đang tỏa sáng...
                        </span>
                    </div>
                ) : (
                    <div className="text-center relative z-10">
                        <span
                            className={`text-sm font-bold uppercase tracking-widest block transition-colors ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-slate-400"
                            }`}
                        >
                            ĐANG TẮT
                        </span>
                        <span
                            className={`text-xs mt-1.5 font-semibold block transition-colors ${
                                isDark ? "text-gray-600" : "text-slate-400"
                            }`}
                        >
                            Chưa có thiết bị nào kích hoạt
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default LightCard;
