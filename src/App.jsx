import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, ArrowRight, Play, Pause, Menu, X, 
  Lock, BookOpen, MessageCircle, Wind, Heart, 
  Coins, Brain, Send, Disc, AlignCenter, Loader2,
  Quote, Zap, Activity, Shield, CheckCircle, Copy, Check, ChevronLeft
} from 'lucide-react';

// --- 全局 3D 与高级星空特效 CSS ---
const GlobalStyles = () => (
  <style>{`
    :root {
      --orbit-radius-desktop: 280px;
      --orbit-radius-mobile: 130px;
      --orbit-radius-p2-desktop: 280px;
      --orbit-radius-p2-mobile: 150px;
      --speed: 40s;
      --speed-p2: 45s;
    }

    body {
      background-color: #030308;
      color: #e2e8f0;
      margin: 0;
      overflow-x: hidden;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }

    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }

    /* 背景星空特效 */
    .stars-bg {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background: radial-gradient(circle at 50% 50%, #110c24 0%, #030308 100%);
      z-index: -2;
    }
    .stars-dust {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background-image: 
        radial-gradient(2px 2px at 20px 30px, #ffffff, rgba(0,0,0,0)),
        radial-gradient(2px 2px at 40px 70px, rgba(255,255,255,0.8), rgba(0,0,0,0)),
        radial-gradient(2px 2px at 90px 40px, rgba(255,255,255,0.5), rgba(0,0,0,0));
      background-repeat: repeat; background-size: 200px 200px; opacity: 0.2; z-index: -1;
      animation: twinkle 15s infinite alternate;
    }
    @keyframes twinkle { 0% { opacity: 0.1; transform: scale(1); } 100% { opacity: 0.4; transform: scale(1.05); } }

    /* =========================================
       共用 3D 太阳系容器
       ========================================= */
    .solar-system-wrapper {
      perspective: 1200px; display: flex; justify-content: center; align-items: center; width: 100%;
    }
    .solar-system {
      position: relative; width: 0; height: 0; transform: rotateX(65deg); transform-style: preserve-3d;
    }
    .solar-system:hover .planet-animator { animation-play-state: paused !important; }
    .planet-animator { position: absolute; transform-style: preserve-3d; }
    
    /* =========================================
       首页 (Page 1) 特定样式
       ========================================= */
    .orbit-ring {
      position: absolute; top: 50%; left: 50%; width: calc(var(--orbit-radius-desktop) * 2); height: calc(var(--orbit-radius-desktop) * 2); transform: translate(-50%, -50%); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 50%; box-shadow: 0 0 40px rgba(124, 58, 237, 0.1), inset 0 0 40px rgba(124, 58, 237, 0.1);
    }
    .earth-center-p1 {
      position: absolute; top: 50%; left: 50%; width: 120px; height: 120px; margin-top: -60px; margin-left: -60px; transform: rotateX(-65deg); border-radius: 50%; background: radial-gradient(circle at 30% 30%, #c084fc, #4c1d95 60%, #000000 100%); box-shadow: inset 0 0 20px rgba(255,255,255,0.6), 0 0 60px 10px rgba(167, 139, 250, 0.4); display: flex; align-items: center; justify-content: center; transition: all 0.8s ease;
    }
    .earth-center-p1::after {
      content: ''; position: absolute; width: 100%; height: 100%; border-radius: 50%; background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1" stroke-dasharray="2 4"/></svg>'); animation: spin-earth 20s linear infinite;
    }
    .solar-system:hover .earth-center-p1 { box-shadow: 0 0 120px 40px rgba(167, 139, 250, 0.5); }
    
    .love-text {
      font-family: "Songti SC", "Noto Serif CJK SC", serif; font-size: 3.5rem; font-weight: 300; color: #ffffff; text-shadow: 0 0 15px rgba(255,255,255,0.8), 0 0 30px rgba(232,121,249,0.8); z-index: 10; animation: pulse-love 3s infinite alternate ease-in-out;
    }
    @keyframes pulse-love { 0% { text-shadow: 0 0 15px rgba(255,255,255,0.6), 0 0 20px rgba(232,121,249,0.5); transform: scale(0.98); } 100% { text-shadow: 0 0 25px rgba(255,255,255,1), 0 0 40px rgba(232,121,249,0.9); transform: scale(1.02); } }

    .p1 { animation: orbit-1 var(--speed) linear infinite; } @keyframes orbit-1 { 0% { transform: rotateZ(0deg) translateX(var(--orbit-radius-desktop)) rotateZ(0deg) rotateX(-65deg); } 100% { transform: rotateZ(360deg) translateX(var(--orbit-radius-desktop)) rotateZ(-360deg) rotateX(-65deg); } }
    .p2 { animation: orbit-2 var(--speed) linear infinite; } @keyframes orbit-2 { 0% { transform: rotateZ(90deg) translateX(var(--orbit-radius-desktop)) rotateZ(-90deg) rotateX(-65deg); } 100% { transform: rotateZ(450deg) translateX(var(--orbit-radius-desktop)) rotateZ(-450deg) rotateX(-65deg); } }
    .p3 { animation: orbit-3 var(--speed) linear infinite; } @keyframes orbit-3 { 0% { transform: rotateZ(180deg) translateX(var(--orbit-radius-desktop)) rotateZ(-180deg) rotateX(-65deg); } 100% { transform: rotateZ(540deg) translateX(var(--orbit-radius-desktop)) rotateZ(-540deg) rotateX(-65deg); } }
    .p4 { animation: orbit-4 var(--speed) linear infinite; } @keyframes orbit-4 { 0% { transform: rotateZ(270deg) translateX(var(--orbit-radius-desktop)) rotateZ(-270deg) rotateX(-65deg); } 100% { transform: rotateZ(630deg) translateX(var(--orbit-radius-desktop)) rotateZ(-630deg) rotateX(-65deg); } }

    .info-card { opacity: 0; transform: translateY(10px) scale(0.95); transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); pointer-events: none; }
    .planet-core:hover + .info-card, .info-card:hover { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

    /* =========================================
       第二页 (Page 2) 太阳与植物星轨
       ========================================= */
    .divine-light {
      position: absolute; top: -30vh; left: 50%; transform: translateX(-50%); width: 400px; height: 80vh;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(253, 224, 71, 0.4) 40%, transparent 100%);
      filter: blur(40px); mix-blend-mode: screen; pointer-events: none; z-index: 0;
      animation: light-pulse 5s infinite alternate ease-in-out;
    }
    @keyframes light-pulse { 0% { opacity: 0.5; height: 70vh; } 100% { opacity: 1; height: 85vh; } }

    .orbit-ring-p2 {
      position: absolute; top: 50%; left: 50%; width: calc(var(--orbit-radius-p2-desktop) * 2); height: calc(var(--orbit-radius-p2-desktop) * 2); transform: translate(-50%, -50%); border: 1px dashed rgba(255, 255, 255, 0.15); border-radius: 50%;
    }

    .sun-center {
      position: absolute; top: 50%; left: 50%; width: 180px; height: 180px; margin-top: -90px; margin-left: -90px; transform: rotateX(-65deg); border-radius: 50%;
      background: radial-gradient(circle at 50% 50%, #ffffff 0%, #fef08a 20%, #f59e0b 60%, #9a3412 100%);
      box-shadow: 0 0 80px 20px rgba(245, 158, 11, 0.5), inset 0 0 30px rgba(255, 255, 255, 0.9);
      display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 10;
    }
    .sun-halo {
      position: absolute; top: 50%; left: 50%; width: 260px; height: 260px; margin-top: -130px; margin-left: -130px; transform: rotateX(-65deg); border-radius: 50%;
      background: conic-gradient(from 0deg, transparent 0deg, rgba(253, 224, 71, 0.3) 60deg, transparent 120deg, rgba(253, 224, 71, 0.3) 180deg, transparent 240deg, rgba(253, 224, 71, 0.3) 300deg, transparent 360deg);
      animation: spin-halo 20s linear infinite; pointer-events: none; z-index: 5;
    }
    @keyframes spin-halo { 100% { transform: rotateX(-65deg) rotateZ(360deg); } }
    .solar-system:hover .sun-center { box-shadow: 0 0 120px 40px rgba(245, 158, 11, 0.7), inset 0 0 40px rgba(255, 255, 255, 1); }

    .sun-text-container { text-align: center; z-index: 20; color: #450a0a; text-shadow: 0 0 10px rgba(255,255,255,0.8); }

    /* 植物全息容器 */
    .plant-hologram {
      width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
      background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.2);
      transition: all 0.4s ease;
    }
    .planet-core:hover .plant-hologram {
      background: rgba(255, 255, 255, 0.15); transform: scale(1.15); box-shadow: 0 0 30px rgba(255, 255, 255, 0.3);
    }

    /* 5行星 3D 轨道 (360/5 = 72度) */
    .p2-1 { animation: o-p2-1 var(--speed-p2) linear infinite; z-index: 20; } @keyframes o-p2-1 { 0% { transform: rotateZ(0deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(0deg) rotateX(-65deg); } 100% { transform: rotateZ(360deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-360deg) rotateX(-65deg); } }
    .p2-2 { animation: o-p2-2 var(--speed-p2) linear infinite; z-index: 20; } @keyframes o-p2-2 { 0% { transform: rotateZ(72deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-72deg) rotateX(-65deg); } 100% { transform: rotateZ(432deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-432deg) rotateX(-65deg); } }
    .p2-3 { animation: o-p2-3 var(--speed-p2) linear infinite; z-index: 20; } @keyframes o-p2-3 { 0% { transform: rotateZ(144deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-144deg) rotateX(-65deg); } 100% { transform: rotateZ(504deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-504deg) rotateX(-65deg); } }
    .p2-4 { animation: o-p2-4 var(--speed-p2) linear infinite; z-index: 20; } @keyframes o-p2-4 { 0% { transform: rotateZ(216deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-216deg) rotateX(-65deg); } 100% { transform: rotateZ(576deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-576deg) rotateX(-65deg); } }
    .p2-5 { animation: o-p2-5 var(--speed-p2) linear infinite; z-index: 20; } @keyframes o-p2-5 { 0% { transform: rotateZ(288deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-288deg) rotateX(-65deg); } 100% { transform: rotateZ(648deg) translateX(var(--orbit-radius-p2-desktop)) rotateZ(-648deg) rotateX(-65deg); } }

    @media (max-width: 768px) {
      .orbit-ring { width: calc(var(--orbit-radius-mobile) * 2); height: calc(var(--orbit-radius-mobile) * 2); }
      .p1 { animation: orbit-1-m var(--speed) linear infinite; } @keyframes orbit-1-m { 0% { transform: rotateZ(0deg) translateX(var(--orbit-radius-mobile)) rotateZ(0deg) rotateX(-65deg); } 100% { transform: rotateZ(360deg) translateX(var(--orbit-radius-mobile)) rotateZ(-360deg) rotateX(-65deg); } }
      .p2 { animation: orbit-2-m var(--speed) linear infinite; } @keyframes orbit-2-m { 0% { transform: rotateZ(90deg) translateX(var(--orbit-radius-mobile)) rotateZ(-90deg) rotateX(-65deg); } 100% { transform: rotateZ(450deg) translateX(var(--orbit-radius-mobile)) rotateZ(-450deg) rotateX(-65deg); } }
      .p3 { animation: orbit-3-m var(--speed) linear infinite; } @keyframes orbit-3-m { 0% { transform: rotateZ(180deg) translateX(var(--orbit-radius-mobile)) rotateZ(-180deg) rotateX(-65deg); } 100% { transform: rotateZ(540deg) translateX(var(--orbit-radius-mobile)) rotateZ(-540deg) rotateX(-65deg); } }
      .p4 { animation: orbit-4-m var(--speed) linear infinite; } @keyframes orbit-4-m { 0% { transform: rotateZ(270deg) translateX(var(--orbit-radius-mobile)) rotateZ(-270deg) rotateX(-65deg); } 100% { transform: rotateZ(630deg) translateX(var(--orbit-radius-mobile)) rotateZ(-630deg) rotateX(-65deg); } }

      .orbit-ring-p2 { width: calc(var(--orbit-radius-p2-mobile) * 2); height: calc(var(--orbit-radius-p2-mobile) * 2); }
      .p2-1 { animation: om-p2-1 var(--speed-p2) linear infinite; } @keyframes om-p2-1 { 0% { transform: rotateZ(0deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(0deg) rotateX(-65deg); } 100% { transform: rotateZ(360deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-360deg) rotateX(-65deg); } }
      .p2-2 { animation: om-p2-2 var(--speed-p2) linear infinite; } @keyframes om-p2-2 { 0% { transform: rotateZ(72deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-72deg) rotateX(-65deg); } 100% { transform: rotateZ(432deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-432deg) rotateX(-65deg); } }
      .p2-3 { animation: om-p2-3 var(--speed-p2) linear infinite; } @keyframes om-p2-3 { 0% { transform: rotateZ(144deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-144deg) rotateX(-65deg); } 100% { transform: rotateZ(504deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-504deg) rotateX(-65deg); } }
      .p2-4 { animation: om-p2-4 var(--speed-p2) linear infinite; } @keyframes om-p2-4 { 0% { transform: rotateZ(216deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-216deg) rotateX(-65deg); } 100% { transform: rotateZ(576deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-576deg) rotateX(-65deg); } }
      .p2-5 { animation: om-p2-5 var(--speed-p2) linear infinite; } @keyframes om-p2-5 { 0% { transform: rotateZ(288deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-288deg) rotateX(-65deg); } 100% { transform: rotateZ(648deg) translateX(var(--orbit-radius-p2-mobile)) rotateZ(-648deg) rotateX(-65deg); } }
    }

    /* 玻璃拟物化核心类 */
    .glass-panel {
      background: rgba(10, 5, 20, 0.4); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); border: 1px solid rgba(255, 255, 255, 0.08); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), inset 0 0 32px rgba(124,58,237,0.05);
    }
    .glass-panel-heavy {
      background: rgba(15, 10, 30, 0.6); backdrop-filter: blur(40px); border: 1px solid rgba(167, 139, 250, 0.15); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8), inset 0 0 40px rgba(167, 139, 250, 0.08);
    }
  `}</style>
);

