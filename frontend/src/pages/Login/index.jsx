import { AlertCircle, Lock, Moon, Shield, Sun, User } from "lucide-react";
import { useState } from "react";

function Login({ onLoginSuccess, backendUrl, theme, onThemeToggle }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(`${backendUrl}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Đăng nhập thất bại.");
            }

            onLoginSuccess(data.token, data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const isDark = theme === "dark";

    return (
        <div
            className={`min-h-screen flex items-center justify-center px-4 select-none relative overflow-hidden transition-colors duration-300 ${
                isDark ? "bg-cyber-bg text-white" : "bg-slate-50 text-slate-800"
            }`}
        >
            {/* Floating Theme Toggle in Top Right */}
            <div className="absolute top-6 right-6 z-20">
                <button
                    onClick={onThemeToggle}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-colors ${
                        isDark
                            ? "border-cyber-border bg-[#0f0f1b]/50 text-cyber-cyan hover:bg-white/5"
                            : "border-slate-200 bg-white/60 text-slate-600 hover:bg-slate-100"
                    }`}
                    title={
                        isDark
                            ? "Chuyển sang Chế độ sáng"
                            : "Chuyển sang Chế độ tối"
                    }
                >
                    {isDark ? (
                        <Sun className="w-5 h-5" />
                    ) : (
                        <Moon className="w-5 h-5" />
                    )}
                </button>
            </div>

            {/* Hiệu ứng nền neon */}
            <div
                className={`absolute top-1/4 left-1/4 w-80 h-80 bg-cyber-cyan rounded-full blur-3xl pointer-events-none transition-opacity duration-300 ${
                    isDark ? "opacity-10" : "opacity-5"
                }`}
            ></div>
            <div
                className={`absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyber-red rounded-full blur-3xl pointer-events-none transition-opacity duration-300 ${
                    isDark ? "opacity-10" : "opacity-5"
                }`}
            ></div>

            <div className="w-full max-w-md glass p-8 rounded-2xl shadow-xl relative z-10">
                <div className="flex flex-col items-center mb-8">
                    <div
                        className={`p-4 rounded-full border transition-all duration-300 ${
                            isDark
                                ? "bg-cyber-neonCyan border-cyber-cyan/30 shadow-neonCyan"
                                : "bg-cyber-cyan/10 border-cyber-cyan/20 shadow-sm"
                        }`}
                    >
                        <Shield className="w-10 h-10 text-cyber-cyan" />
                    </div>
                    <h1
                        className={`text-3xl font-extrabold tracking-wider text-center ${
                            isDark
                                ? "text-transparent bg-clip-text bg-linear-to-r from-white to-cyber-cyan"
                                : "text-slate-900"
                        }`}
                    >
                        SMARTHOME SECURITY
                    </h1>
                    <p
                        className={`text-sm mt-1 transition-colors ${
                            isDark ? "text-cyber-textMuted" : "text-slate-500"
                        }`}
                    >
                        Hệ thống giám sát an ninh & điều khiển
                    </p>
                </div>

                {error && (
                    <div
                        className={`flex items-center gap-2 mb-6 p-3 border text-sm rounded-lg transition-colors ${
                            isDark
                                ? "bg-cyber-neonRed border-cyber-red text-red-200"
                                : "bg-red-50 border-red-200 text-red-600"
                        }`}
                    >
                        <AlertCircle
                            className={`w-5 h-5 shrink-0 ${isDark ? "text-cyber-red" : "text-red-500"}`}
                        />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label
                            className={`block text-xs font-semibold uppercase tracking-wider mb-2 transition-colors ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-slate-500"
                            }`}
                        >
                            Tên đăng nhập
                        </label>
                        <div className="relative">
                            <span
                                className={`absolute inset-y-0 left-0 pl-3 flex items-center transition-colors ${
                                    isDark
                                        ? "text-cyber-textMuted"
                                        : "text-slate-400"
                                }`}
                            >
                                <User className="w-5 h-5" />
                            </span>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Nhập tên đăng nhập (Ví dụ: admin)"
                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:border-cyber-cyan transition-all ${
                                    isDark
                                        ? "bg-black/40 border-cyber-border text-white placeholder-gray-500"
                                        : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                                }`}
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            className={`block text-xs font-semibold uppercase tracking-wider mb-2 transition-colors ${
                                isDark
                                    ? "text-cyber-textMuted"
                                    : "text-slate-500"
                            }`}
                        >
                            Mật khẩu
                        </label>
                        <div className="relative">
                            <span
                                className={`absolute inset-y-0 left-0 pl-3 flex items-center transition-colors ${
                                    isDark
                                        ? "text-cyber-textMuted"
                                        : "text-slate-400"
                                }`}
                            >
                                <Lock className="w-5 h-5" />
                            </span>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Nhập mật khẩu (Ví dụ: password123)"
                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:border-cyber-cyan transition-all ${
                                    isDark
                                        ? "bg-black/40 border-cyber-border text-white placeholder-gray-500"
                                        : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                                }`}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-cyber-cyan hover:bg-cyan-400 font-semibold tracking-wider rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center justify-center text-black/80"
                    >
                        {loading ? "ĐANG XÁC THỰC..." : "ĐĂNG NHẬP HỆ THỐNG"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;
