import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import AppRoutes from "./routes/AppRoutes";

const BACKEND_URL = "http://localhost:5000";

function App() {
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user")) || null,
    );
    const [socket, setSocket] = useState(null);

    // Trạng thái Theme (mặc định là dark)
    const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

    // Quản lý class 'dark' trên root element
    useEffect(() => {
        if (theme === "dark") {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    };

    // Quản lý Socket.io lifecycle
    useEffect(() => {
        if (!token) {
            Promise.resolve().then(() => {
                setSocket(null);
            });
            return;
        }

        const newSocket = io(BACKEND_URL, {
            transports: ["websocket"],
            auth: { token },
        });

        Promise.resolve().then(() => {
            setSocket(newSocket);
        });

        newSocket.on("connect", () => {
            console.log("[App] Socket.io kết nối thành công:", newSocket.id);
        });

        newSocket.on("connect_error", (err) => {
            console.error("[App] Lỗi kết nối Socket.io:", err.message);
        });

        return () => {
            newSocket.disconnect();
            console.log("[App] Đã ngắt kết nối Socket.io");
            Promise.resolve().then(() => {
                setSocket(null);
            });
        };
    }, [token]);

    const handleLoginSuccess = (newToken, newUser) => {
        localStorage.setItem("token", newToken);
        localStorage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
    };

    return (
        <AppRoutes
            token={token}
            user={user}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            backendUrl={BACKEND_URL}
            socket={socket}
            theme={theme}
            onThemeToggle={toggleTheme}
        />
    );
}

export default App;
