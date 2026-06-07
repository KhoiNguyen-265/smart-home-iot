import React from 'react';
import { ShieldAlert, Volume2, VolumeX } from 'lucide-react';

function AlertModal({ active, message, timestamp, muted, onMuteToggle, onClearAlert }) {
  if (!active) return null;

  const formatTime = (timeStr) => {
    try {
      const date = new Date(timeStr);
      return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + date.toLocaleDateString('vi-VN');
    } catch(e) {
      return timeStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-md">
      <div className="w-full max-w-lg bg-black border-2 border-cyber-red rounded-3xl p-8 text-center shadow-neonRed relative overflow-hidden animate-pulse">
        
        {/* Nút bật/tắt âm thanh */}
        <button 
          onClick={onMuteToggle}
          className="absolute top-4 right-4 p-2 text-cyber-textMuted hover:text-white rounded-full bg-white/5 border border-cyber-border cursor-pointer transition-colors"
          title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-cyber-red" />}
        </button>

        <div className="mx-auto w-20 h-20 bg-cyber-red/10 border border-cyber-red shadow-neonRed rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-12 h-12 text-cyber-red animate-bounce" />
        </div>

        <h1 className="text-3xl font-black tracking-wider text-cyber-red mb-3">
          CẢNH BÁO ĐỘT NHẬP
        </h1>
        <p className="text-white text-base font-semibold mb-6">
          {message}
        </p>
        
        <div className="bg-cyber-red/5 border border-cyber-red/35 rounded-xl p-4 mb-8 text-sm text-cyber-textMuted flex flex-col gap-1 items-center font-mono">
          <span className="text-gray-300">THỜI GIAN PHÁT HIỆN:</span>
          <span className="text-white font-bold">{formatTime(timestamp)}</span>
        </div>

        <button
          onClick={onClearAlert}
          className="w-full py-4 bg-cyber-red hover:bg-red-600 text-white font-black tracking-widest text-sm rounded-xl transition-all shadow-neonRed hover:shadow-[0_0_25px_rgba(255,0,85,0.8)] cursor-pointer"
        >
          XÁC NHẬN & TẮT CẢNH BÁO
        </button>
      </div>
    </div>
  );
}

export default AlertModal;