/* =========================================
   手工精绘的 SVG 植物全息图标组件
   ========================================= */

const GinkgoLeaf = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className || "w-10 h-10 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]"}>
    <defs>
      <linearGradient id="ginkgo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="70%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
    </defs>
    <path d="M50,85 C25,85 5,55 15,25 C25,5 45,15 50,15 C55,15 75,5 85,25 C95,55 75,85 50,85 Z" fill="url(#ginkgo)" opacity="0.9"/>
    <path d="M50,85 L50,15 M50,85 C40,70 30,45 25,25 M50,85 C60,70 70,45 75,25 M50,85 C30,80 15,60 15,40 M50,85 C70,80 85,60 85,40" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>
    <path d="M50,85 L50,98" stroke="#ca8a04" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const MapleLeaf = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className || "w-10 h-10 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]"}>
    <defs>
      <linearGradient id="maple" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fca5a5" />
        <stop offset="50%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#7f1d1d" />
      </linearGradient>
    </defs>
    <path d="M50,5 L60,35 L95,30 L70,55 L85,85 L50,70 L15,85 L30,55 L5,30 L40,35 Z" fill="url(#maple)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
    <path d="M50,70 L50,5 M50,70 L95,30 M50,70 L5,30 M50,70 L85,85 M50,70 L15,85" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>
    <path d="M50,70 L50,95" stroke="#991b1b" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const PersimmonLeaf = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className || "w-10 h-10 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]"}>
    <defs>
      <linearGradient id="persimmon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="50%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
    </defs>
    <path d="M50,90 C10,80 5,35 50,5 C95,35 90,80 50,90 Z" fill="url(#persimmon)" />
    <path d="M50,5 L50,90" stroke="rgba(255,255,255,0.5)" strokeWidth="2" fill="none"/>
    <path d="M50,20 C35,25 20,40 15,50 M50,40 C35,45 20,60 25,70 M50,60 C40,65 30,75 35,80" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none"/>
    <path d="M50,20 C65,25 80,40 85,50 M50,40 C65,45 80,60 75,70 M50,60 C60,65 70,75 65,80" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none"/>
    <path d="M50,90 L50,98" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const LilyFlower = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className || "w-12 h-12 drop-shadow-[0_0_10px_rgba(244,114,182,0.8)]"}>
    <defs>
      <linearGradient id="lily" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fbcfe8" />
        <stop offset="100%" stopColor="#db2777" />
      </linearGradient>
    </defs>
    <path d="M50,50 Q40,10 50,5 Q60,10 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q40,90 50,95 Q60,90 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q10,40 5,50 Q10,60 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q90,40 95,50 Q90,60 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q20,20 15,15 Q30,30 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q80,80 85,85 Q70,70 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q80,20 85,15 Q70,30 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <path d="M50,50 Q20,80 15,85 Q30,70 50,50 Z" fill="url(#lily)" opacity="0.9"/>
    <circle cx="50" cy="50" r="4" fill="#fef08a" />
    <path d="M50,50 Q35,35 40,25 M50,50 Q65,35 60,25 M50,50 Q35,65 40,75 M50,50 Q65,65 60,75 M50,50 Q25,50 20,45" stroke="#fef08a" strokeWidth="1" fill="none"/>
    <circle cx="40" cy="25" r="2" fill="#ca8a04" />
    <circle cx="60" cy="25" r="2" fill="#ca8a04" />
    <circle cx="40" cy="75" r="2" fill="#ca8a04" />
    <circle cx="60" cy="75" r="2" fill="#ca8a04" />
    <circle cx="20" cy="45" r="2" fill="#ca8a04" />
  </svg>
);

