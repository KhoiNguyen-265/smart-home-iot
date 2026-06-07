/* eslint-disable no-unused-vars */
import { useCallback, useEffect, useRef, useState } from "react";
import AlertModal from "../../components/AlertModal";
import Header from "../../components/Header";
import LightCard from "../../components/LightCard";
import LogTable from "../../components/LogTable";
import ModeCard from "../../components/ModeCard";

function Home({
    token,
    user,
    onLogout,
    backendUrl,
    socket,
    theme,
    onThemeToggle,
}) {
    const [device, setDevice] = useState({
        status: 0,
        mode: "MANUAL",
        is_online: false,
    });
    const [logs, setLogs] = useState([]);
    const [alert, setAlert] = useState({
        active: false,
        message: "",
        timestamp: "",
    });
    const [muted, setMuted] = useState(false);
    const [loading, setLoading] = useState(true);

    const audioCtxRef = useRef(null);
    const alarmIntervalRef = useRef(null);

    // Bộ tạo còi báo động sử dụng Web Audio API
    const startAlarmSound = useCallback(() => {
        if (alarmIntervalRef.current) return;
        try {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;
            audioCtxRef.current = new AudioContextClass();

            alarmIntervalRef.current = setInterval(() => {
                try {
                    const ctx = audioCtxRef.current;
                    if (!ctx || ctx.state === "closed") return;

                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();

                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(800, ctx.currentTime);
                    osc.frequency.linearRampToValueAtTime(
                        1200,
                        ctx.currentTime + 0.25,
                    );

                    gain.gain.setValueAtTime(0.08, ctx.currentTime);
                    gain.gain.linearRampToValueAtTime(
                        0,
                        ctx.currentTime + 0.28,
                    );

                    osc.connect(gain);
                    gain.connect(ctx.destination);

                    osc.start();
                    setTimeout(() => {
                        try {
                            osc.stop();
                            osc.disconnect();
                        } catch (e) {
                            // Bỏ qua lỗi nếu oscillator đã dừng hoặc giải phóng trước đó
                        }
                    }, 300);
                } catch (e) {
                    // Bỏ qua lỗi tạo âm báo trong vòng lặp interval
                }
            }, 400);
        } catch (err) {
            console.error("Không khởi động được Web Audio API:", err);
        }
    }, []);

    const stopAlarmSound = useCallback(() => {
        if (alarmIntervalRef.current) {
            clearInterval(alarmIntervalRef.current);
            alarmIntervalRef.current = null;
        }
        if (audioCtxRef.current) {
            try {
                audioCtxRef.current.close();
            } catch (e) {
                // Bỏ qua lỗi nếu audio context đã được đóng trước đó
            }
            audioCtxRef.current = null;
        }
    }, []);

    // Gọi API lấy trạng thái hệ thống
    const fetchSystemState = useCallback(async () => {
        try {
            const headers = { Authorization: `Bearer ${token}` };
            const [deviceRes, logsRes] = await Promise.all([
                fetch(`${backendUrl}/api/device/status`, { headers }),
                fetch(`${backendUrl}/api/logs`, { headers }),
            ]);

            if (deviceRes.status === 401 || deviceRes.status === 403) {
                onLogout();
                return;
            }

            const deviceData = await deviceRes.json();
            const logsData = await logsRes.json();

            if (deviceRes.ok) setDevice(deviceData);
            if (logsRes.ok) setLogs(logsData);
        } catch (err) {
            console.error("Lỗi kết nối đến máy chủ:", err);
        } finally {
            setLoading(false);
        }
    }, [token, backendUrl, onLogout]);

    const fetchLogsOnly = useCallback(async () => {
        try {
            const response = await fetch(`${backendUrl}/api/logs`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setLogs(data);
            }
        } catch (err) {
            console.error("Lỗi tải nhật ký:", err);
        }
    }, [token, backendUrl]);

    // Lắng nghe socket.io realtime
    useEffect(() => {
        // Chạy fetchSystemState bất đồng bộ qua microtask để tránh lỗi setState đồng bộ trong effect
        Promise.resolve().then(() => {
            fetchSystemState();
        });

        if (!socket) return;

        socket.on("device_status_update", (data) => {
            setDevice((prev) => ({
                ...prev,
                status: data.status,
                mode: data.mode,
                is_online:
                    data.is_online !== undefined
                        ? data.is_online
                        : prev.is_online,
            }));
            fetchLogsOnly();
        });

        socket.on("alert_trigger", (data) => {
            setAlert({
                active: true,
                message: data.message,
                timestamp: data.timestamp,
            });
            fetchLogsOnly();
        });

        socket.on("clear_alert_success", () => {
            setAlert({ active: false, message: "", timestamp: "" });
            stopAlarmSound();
            fetchLogsOnly();
        });

        return () => {
            socket.off("device_status_update");
            socket.off("alert_trigger");
            socket.off("clear_alert_success");
            stopAlarmSound();
        };
    }, [socket, fetchSystemState, fetchLogsOnly, stopAlarmSound]);

    // Đồng bộ phát còi báo động theo trạng thái alert
    useEffect(() => {
        if (alert.active && !muted) {
            startAlarmSound();
        } else {
            stopAlarmSound();
        }
        return () => stopAlarmSound();
    }, [alert.active, muted, startAlarmSound, stopAlarmSound]);

    // Điều khiển bật/tắt đèn
    const handleToggleLight = useCallback(async () => {
        const nextStatus = device.status === 1 ? 0 : 1;
        try {
            const response = await fetch(`${backendUrl}/api/device/toggle`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: nextStatus }),
            });
            if (!response.ok) {
                const data = await response.json();
                window.alert(data.message || "Lỗi điều khiển đèn.");
            }
        } catch (err) {
            console.error(err);
        }
    }, [device.status, token, backendUrl]);

    // Thay đổi chế độ hoạt động
    const handleModeChange = useCallback(
        async (newMode) => {
            try {
                const response = await fetch(`${backendUrl}/api/device/mode`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ mode: newMode }),
                });
                if (!response.ok) {
                    const data = await response.json();
                    window.alert(data.message || "Lỗi đổi chế độ.");
                }
            } catch (err) {
                console.error(err);
            }
        },
        [token, backendUrl],
    );

    // Phát tín hiệu dừng còi báo động qua socket
    const handleClearAlert = useCallback(() => {
        if (socket) {
            socket.emit("clear_alert", { user_id: user.id });
        }
    }, [socket, user]);

    if (loading) {
        return (
            <div
                className={`min-h-screen flex flex-col items-center justify-center transition-colors duration-300 ${
                    theme === "dark"
                        ? "bg-cyber-bg text-cyber-cyan"
                        : "bg-linear-to-tr from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0] text-slate-800"
                }`}
            >
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyber-cyan mb-4"></div>
                <p className="tracking-widest text-sm uppercase font-bold">
                    Đang tải trạng thái hệ thống...
                </p>
            </div>
        );
    }

    return (
        <div
            className={`min-h-screen pb-12 select-none relative overflow-x-hidden transition-colors duration-300 ${
                theme === "dark"
                    ? "bg-cyber-bg text-white"
                    : "bg-linear-to-tr from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0] text-slate-800"
            }`}
        >
            {/* Hiệu ứng ánh sáng nền neon */}
            <div
                className={`absolute top-1/4 left-1/4 rounded-full blur-3xl pointer-events-none transition-all duration-500 ${
                    theme === "dark"
                        ? "w-80 h-80 bg-cyber-cyan opacity-10"
                        : "w-[450px] h-[450px] bg-cyan-200/30 opacity-40"
                }`}
            ></div>
            <div
                className={`absolute bottom-1/4 right-1/4 rounded-full blur-3xl pointer-events-none transition-all duration-500 ${
                    theme === "dark"
                        ? "w-80 h-80 bg-cyber-red opacity-10"
                        : "w-[450px] h-[450px] bg-indigo-200/30 opacity-40"
                }`}
            ></div>

            {/* Overlay nhấp nháy đỏ báo động khẩn cấp */}
            {alert.active && (
                <div className="fixed inset-0 z-40 pointer-events-none animate-red-flash"></div>
            )}

            {/* Header */}
            <Header
                user={user}
                isOnline={device.is_online}
                onLogout={onLogout}
                theme={theme}
                onThemeToggle={onThemeToggle}
            />

            {/* Nội dung chính Dashboard */}
            <main className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
                {/* Cột trái: Điều khiển (5 cols) */}
                <section className="lg:col-span-5 space-y-8">
                    <LightCard
                        status={device.status}
                        mode={device.mode}
                        onToggle={handleToggleLight}
                        theme={theme}
                    />
                    <ModeCard
                        mode={device.mode}
                        onModeChange={handleModeChange}
                        theme={theme}
                    />
                </section>

                {/* Cột phải: Logs (7 cols) */}
                <section className="lg:col-span-7">
                    <LogTable logs={logs} theme={theme} />
                </section>
            </main>

            {/* Modal cảnh báo khẩn cấp */}
            <AlertModal
                active={alert.active}
                message={alert.message}
                timestamp={alert.timestamp}
                muted={muted}
                onMuteToggle={() => setMuted(!muted)}
                onClearAlert={handleClearAlert}
            />
        </div>
    );
}

export default Home;
