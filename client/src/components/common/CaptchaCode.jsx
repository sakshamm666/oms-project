import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineArrowPath } from 'react-icons/hi2';

const CaptchaCode = ({ onGenerate }) => {
  const canvasRef = useRef(null);
  const [code, setCode] = useState('');

  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid ambiguous chars (O, 0, I, 1)
    let generated = '';
    for (let i = 0; i < 6; i++) {
        generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(generated);
    onGenerate(generated);
  };

  const drawCaptcha = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = 150;
    const height = 45;

    // Background
    ctx.fillStyle = '#1e1e2d';
    ctx.fillRect(0, 0, width, height);

    // Random Lines (Noise)
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(0, 212, 255, ${Math.random() * 0.5})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    // Text Style
    ctx.font = 'bold 24px "Inter", sans-serif';
    ctx.textBaseline = 'middle';
    
    // Draw each character with slight rotation/randomness
    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      ctx.save();
      const x = 20 + i * 20;
      const y = height / 2;
      ctx.translate(x, y);
      ctx.rotate((Math.random() - 0.5) * 0.4);
      ctx.fillStyle = i % 2 === 0 ? '#00d4ff' : '#a78bfa';
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    // Random dots (Noise)
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(167, 139, 250, ${Math.random() * 0.3})`;
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  useEffect(() => {
    generateCode();
  }, []);

  useEffect(() => {
    if (code) {
      drawCaptcha();
    }
  }, [code]);

  return (
    <div className="captcha-container">
      <div className="captcha-visual">
        <canvas 
          ref={canvasRef} 
          width="150" 
          height="45" 
          title="CAPTCHA Code"
          className="captcha-canvas"
        />
        <button 
          type="button" 
          onClick={generateCode} 
          className="captcha-refresh"
          title="Refresh CAPTCHA"
        >
          <HiOutlineArrowPath />
        </button>
      </div>
    </div>
  );
};

export default CaptchaCode;
