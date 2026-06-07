import { LogOut, Moon, Shield, Sun, Wifi, WifiOff } from "lucide-react";

function Header({ user, isOnline, onLogout, theme, onThemeToggle }) {
    const isDark = theme === "dark";

    return (
        <header
            className={`glass max-w-7xl mx-auto mt-6 mb-8 px-6 py-4 rounded-2xl flex items-center justify-between transition-all duration-300 border shadow-lg ${
                isDark
                    ? "border-cyber-border/80 bg-black/40 shadow-black/30"
                    : "border-white/80 bg-white/70 shadow-slate-200/50"
            }`}
        >
            {/* Brand Logo & Title */}
            <div className="flex items-center gap-3">
                <div
                    className={`p-2.5 rounded-xl border transition-all duration-300 ${
                        isDark
                            ? "bg-cyber-neonCyan border-cyber-cyan/30 shadow-neonCyan/20"
                            : "bg-linear-to-br from-cyan-50 to-blue-50 border-cyan-100 shadow-sm shadow-cyan-100"
                    }`}
                >
                    <Shield className="w-6 h-6 text-cyber-cyan" />
                </div>
                <div>
                    <h1
                        className={`text-xl font-extrabold tracking-wider transition-colors duration-300 leading-none ${
                            isDark ? "text-white" : "text-slate-800"
                        }`}
                    >
                        SMARTHOME SECURITY
                    </h1>
                    <span
                        className={`text-xs font-semibold tracking-wide mt-1.5 block transition-colors duration-300 ${
                            isDark ? "text-cyber-textMuted" : "text-slate-500"
                        }`}
                    >
                        HỆ THỐNG AN NINH TÍCH HỢP IOT
                    </span>
                </div>
            </div>

            {/* Control Widgets */}
            <div className="flex items-center gap-6">
                {/* ESP32 Status Badge */}
                <div
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-sm font-semibold tracking-wide transition-all duration-300 ${
                        isOnline
                            ? isDark
                                ? "bg-cyber-green/10 border-cyber-green/30 text-cyber-green shadow-[0_0_10px_rgba(0,255,102,0.1)]"
                                : "bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm shadow-emerald-50"
                            : isDark
                              ? "bg-cyber-red/10 border-cyber-red/30 text-cyber-red shadow-[0_0_10px_rgba(255,0,85,0.1)]"
                              : "bg-rose-50 border-rose-100 text-rose-600 shadow-sm shadow-rose-50"
                    }`}
                >
                    {isOnline ? (
                        <>
                            <Wifi className="w-3.5 h-3.5 animate-pulse" />
                            <span>ESP32: ONLINE</span>
                        </>
                    ) : (
                        <>
                            <WifiOff className="w-3.5 h-3.5" />
                            <span>ESP32: OFFLINE</span>
                        </>
                    )}
                </div>

                {/* User profile & actions */}
                <div
                    className={`flex items-center gap-3 pl-6 border-l transition-colors duration-300 ${
                        isDark ? "border-cyber-border" : "border-slate-200"
                    }`}
                >
                    <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                            isDark
                                ? "bg-cyber-neonCyan border-cyber-cyan/30 text-cyber-cyan shadow-neonCyan/10"
                                : "bg-linear-to-br from-cyan-100 to-blue-100 border-cyan-200 text-cyan-700 shadow-sm"
                        }`}
                    >
                        {user?.username?.substring(0, 2).toUpperCase()}
                    </div>

                    <div className="hidden md:block">
                        <p
                            className={`text-base font-bold leading-tight transition-colors duration-300 ${
                                isDark ? "text-white" : "text-slate-800"
                            }`}
                        >
                            {user?.username}
                        </p>
                        <p
                            className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-slate-400"
                            }`}
                        >
                            {user?.role}
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 ml-2">
                        <button
                            onClick={onThemeToggle}
                            className={`p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                                isDark
                                    ? "border-cyber-border bg-[#0f0f1b]/50 text-cyber-textMuted hover:text-cyber-cyan hover:border-cyber-cyan/30"
                                    : "border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:border-slate-300 shadow-sm"
                            }`}
                            title={
                                isDark
                                    ? "Chuyển sang Chế độ sáng"
                                    : "Chuyển sang Chế độ tối"
                            }
                        >
                            {isDark ? (
                                <Sun className="w-4.5 h-4.5" />
                            ) : (
                                <Moon className="w-4.5 h-4.5" />
                            )}
                        </button>

                        <button
                            onClick={onLogout}
                            className={`p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                                isDark
                                    ? "border-cyber-border bg-[#0f0f1b]/50 text-cyber-textMuted hover:text-cyber-red hover:border-cyber-red/30"
                                    : "border-slate-200 bg-white text-slate-500 hover:text-cyber-red hover:border-rose-300 shadow-sm"
                            }`}
                            title="Đăng xuất"
                        >
                            <LogOut className="w-4.5 h-4.5" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
