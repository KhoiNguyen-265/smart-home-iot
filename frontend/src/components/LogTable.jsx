/* eslint-disable no-unused-vars */
import { Clock, ListTodo } from "lucide-react";

function LogTable({ logs, theme }) {
    const isDark = theme === "dark";

    const formatTime = (timeStr) => {
        try {
            const date = new Date(timeStr);
            return (
                date.toLocaleTimeString("vi-VN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                }) +
                " " +
                date.toLocaleDateString("vi-VN")
            );
        } catch (e) {
            return timeStr;
        }
    };

    return (
        <div
            className={`glass p-6 rounded-2xl h-full flex flex-col shadow-lg border transition-all duration-300 ${
                isDark
                    ? "border-cyber-border/80 bg-black/40 shadow-black/30"
                    : "border-white/80 bg-white/70 shadow-slate-200/40"
            }`}
        >
            <div className="flex items-center gap-2 mb-6">
                <div
                    className={`p-2.5 rounded-xl border transition-all duration-300 ${
                        isDark
                            ? "bg-cyber-neonCyan border-cyber-cyan/20"
                            : "bg-linear-to-br from-cyan-50 to-blue-50 border-cyan-100 text-cyan-600 shadow-sm shadow-cyan-100"
                    }`}
                >
                    <ListTodo className="w-5 h-5 text-cyber-cyan" />
                </div>
                <div>
                    <h2
                        className={`font-extrabold text-lg transition-colors ${
                            isDark ? "text-white" : "text-slate-800"
                        }`}
                    >
                        Nhật ký hoạt động
                    </h2>
                    <p
                        className={`text-xs font-semibold transition-colors ${
                            isDark ? "text-cyber-textMuted" : "text-slate-500"
                        }`}
                    >
                        Lịch sử sự kiện hệ thống gần đây
                    </p>
                </div>
            </div>

            <div
                className={`flex-1 overflow-y-auto max-h-[460px] pr-2 rounded-xl border transition-colors ${
                    isDark
                        ? "border-cyber-border/80 bg-black/25"
                        : "border-slate-250 bg-slate-50/50"
                }`}
            >
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr
                            className={`border-b text-xs font-bold uppercase tracking-wider sticky top-0 z-10 transition-colors ${
                                isDark
                                    ? "border-cyber-border text-cyber-textMuted bg-[#0f0f1b]"
                                    : "border-slate-200 text-slate-500 bg-slate-100/90 backdrop-blur-sm"
                            }`}
                        >
                            <th className="py-3.5 px-4 font-extrabold">
                                Thời gian
                            </th>
                            <th className="py-3.5 px-4 font-extrabold">
                                Hành động
                            </th>
                            <th className="py-3.5 px-4 font-extrabold">
                                Tác nhân
                            </th>
                        </tr>
                    </thead>
                    <tbody
                        className={`divide-y text-sm transition-colors ${
                            isDark
                                ? "divide-cyber-border/40"
                                : "divide-slate-200/60"
                        }`}
                    >
                        {logs.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="3"
                                    className={`py-12 text-center font-medium transition-colors ${
                                        isDark
                                            ? "text-cyber-textMuted"
                                            : "text-slate-400"
                                    }`}
                                >
                                    Chưa có lịch sử hoạt động nào được ghi lại.
                                </td>
                            </tr>
                        ) : (
                            logs.map((log) => {
                                const isWarning =
                                    log.action.includes("CẢNH BÁO");
                                return (
                                    <tr
                                        key={log.id}
                                        className={`transition-colors ${
                                            isDark
                                                ? "hover:bg-white/5"
                                                : "hover:bg-slate-100/50"
                                        } ${
                                            isWarning
                                                ? isDark
                                                    ? "text-cyber-red font-semibold bg-cyber-red/5"
                                                    : "text-cyber-red font-semibold bg-rose-50/80"
                                                : isDark
                                                  ? "text-gray-300"
                                                  : "text-slate-700"
                                        }`}
                                    >
                                        <td
                                            className={`py-3.5 px-4 font-mono flex items-center gap-1.5 transition-colors ${
                                                isDark
                                                    ? "text-gray-400"
                                                    : "text-slate-500"
                                            }`}
                                        >
                                            <Clock
                                                className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                                                    isDark
                                                        ? "text-cyber-textMuted"
                                                        : "text-slate-400"
                                                }`}
                                            />
                                            {formatTime(log.created_at)}
                                        </td>
                                        <td className="py-3.5 px-4 font-semibold">
                                            {log.action}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <span
                                                className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${
                                                    log.triggered_by ===
                                                    "Cảm biến PIR"
                                                        ? isDark
                                                            ? "bg-cyber-neonCyan/30 text-cyber-cyan"
                                                            : "bg-cyan-50 border border-cyan-200 text-cyan-600"
                                                        : isDark
                                                          ? "bg-white/10 text-white"
                                                          : "bg-slate-200/80 text-slate-700"
                                                }`}
                                            >
                                                {log.triggered_by}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default LogTable;
