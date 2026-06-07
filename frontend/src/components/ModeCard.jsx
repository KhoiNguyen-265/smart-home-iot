import React from 'react';

function ModeCard({ mode, onModeChange, theme }) {
  const isDark = theme === 'dark';

  return (
    <div className={`glass p-6 rounded-2xl shadow-lg border transition-all duration-300 ${
      isDark 
        ? 'border-cyber-border/80 bg-black/40 shadow-black/30' 
        : 'border-white/80 bg-white/70 shadow-slate-200/40'
    }`}>
      <h2 className={`font-extrabold text-lg transition-colors ${
        isDark ? 'text-white' : 'text-slate-800'
      }`}>
        Chế độ hệ thống
      </h2>
      <p className={`text-xs font-semibold mb-6 transition-colors ${
        isDark ? 'text-cyber-textMuted' : 'text-slate-500'
      }`}>
        Lựa chọn chế độ vận hành nhà thông minh
      </p>

      <div className="grid grid-cols-3 gap-3">
        {[
          { 
            name: 'MANUAL', 
            desc: 'Thủ công', 
            activeColor: isDark 
              ? 'border-cyber-cyan bg-cyber-neonCyan/40 text-cyber-cyan shadow-neonCyan/20' 
              : 'border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50 text-cyan-600 shadow-sm shadow-cyan-100' 
          },
          { 
            name: 'AUTO', 
            desc: 'Tự động', 
            activeColor: isDark 
              ? 'border-cyber-green bg-cyber-green/10 text-cyber-green shadow-[0_0_15px_rgba(0,255,102,0.15)]' 
              : 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 shadow-sm shadow-emerald-100' 
          },
          { 
            name: 'SECURITY', 
            desc: 'Bảo vệ', 
            activeColor: isDark 
              ? 'border-cyber-red bg-cyber-neonRed/20 text-cyber-red shadow-neonRed/20 animate-neon-pulse' 
              : 'border-rose-300 bg-gradient-to-br from-rose-50 to-red-50 text-rose-600 shadow-sm shadow-rose-100 animate-pulse' 
          }
        ].map((m) => {
          const isActive = mode === m.name;
          return (
            <button
              key={m.name}
              onClick={() => onModeChange(m.name)}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-300 cursor-pointer ${
                isActive 
                  ? m.activeColor + ' border-opacity-100 font-extrabold scale-[1.02]' 
                  : (isDark 
                      ? 'border-cyber-border/60 text-cyber-textMuted hover:text-white hover:border-gray-500 bg-black/10' 
                      : 'border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 bg-slate-50/50')
              }`}
            >
              <span className="text-sm uppercase tracking-wider font-extrabold">{m.name}</span>
              <span className="text-xs opacity-75 mt-1 font-semibold">{m.desc}</span>
            </button>
          );
        })}
      </div>

      <div className={`mt-6 p-4 rounded-xl border text-sm leading-relaxed transition-colors ${
        isDark 
          ? 'bg-black/20 border-cyber-border/60 text-cyber-textMuted' 
          : 'bg-slate-50 border-slate-150 text-slate-500'
      }`}>
        {mode === 'MANUAL' && (
          <span><strong>Chế độ Thủ công</strong>: Bạn có toàn quyền bật/tắt thiết bị qua Web. Dữ liệu từ cảm biến PIR chỉ được ghi nhận mà không can thiệp vào thiết bị.</span>
        )}
        {mode === 'AUTO' && (
          <span><strong>Chế độ Tự động</strong>: Đèn sẽ tự động bật khi phát hiện có chuyển động trong vùng quét của cảm biến PIR và tắt khi không có người.</span>
        )}
        {mode === 'SECURITY' && (
          <span><strong>Chế độ Bảo vệ</strong>: Hệ thống giám sát đột nhập. Nếu phát hiện chuyển động, còi báo động sẽ hú vang và hiển thị cảnh báo khẩn cấp trên màn hình Web.</span>
        )}
      </div>
    </div>
  );
}

export default ModeCard;