const BottlePalm = ({ className }) => (
  <svg viewBox="0 0 100 100" className={className || "w-11 h-11 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]"}>
    <defs>
      <linearGradient id="palmTrunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#78350f" />
        <stop offset="50%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id="palmLeaf" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#059669" />
        <stop offset="100%" stopColor="#34d399" />
      </linearGradient>
    </defs>
    <path d="M42,95 C25,75 35,45 47,40 L53,40 C65,45 75,75 58,95 Z" fill="url(#palmTrunk)" />
    <path d="M50,40 Q20,20 5,30 Q25,35 50,40 Z" fill="url(#palmLeaf)" />
    <path d="M50,40 Q80,20 95,30 Q75,35 50,40 Z" fill="url(#palmLeaf)" />
    <path d="M50,40 Q30,5 15,10 Q35,20 50,40 Z" fill="url(#palmLeaf)" />
    <path d="M50,40 Q70,5 85,10 Q65,20 50,40 Z" fill="url(#palmLeaf)" />
    <path d="M50,40 Q45,-5 50,5 Q55,-5 50,40 Z" fill="url(#palmLeaf)" />
  </svg>
);


/* =========================================
   1. 首页 (Home Page - 星穹中心：爱)
   ========================================= */
const HomePage = ({ navigateTo }) => {
  const planets = [
    { id: 'p1', title: '对不起', en: "I'm sorry", desc: '为我潜意识中创造了这个问题、引发这份境遇的记忆负责。一切外在，皆是内在的投射。', color: 'from-blue-400 to-indigo-600', shadow: 'rgba(96, 165, 250, 0.5)' },
    { id: 'p2', title: '请原谅', en: "Please forgive me", desc: '请求神性原谅我过去的无明、评判与执念，请求宽恕并将这些受阻的能量释放。', color: 'from-purple-400 to-pink-600', shadow: 'rgba(192, 132, 252, 0.5)' },
    { id: 'p3', title: '谢谢你', en: "Thank you", desc: '感恩这份困扰在此刻浮现。它是宇宙赐予我的礼物，让我终于有机会看见它、清理它。', color: 'from-amber-200 to-orange-500', shadow: 'rgba(251, 191, 36, 0.5)' },
    { id: 'p4', title: '我爱你', en: "I love you", desc: '将最纯粹的爱注入受伤的记忆。爱能溶解一切阻碍，使能量重新流向纯净的光与空无。', color: 'from-teal-300 to-emerald-600', shadow: 'rgba(94, 234, 212, 0.5)' }
  ];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center animate-in fade-in duration-1000">
      <div className="solar-system-wrapper h-[65vh]">
        <div className="solar-system">
          <div className="orbit-ring"></div>
          
          <div className="earth-center-p1 relative">
            <div className="love-text">爱</div>
          </div>

          {planets.map((planet) => (
            <div key={planet.id} className={`planet-animator ${planet.id} flex flex-col items-center justify-center`}>
              <div className="planet-core relative cursor-pointer group flex flex-col items-center">
                <div 
                  className={`w-6 h-6 md:w-8 md:h-8 rounded-full bg-gradient-to-br ${planet.color} z-10`}
                  style={{ boxShadow: `0 0 20px ${planet.shadow}, inset -4px -4px 10px rgba(0,0,0,0.5)` }}
                ></div>
                <div className="mt-4 text-white text-lg md:text-xl font-medium tracking-[0.2em] whitespace-nowrap drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]">
                  {planet.title}
                </div>
                <div className="text-white/40 text-[10px] md:text-xs tracking-widest uppercase mt-1">
                  {planet.en}
                </div>
              </div>

              <div className="info-card absolute top-full mt-6 w-64 glass-panel rounded-2xl p-5 z-50">
                <div className="w-8 h-1 bg-gradient-to-r from-purple-400 to-transparent mb-3 rounded-full"></div>
                <h3 className="text-white text-sm tracking-widest mb-2">{planet.title}</h3>
                <p className="text-white/60 text-xs leading-relaxed font-light text-justify">
                  {planet.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <p className="text-white/40 text-[10px] md:text-xs tracking-[0.3em] font-light mb-6 text-center leading-relaxed uppercase">
          让问题回归零的状态<br/>一切答案都在内心
        </p>
        <button 
          onClick={() => navigateTo('knowledge')}
          className="group relative px-10 py-3.5 glass-panel rounded-full overflow-hidden transition-all duration-500 hover:bg-white/10 hover:shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:border-purple-500/50"
        >
          <div className="flex items-center gap-3 text-white text-sm tracking-[0.2em] font-light">
            探索智慧共修
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-purple-400" />
          </div>
        </button>
      </div>
    </div>
  );
};

/* =========================================
   2. 智慧共修 (Knowledge Page - 植物全息星系)
   ========================================= */
const KnowledgePage = ({ navigateTo }) => {
  const [selectedSection, setSelectedSection] = useState(null); 
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText("我爱你，谢谢你出现在我的生命里。");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 植物 5 行星配置
  const p2Planets = [
    { id: 'p2-1', title: '认知觉醒', name: '银杏叶', Icon: GinkgoLeaf },
    { id: 'p2-2', title: '清理小屋', name: '枫叶', Icon: MapleLeaf },
    { id: 'p2-3', title: '每日清理', name: '柿子叶', Icon: PersimmonLeaf },
    { id: 'p2-4', title: '清理打卡', name: '香水百合', Icon: LilyFlower },
    { id: 'p2-5', title: '陪伴觉醒', name: '酒瓶椰子', Icon: BottlePalm },
  ];

  // 五大板块全屏内容 (已按最新要求去除了数字编号、修改了文案)
  const sectionsContent = [
    {
      title: "认知觉醒",
      icon: <GinkgoLeaf className="w-10 h-10 md:w-12 md:h-12 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />,
      content: (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl mx-auto pb-10">
          <div className="glass-panel p-8 md:p-10 rounded-3xl relative overflow-hidden group">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-yellow-500/10 blur-[60px] rounded-full"></div>
            <h4 className="text-white/90 text-lg md:text-xl tracking-[0.2em] mb-6 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-yellow-400"/> 零极限
            </h4>
            <p className="text-white/80 text-base md:text-lg leading-relaxed font-light mb-8 bg-white/5 p-6 rounded-2xl border border-white/5">
              <strong className="text-yellow-300 font-normal mr-2">零极限的核心关键是：</strong> 
              为你生命中发生的一切负起 100% 的责任，通过清理内在记忆，让神性的灵感降临。
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-2xl transition-all hover:bg-white/10 hover:border-yellow-500/40 hover:-translate-y-1 flex items-center justify-center text-center h-24">
                <p className="text-sm text-white/90 font-light leading-relaxed">擦拭落满灰尘的镜子，看见真实的自己</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl transition-all hover:bg-white/10 hover:border-yellow-500/40 hover:-translate-y-1 flex items-center justify-center text-center h-24">
                <p className="text-sm text-white/90 font-light leading-relaxed">清空大脑中过度满载的内存数据，腾出空间</p>
              </div>
              <div className="glass-panel p-6 rounded-2xl transition-all hover:bg-white/10 hover:border-yellow-500/40 hover:-translate-y-1 flex items-center justify-center text-center h-24">
                <p className="text-sm text-white/90 font-light leading-relaxed">撕下遮挡阳光的乌云，让宇宙的光透进来</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-white/90 text-lg md:text-xl tracking-[0.2em] mb-2 px-2">四句真言底层逻辑</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-blue-900/30 to-transparent border border-blue-500/30 rounded-3xl p-8 shadow-[inset_0_0_30px_rgba(59,130,246,0.05)] hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all">
                <span className="block text-blue-300 text-xl tracking-[0.2em] mb-4">对不起 / 请原谅</span>
                <span className="text-white/70 text-sm md:text-base font-light leading-loose block">承认并接纳潜意识的旧记忆，撤销对抗与防御机制。你不是在向外道歉，而是在对内安抚。</span>
              </div>
              <div className="bg-gradient-to-br from-purple-900/30 to-transparent border border-purple-500/30 rounded-3xl p-8 shadow-[inset_0_0_30px_rgba(167,139,250,0.05)] hover:shadow-[0_0_30px_rgba(167,139,250,0.15)] transition-all">
                <span className="block text-purple-300 text-xl tracking-[0.2em] mb-4">谢谢你 / 我爱你</span>
                <span className="text-white/70 text-sm md:text-base font-light leading-loose block">用宇宙最纯粹的高频能量转化、溶解并释放这些阻碍。爱是宇宙间最强大的清理剂。</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-8 md:p-10 rounded-3xl border-l-4 border-l-yellow-500">
            <h4 className="text-white/90 text-lg md:text-xl tracking-[0.2em] mb-4">原理机制：潜意识与投射</h4>
            <p className="text-white/70 text-sm md:text-base leading-loose font-light">
              外部世界没有别人，全是潜意识数据播放的<strong className="text-white font-normal mx-2 text-lg">幻象(投射)</strong>。
              当你看到外界的问题时，其实是你内在有对应的记忆被触发了。当你清理了自己内在对应的“数据”，外在的人事物自然随之改变。
            </p>
          </div>
        </div>
      )
    },
    {
      title: "清理小屋",
      icon: <MapleLeaf className="w-10 h-10 md:w-12 md:h-12 drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]" />,
      content: (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl mx-auto pb-10">
           <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center bg-gradient-to-r from-red-900/40 to-transparent p-8 md:p-10 rounded-[2.5rem] hover:bg-red-900/50 transition-all cursor-pointer border border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.15)] group">
             <div className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.5)]">
               <Play className="w-8 h-8 ml-2" fill="currentColor" />
             </div>
             <div className="text-center md:text-left">
               <h4 className="text-white text-xl md:text-2xl tracking-[0.2em] mb-2 font-light">每日清理</h4>
               <p className="text-white/60 text-sm md:text-base font-light tracking-wide">3分钟深度清理引导法 (建议每日清晨或睡前进行)</p>
             </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="glass-panel p-8 rounded-3xl hover:border-pink-500/50 hover:shadow-[0_0_30px_rgba(244,114,182,0.15)] transition-all group">
                <Heart className="w-8 h-8 text-pink-400 mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-white/90 text-lg tracking-[0.2em] mb-3">情绪清理</h4>
                <p className="text-white/60 text-sm leading-loose font-light">精准处理焦虑、愤怒、内耗与恐惧的默念视角。不再逃避情绪，而是把它当成清理的信号。</p>
             </div>
             <div className="glass-panel p-8 rounded-3xl hover:border-blue-500/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all group">
                <Shield className="w-8 h-8 text-blue-400 mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-white/90 text-lg tracking-[0.2em] mb-3">关系清理</h4>
                <p className="text-white/60 text-sm leading-loose font-light">亲密关系与家庭的纠缠，如何通过清理自己来翻转。停止指责对方，向内寻找和平。</p>
             </div>
             <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.15)] transition-all group">
                <Coins className="w-8 h-8 text-amber-400 mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-white/90 text-lg tracking-[0.2em] mb-3">金钱与事业</h4>
                <p className="text-white/60 text-sm leading-loose font-light">释放深层匮乏感，打通财富卡点与拖延症。金钱是有灵性的能量，清理阻碍它的记忆。</p>
             </div>
             <div className="glass-panel p-8 rounded-3xl hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] transition-all group">
                <Activity className="w-8 h-8 text-emerald-400 mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-white/90 text-lg tracking-[0.2em] mb-3">身体与健康</h4>
                <p className="text-white/60 text-sm leading-loose font-light">疾病是记忆的呐喊，用爱与身体对话进行深层疗愈。对你的身体说对不起、我爱你。</p>
             </div>
           </div>
        </div>
      )
    },
    {
      title: "每日清理",
      icon: <PersimmonLeaf className="w-10 h-10 md:w-12 md:h-12 drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]" />,
      content: (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl mx-auto pb-10">
          <div className="glass-panel p-8 md:p-12 rounded-[2.5rem] relative overflow-hidden border border-blue-500/50 shadow-[0_0_50px_rgba(59,130,246,0.2)]">
            <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/20 blur-[80px] rounded-full pointer-events-none"></div>
            <h4 className="text-white/90 text-lg md:text-xl tracking-[0.2em] mb-8 flex items-center gap-3 relative z-10">
              <Disc className="w-6 h-6 text-blue-400" /> 在线清理工具
            </h4>
            <div className="flex flex-col md:flex-row items-center gap-8 bg-black/50 p-6 md:p-8 rounded-[2rem] border border-white/10 relative z-10">
               <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 text-white flex items-center justify-center hover:scale-105 transition-all shadow-[0_0_30px_rgba(59,130,246,0.5)] flex-shrink-0"
                >
                 {isPlaying ? <Pause className="w-8 h-8" fill="currentColor" /> : <Play className="w-8 h-8 ml-1" fill="currentColor" />}
               </button>
               <div className="flex-1 w-full text-center md:text-left">
                 <p className="text-lg md:text-xl text-white/90 tracking-[0.2em] mb-2 font-light">“我爱你” 自动循环清理音频</p>
                 <p className="text-xs md:text-sm text-white/50 tracking-widest mb-6 font-light">高频能量注入 · 随时随地播放，让潜意识自动接收清理频率</p>
                 <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full bg-blue-400 rounded-full transition-all duration-1000 ${isPlaying ? 'w-full' : 'w-1/3'}`}></div>
                 </div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
             <div onClick={() => navigateTo('tool')} className="glass-panel p-6 md:p-8 rounded-3xl border border-white/10 hover:border-blue-500/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all flex flex-col md:flex-row justify-between items-center cursor-pointer group gap-4 text-center md:text-left">
                <div>
                  <h4 className="text-white/90 text-lg tracking-[0.2em] mb-2 group-hover:text-blue-300 transition-colors">情绪输入</h4>
                  <p className="text-white/50 text-sm font-light">输入当下困扰，系统通过零极限视角自动生成你的专属清理句</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                  <ArrowRight className="w-6 h-6 text-white/50 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center text-center hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer">
                  <CheckCircle className="w-8 h-8 text-emerald-400 mb-4" />
                  <h4 className="text-sm text-white/90 tracking-[0.2em] mb-2 font-light">每日提醒</h4>
                  <p className="text-xs text-white/50 font-light">觉察打卡系统</p>
                </div>
                <div className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center text-center hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer">
                  <Disc className="w-8 h-8 text-blue-400 mb-4" />
                  <h4 className="text-sm text-white/90 tracking-[0.2em] mb-2 font-light">清理音频库</h4>
                  <p className="text-xs text-white/50 font-light">睡眠/焦虑/财富频率</p>
                </div>
                <div className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center text-center hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer">
                  <AlignCenter className="w-8 h-8 text-pink-400 mb-4" />
                  <h4 className="text-sm text-white/90 tracking-[0.2em] mb-2 font-light">清理冥想</h4>
                  <p className="text-xs text-white/50 font-light">莫儿娜神圣祈祷文</p>
                </div>
             </div>
          </div>
        </div>
      )
    },
    {
      title: "清理打卡",
      icon: <LilyFlower className="w-10 h-10 md:w-12 md:h-12 drop-shadow-[0_0_15px_rgba(244,114,182,0.6)]" />,
      content: (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl mx-auto pb-10">
          <div className="glass-panel p-10 md:p-16 rounded-[2.5rem] text-center border-t border-pink-500/40 shadow-[0_10px_50px_rgba(244,114,182,0.1)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-pink-900/20 to-transparent pointer-events-none"></div>
            <p className="text-pink-300/80 text-xs md:text-sm tracking-[0.4em] uppercase mb-8 relative z-10">每日一句清理语录</p>
            
            <p className="text-white text-xl md:text-3xl font-light tracking-[0.2em] leading-loose mb-12 relative z-10 drop-shadow-md mt-6">
              我爱你，<br className="md:hidden"/>谢谢你出现在我的生命里。
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
              <button onClick={handleCopy} className="flex items-center justify-center gap-3 px-8 py-3.5 rounded-full bg-white/5 text-white/80 text-sm tracking-[0.2em] hover:bg-white/10 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all border border-white/10">
                {copied ? <Check className="w-4 h-4 text-green-400"/> : <Copy className="w-4 h-4"/>}
                {copied ? '已复制内容' : '今日语录'}
              </button>
              <button className="flex items-center justify-center gap-3 px-8 py-3.5 rounded-full bg-pink-600/20 text-pink-200 text-sm tracking-[0.2em] hover:bg-pink-600/40 hover:shadow-[0_0_20px_rgba(244,114,182,0.3)] transition-all border border-pink-500/40">
                <Play className="w-4 h-4" fill="currentColor"/> 清理音频
              </button>
            </div>
          </div>

          <div>
             <h4 className="text-white/90 text-lg md:text-xl tracking-[0.2em] mb-6 flex items-center gap-3 px-2"><BookOpen className="w-6 h-6 text-orange-400"/> 深度文章 (认知升级)</h4>
             <div className="space-y-4">
               <div className="glass-panel p-6 rounded-2xl hover:border-pink-500/40 hover:bg-white/5 cursor-pointer transition-all flex items-center justify-between group">
                 <span className="text-sm md:text-base text-white/80 tracking-widest font-light">为什么你越努力越焦虑？</span>
                 <ArrowRight className="w-5 h-5 text-white/20 group-hover:text-pink-400 group-hover:translate-x-2 transition-all" />
               </div>
               <div className="glass-panel p-6 rounded-2xl hover:border-pink-500/40 hover:bg-white/5 cursor-pointer transition-all flex items-center justify-between group">
                 <span className="text-sm md:text-base text-white/80 tracking-widest font-light">你看到的世界，其实全是你自己</span>
                 <ArrowRight className="w-5 h-5 text-white/20 group-hover:text-pink-400 group-hover:translate-x-2 transition-all" />
               </div>
             </div>
          </div>

          <div>
             <h4 className="text-white/90 text-lg md:text-xl tracking-[0.2em] mb-6 flex items-center gap-3 px-2"><Sparkles className="w-6 h-6 text-orange-400"/> 用户案例 (奇迹见证)</h4>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="glass-panel p-8 rounded-3xl border border-white/5 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] transition-all">
                 <p className="text-xs text-purple-300/80 mb-4 tracking-widest bg-purple-900/30 inline-block px-3 py-1 rounded-full">#走出阴霾</p>
                 <p className="text-sm text-white/70 font-light leading-loose">“坚持清理两个月，我走出了长期的内耗与焦虑，内心获得了久违的平静。”</p>
               </div>
               <div className="glass-panel p-8 rounded-3xl border border-white/5 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] transition-all">
                 <p className="text-xs text-blue-300/80 mb-4 tracking-widest bg-blue-900/30 inline-block px-3 py-1 rounded-full">#关系修复</p>
                 <p className="text-sm text-white/70 font-light leading-loose">“不再评判他之后，濒临破裂的关系奇迹般变好了，这就是100%负责的力量。”</p>
               </div>
               <div className="glass-panel p-8 rounded-3xl border border-white/5 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] transition-all">
                 <p className="text-xs text-amber-300/80 mb-4 tracking-widest bg-amber-900/30 inline-block px-3 py-1 rounded-full">#丰盛金钱</p>
                 <p className="text-sm text-white/70 font-light leading-loose">“清理了匮乏感，意想不到的收入开始提升！金钱其实是能量的自然流动。”</p>
               </div>
             </div>
          </div>
        </div>
      )
    },
    {
      title: "陪伴觉醒",
      icon: <BottlePalm className="w-10 h-10 md:w-12 md:h-12 drop-shadow-[0_0_15px_rgba(16,185,129,0.6)]" />,
      content: (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 h-full flex flex-col justify-center py-10 max-w-3xl mx-auto">
          <div className="text-center mb-6">
            <h3 className="text-3xl md:text-4xl text-white font-extralight tracking-[0.3em] mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">更高维度的旅程</h3>
            <p className="text-white/50 text-sm md:text-base tracking-[0.2em] font-light">系统的引领，让潜意识的转化发生得更深</p>
          </div>
          
          <ul className="space-y-6 w-full">
            <li>
              <button className="w-full text-left group flex flex-col md:flex-row md:items-center justify-between glass-panel px-8 py-6 rounded-[2rem] hover:bg-white/10 transition-all border border-white/5 hover:border-emerald-500/30 gap-4">
                <span className="text-white/80 text-base md:text-lg font-light tracking-[0.2em] group-hover:text-white transition-colors">零极限入门核心课程</span>
                <span className="text-emerald-300/90 text-sm font-light bg-emerald-900/30 px-5 py-2 rounded-full border border-emerald-500/20 md:self-auto self-start">¥ 19.9</span>
              </button>
            </li>
            <li>
              <button className="relative w-full text-left group flex flex-col md:flex-row md:items-center justify-between glass-panel px-8 py-6 md:py-8 rounded-[2.5rem] hover:bg-white/10 transition-all border border-emerald-500/50 hover:border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.2)] transform hover:scale-[1.02] overflow-hidden gap-4">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
                <div className="relative flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30"><Zap className="w-5 h-5 text-emerald-400"/></div>
                  <span className="text-white text-lg md:text-xl font-medium tracking-[0.2em] transition-colors drop-shadow-md">深度清理训练营</span>
                </div>
                <span className="relative text-white text-sm md:text-base font-medium bg-emerald-600 px-6 py-2.5 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.6)] md:self-auto self-start">¥ 99.0</span>
              </button>
            </li>
            <li>
              <button className="w-full text-left group flex flex-col md:flex-row md:items-center justify-between glass-panel px-8 py-6 rounded-[2rem] hover:bg-white/10 transition-all border border-white/5 hover:border-emerald-500/30 gap-4">
                <span className="text-white/80 text-base md:text-lg font-light tracking-[0.2em] group-hover:text-white transition-colors">一对一个案潜意识清理</span>
                <span className="text-emerald-300/90 text-sm font-light bg-emerald-900/30 px-5 py-2 rounded-full border border-emerald-500/20 md:self-auto self-start">¥ 199.0</span>
              </button>
            </li>
          </ul>
        </div>
      )
    }
  ];

  return (
    <div className="relative min-h-screen pt-24 pb-10 px-4 md:px-8 flex flex-col items-center justify-center">
      
      {/* 状态 1：显示星系 ----------------------------------------- */}
      {selectedSection === null && (
        <div className="w-full flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-700">
          
          {/* 顶部神圣光束 */}
          <div className="divine-light"></div>

          {/* 3D 太阳系容器 */}
          <div className="solar-system-wrapper" style={{ height: '70vh', marginTop: 0 }}>
             <div className="solar-system">
                <div className="orbit-ring-p2"></div>
                
                {/* 中心太阳：智慧共修 */}
                <div className="sun-center">
                   <div className="sun-halo"></div>
                   <div className="sun-text-container">
                     <h2 className="text-2xl md:text-3xl tracking-[0.3em] font-medium mb-1 drop-shadow-md">智慧共修</h2>
                     <p className="text-[10px] md:text-xs tracking-[0.2em] leading-relaxed opacity-80 font-bold">开启通往内在<br/>的五扇门</p>
                   </div>
                </div>

                {/* 五大植物全息星：银杏, 枫叶, 柿子叶, 百合, 酒瓶椰子 */}
                {p2Planets.map((planet, idx) => {
                  const IconComponent = planet.Icon;
                  return (
                    <div key={planet.id} className={`planet-animator ${planet.id} flex flex-col items-center justify-center`}>
                      <div 
                         className="planet-core relative cursor-pointer group flex flex-col items-center"
                         onClick={() => {
                           window.scrollTo({ top: 0, behavior: 'smooth' });
                           setSelectedSection(idx);
                         }}
                      >
                         <div className="plant-hologram">
                            <IconComponent />
                         </div>
                         
                         {/* 行星发光文字标签 */}
                         <div className="mt-5 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-white text-sm md:text-base tracking-[0.2em] whitespace-nowrap transition-all duration-300 group-hover:bg-white/20 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] group-hover:-translate-y-1">
                           {planet.title}
                         </div>
                      </div>
                    </div>
                  );
                })}
             </div>
          </div>

          {/* 底部跳转通道 */}
          <div className="mt-8 w-full flex justify-center z-20">
            <button 
              onClick={() => navigateTo('tool')}
              className="group relative px-10 py-5 bg-gradient-to-r from-purple-900/40 via-[#030308] to-purple-900/40 border border-purple-500/40 rounded-full overflow-hidden transition-all duration-500 hover:border-purple-400 hover:shadow-[0_0_50px_rgba(124,58,237,0.4)] flex items-center gap-6 transform hover:-translate-y-1"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30 group-hover:bg-purple-500/40 transition-colors shadow-[inset_0_0_15px_rgba(255,255,255,0.1)]">
                <MessageCircle className="w-6 h-6 text-purple-300" />
              </div>
              <div className="flex flex-col items-start text-left">
                <span className="text-white text-base md:text-lg tracking-[0.2em] font-light">进入清理空间</span>
                <span className="text-purple-300/70 text-xs md:text-sm tracking-widest mt-1 font-light">专属树洞 | 有问必答 | AI引导清理</span>
              </div>
              <ArrowRight className="w-6 h-6 text-white/50 group-hover:text-white group-hover:translate-x-2 transition-transform ml-2" />
            </button>
          </div>
        </div>
      )}

      {/* 状态 2：全屏显示详情区块 ----------------------------------------- */}
      {selectedSection !== null && (
        <div className="w-full flex-1 flex flex-col items-center animate-in fade-in slide-in-from-bottom-10 duration-700 relative z-30 pt-6">
           
           <div className="w-full max-w-6xl mb-8 flex justify-start">
             <button 
               onClick={() => setSelectedSection(null)}
               className="group flex items-center gap-3 px-6 py-3 rounded-full glass-panel hover:bg-white/10 text-white/70 hover:text-white transition-all tracking-[0.2em] text-sm font-light shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
             >
               <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
               返回智慧共修
             </button>
           </div>

           <div className="glass-panel-heavy rounded-[3rem] p-6 md:p-14 w-full max-w-6xl min-h-[75vh] relative overflow-hidden border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
              <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-white/30 to-transparent`}></div>
              
              <div className="flex items-center gap-4 mb-10 pb-6 border-b border-white/10">
                {sectionsContent[selectedSection].icon}
                <h2 className="text-2xl md:text-4xl font-extralight text-white tracking-[0.3em] drop-shadow-md">
                  {sectionsContent[selectedSection].title}
                </h2>
              </div>
              
              {/* 渲染对应内容 */}
              {sectionsContent[selectedSection].content}
           </div>
        </div>
      )}

    </div>
  );
};

/* =========================================
   3. 清理空间 (ChatPage - ChatGPT 式对话终端)
   ========================================= */
const ToolPage = () => {
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const [messages, setMessages] = useState([
    { 
      role: 'system', 
      content: '欢迎来到高维清理终端。这里是绝对安全的空间。\n你可以向我倾诉你的痛苦，或者询问“遇到这种情况该怎么清理”。\n写下一切，将它们交托给神性。' 
    }
  ]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!inputMsg.trim() || isTyping) return;
    
    const userMsg = inputMsg.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInputMsg('');
    setIsTyping(true);

    setTimeout(() => {
      const mockReply = `收到你的倾诉。关于“${userMsg.substring(0,10)}...”带来的困扰，请先放下改变外界的执念。\n\n所有让你感到不适的人事物，都是你内在深处记忆数据的重播。现在，请在深呼吸后，在心中对着这份不舒服的感觉默念：\n\n「对不起，请原谅我内在创造了这个境遇的记忆；\n谢谢你让我看见它；\n我爱你。」\n\n持续清理，直到你感受到内在的平静。`;
      setMessages(prev => [...prev, { role: 'system', content: mockReply }]);
      setIsTyping(false);
    }, 2000);
  };

  return (
    <div className="relative min-h-screen pt-24 pb-8 px-4 md:px-8 max-w-5xl mx-auto flex flex-col h-screen overflow-hidden animate-in fade-in duration-700">
      
      <div className="text-center mb-6 shrink-0">
        <h1 className="text-2xl font-extralight text-white mb-2 tracking-[0.3em] drop-shadow-md flex items-center justify-center gap-3">
          <Sparkles className="w-5 h-5 text-purple-400" />
          清理空间
        </h1>
        <p className="text-white/40 text-xs tracking-[0.1em] font-light">
          匿名倾诉 · 高维解答 · 记忆归零
        </p>
      </div>

      <div className="glass-panel-heavy rounded-3xl flex flex-col flex-1 min-h-0 border border-purple-500/20 shadow-[0_10px_50px_rgba(0,0,0,0.6)] relative overflow-hidden">
        
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[120px] pointer-events-none"></div>

        {messages.length === 1 && (
          <div className="absolute top-32 left-1/2 -translate-x-1/2 w-full max-w-2xl px-6 grid grid-cols-1 md:grid-cols-3 gap-4 z-20">
            {["我这种情况该怎么清理？", "我感到极度焦虑和内耗", "我讨厌某个人，很痛苦"].map((hint, i) => (
              <button 
                key={i}
                onClick={() => setInputMsg(hint)}
                className="bg-white/5 hover:bg-white/10 border border-white/5 hover:border-purple-500/30 rounded-xl p-4 text-left text-xs text-white/60 hover:text-white transition-all font-light tracking-wide"
              >
                "{hint}"
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar relative z-10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              
              {msg.role === 'system' && (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex-shrink-0 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] mt-1 border border-white/10">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              )}

              <div className={`max-w-[85%] md:max-w-[75%] p-5 rounded-3xl font-light text-sm md:text-base leading-[1.8] tracking-wide whitespace-pre-wrap ${
                msg.role === 'user' 
                  ? 'bg-white/10 text-white/90 border border-white/10 rounded-tr-sm backdrop-blur-md' 
                  : 'bg-[#0a0514]/90 text-white/80 border border-purple-500/20 shadow-[inset_0_0_30px_rgba(124,58,237,0.05)] rounded-tl-sm'
              }`}>
                {msg.content}
              </div>

              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex-shrink-0 flex items-center justify-center text-xs text-white/50 mt-1">
                  你
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex items-start gap-4 justify-start animate-in fade-in">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex-shrink-0 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] mt-1 border border-white/10">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="p-5 rounded-3xl bg-[#0a0514]/90 border border-purple-500/20 rounded-tl-sm flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
                <span className="text-purple-300/80 text-sm font-light tracking-widest">系统正在连接潜意识库...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-5 border-t border-white/10 bg-[#030308]/60 backdrop-blur-xl relative z-20">
          <div className="relative flex items-end max-w-4xl mx-auto">
            <textarea 
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyDown={(e) => {
                if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
              placeholder="写下你此刻的痛苦，或提出疑问... (按 Shift+Enter 换行)"
              className="w-full bg-[#0a0514] border border-white/10 rounded-2xl py-4 pl-6 pr-16 text-sm text-white/90 focus:outline-none focus:border-purple-500/50 focus:shadow-[0_0_30px_rgba(124,58,237,0.15)] transition-all resize-none font-light tracking-wide placeholder:text-white/20"
              rows={1}
              style={{ minHeight: '56px', maxHeight: '150px' }}
            />
            <button 
              onClick={handleSend}
              disabled={!inputMsg.trim() || isTyping}
              className={`absolute right-2 bottom-2 p-3 rounded-xl transition-all duration-300 ${
                inputMsg.trim() && !isTyping 
                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600 hover:scale-105 text-white shadow-[0_0_20px_rgba(124,58,237,0.5)]' 
                  : 'bg-white/5 text-white/20 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
          <p className="text-center text-[10px] text-white/30 mt-3 font-light tracking-[0.2em]">
            一切外在问题，皆是你内在程序的重播。
          </p>
        </div>
      </div>
    </div>
  );
};

/* =========================================
   主控 App 组件
   ========================================= */
export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (page) => {
    setCurrentPage(page);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="h-screen flex flex-col">
      <GlobalStyles />
      <div className="stars-bg"></div>
      <div className="stars-dust"></div>

      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled || currentPage !== 'home' ? 'bg-[#030308]/80 backdrop-blur-xl border-b border-white/5 shadow-lg' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigateTo('home')}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-900/50 to-transparent border border-purple-500/30 flex items-center justify-center group-hover:border-purple-400 transition-colors shadow-[0_0_10px_rgba(124,58,237,0.2)]">
              <Sparkles className="w-4 h-4 text-purple-300" />
            </div>
            <span className="text-white/90 text-sm tracking-[0.4em] font-light hidden sm:block">零极限</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-12">
            <button onClick={() => navigateTo('home')} className={`text-xs tracking-[0.2em] font-light transition-all ${currentPage === 'home' ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' : 'text-white/40 hover:text-white/80'}`}>零极限</button>
            <button onClick={() => navigateTo('knowledge')} className={`text-xs tracking-[0.2em] font-light transition-all ${currentPage === 'knowledge' ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' : 'text-white/40 hover:text-white/80'}`}>智慧共修</button>
            <button onClick={() => navigateTo('tool')} className={`text-xs tracking-[0.2em] font-light transition-all ${currentPage === 'tool' ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]' : 'text-white/40 hover:text-white/80'}`}>清理空间</button>
          </div>

          <button className="md:hidden text-white/60 p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full glass-panel-heavy border-b border-white/10 py-6 px-6 flex flex-col space-y-6">
            <button onClick={() => navigateTo('home')} className="text-left text-white/80 text-sm font-light tracking-widest">零极限</button>
            <button onClick={() => navigateTo('knowledge')} className="text-left text-white/80 text-sm font-light tracking-widest">智慧共修</button>
            <button onClick={() => navigateTo('tool')} className="text-left text-white/80 text-sm font-light tracking-widest">清理空间</button>
          </div>
        )}
      </nav>

      <main className="flex-1 overflow-auto">
        {currentPage === 'home' && <HomePage navigateTo={navigateTo} />}
        {currentPage === 'knowledge' && <KnowledgePage navigateTo={navigateTo} />}
        {currentPage === 'tool' && <ToolPage />}
      </main>
    </div>
  );
}