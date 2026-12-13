/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface WeatherOverlayProps {
  chapterId: number;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  opacitySpeed?: number;
  color: string;
  angle?: number;
  angularSpeed?: number;
  length?: number;
  pulse?: number;
  pulseSpeed?: number;
  glyph?: string;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speedX: number;
  opacity: number;
  puffs: { offsetX: number; offsetY: number; radius: number }[];
}

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({ chapterId }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Initialize particles tailored to each chapter's dynamic weather
    const particles: Particle[] = [];
    const clouds: Cloud[] = [];

    if (chapterId === 1) {
      // --- Chapter 1: Tuyết rơi & Tinh thể sương tuyết nhẹ (Falling Snow & Crystal Frost) ---
      for (let i = 0; i < 70; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 3.5 + 1.2,
          speedX: (Math.random() - 0.4) * 0.8,
          speedY: Math.random() * 1.5 + 0.8, // Gentle downward snowfall
          opacity: Math.random() * 0.6 + 0.3,
          color: Math.random() > 0.4 ? 'rgba(224, 242, 254, ' : 'rgba(186, 230, 253, ',
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: Math.random() * 0.03 + 0.01,
        });
      }
    } else if (chapterId === 2) {
      // --- Chapter 2: Mây trôi & Làn gió tầng mây (Drifting Clouds & Sky Breezes) ---
      // 1. Drifting volumetric cloud clusters
      for (let i = 0; i < 6; i++) {
        const cloudW = Math.random() * 180 + 160;
        const cloudH = cloudW * 0.45;
        const puffs = [];
        const puffCount = 5;
        for (let j = 0; j < puffCount; j++) {
          puffs.push({
            offsetX: (j - puffCount / 2) * (cloudW / puffCount) * 0.9,
            offsetY: (Math.random() - 0.5) * (cloudH * 0.35),
            radius: (cloudH * 0.65) * (0.8 + Math.random() * 0.4),
          });
        }
        clouds.push({
          x: (i / 6) * (width + 300) - 150,
          y: Math.random() * (height * 0.55),
          width: cloudW,
          height: cloudH,
          speedX: Math.random() * 0.45 + 0.25, // Drifting slowly across the sky
          opacity: Math.random() * 0.18 + 0.12,
          puffs,
        });
      }

      // 2. Wind breeze sparkles & sun glints
      for (let i = 0; i < 40; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 2 + 1,
          speedX: Math.random() * 2.5 + 1.5, // Wind drift
          speedY: (Math.random() - 0.3) * 0.5,
          opacity: Math.random() * 0.5 + 0.2,
          color: Math.random() > 0.3 ? 'rgba(255, 255, 255, ' : 'rgba(254, 240, 138, ',
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: Math.random() * 0.04 + 0.02,
        });
      }
    } else if (chapterId === 3) {
      // --- Chapter 3: Mưa phùn nhẹ & Bào tử đầm lầy phát quang (Gentle Rain & Bioluminescent Mist) ---
      // 1. Gentle rain streaks
      for (let i = 0; i < 50; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 1.2 + 0.8,
          length: Math.random() * 16 + 10,
          speedX: Math.random() * 0.6 + 0.3,
          speedY: Math.random() * 6 + 6, // Gentle rain fall
          opacity: Math.random() * 0.4 + 0.2,
          color: 'rgba(165, 243, 252, ',
        });
      }
      // 2. Rising glowing swamp spores
      for (let i = 0; i < 30; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 3 + 1.5,
          speedX: (Math.random() - 0.5) * 0.4,
          speedY: -(Math.random() * 0.6 + 0.2), // Rising slowly upward
          opacity: Math.random() * 0.6 + 0.25,
          color: Math.random() > 0.5 ? 'rgba(216, 180, 254, ' : 'rgba(52, 211, 153, ',
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: Math.random() * 0.03 + 0.015,
        });
      }
    } else {
      // --- Chapter 4: Tàn tro hoàng kim & Bụi tri thức (Golden Embers & Magical Math Runes) ---
      const mathGlyphs = ['P(x)', 'Δ', 'x²', 'ax', '∑', '∫', '∞', 'ℚ', 'ℝ'];
      for (let i = 0; i < 50; i++) {
        const isGlyph = Math.random() > 0.75;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: isGlyph ? 13 : Math.random() * 2.8 + 1.2,
          speedX: (Math.random() - 0.5) * 0.8,
          speedY: -(Math.random() * 0.9 + 0.3), // Drifting upward like embers in cathedral
          opacity: Math.random() * 0.65 + 0.25,
          color: Math.random() > 0.3 ? 'rgba(251, 191, 36, ' : 'rgba(245, 158, 11, ',
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: Math.random() * 0.04 + 0.02,
          glyph: isGlyph ? mathGlyphs[Math.floor(Math.random() * mathGlyphs.length)] : undefined,
        });
      }
    }

    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      if (chapterId === 1) {
        // --- Render Chapter 1: Soft Falling Snowflakes ---
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.speedX + Math.sin(frame * 0.018 + i) * 0.5;
          p.y += p.speedY;
          if (p.pulse !== undefined && p.pulseSpeed) p.pulse += p.pulseSpeed;

          // Wrap edges
          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * width;
          }
          if (p.x > width + 20) p.x = -20;
          if (p.x < -20) p.x = width + 20;

          const alpha = p.opacity * (0.8 + 0.2 * Math.sin(p.pulse || 0));

          // Soft snowflake aura
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
          grad.addColorStop(0, `${p.color}${alpha})`);
          grad.addColorStop(0.6, `${p.color}${alpha * 0.4})`);
          grad.addColorStop(1, `${p.color}0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
          ctx.fill();

          // Bright center
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (chapterId === 2) {
        // --- Render Chapter 2: Drifting Clouds & Sky Wind ---
        // 1. Drifting clouds
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          c.x += c.speedX;
          if (c.x > width + c.width) {
            c.x = -c.width * 1.5;
            c.y = Math.random() * (height * 0.55);
          }

          ctx.fillStyle = `rgba(255, 255, 255, ${c.opacity})`;
          for (let j = 0; j < c.puffs.length; j++) {
            const puff = c.puffs[j];
            ctx.beginPath();
            ctx.arc(c.x + puff.offsetX, c.y + puff.offsetY, puff.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Wind breezes & sun rays motes
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.speedX;
          p.y += p.speedY + Math.sin(frame * 0.02 + i) * 0.3;
          if (p.pulse !== undefined && p.pulseSpeed) p.pulse += p.pulseSpeed;

          if (p.x > width + 20) {
            p.x = -20;
            p.y = Math.random() * height;
          }
          if (p.y > height + 20) p.y = -20;
          if (p.y < -20) p.y = height + 20;

          const alpha = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse || 0));
          ctx.fillStyle = `${p.color}${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (chapterId === 3) {
        // --- Render Chapter 3: Gentle Rain Streaks & Rising Bioluminescent Spores ---
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.speedX;
          p.y += p.speedY;
          if (p.pulse !== undefined && p.pulseSpeed) p.pulse += p.pulseSpeed;

          if (p.length && p.length > 0) {
            // Gentle Rain drop
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            if (p.x > width + 20) p.x = -20;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.speedX * 2, p.y + p.length);
            ctx.strokeStyle = `${p.color}${p.opacity})`;
            ctx.lineWidth = p.size;
            ctx.lineCap = 'round';
            ctx.stroke();
          } else {
            // Rising swamp spore
            p.x += Math.sin(frame * 0.015 + i) * 0.4;
            if (p.y < -30) {
              p.y = height + 20;
              p.x = Math.random() * width;
            }
            if (p.x > width + 20) p.x = -20;
            if (p.x < -20) p.x = width + 20;

            const alpha = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse || 0));
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
            grad.addColorStop(0, `${p.color}${alpha})`);
            grad.addColorStop(0.5, `${p.color}${alpha * 0.4})`);
            grad.addColorStop(1, `${p.color}0)`);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // --- Render Chapter 4: Golden Embers & Magical Math Runes ---
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.speedX + Math.sin(frame * 0.02 + i) * 0.4;
          p.y += p.speedY;
          if (p.pulse !== undefined && p.pulseSpeed) p.pulse += p.pulseSpeed;

          if (p.y < -30) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x > width + 30) p.x = -20;
          if (p.x < -30) p.x = width + 20;

          const alpha = p.opacity * (0.75 + 0.25 * Math.sin(p.pulse || 0));

          if (p.glyph) {
            ctx.font = 'bold 12px "JetBrains Mono", monospace';
            ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.8})`;
            ctx.fillText(p.glyph, p.x, p.y);
          } else {
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.2);
            grad.addColorStop(0, `rgba(254, 240, 138, ${alpha})`);
            grad.addColorStop(0.5, `${p.color}${alpha * 0.5})`);
            grad.addColorStop(1, `${p.color}0)`);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [chapterId]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-10 w-full h-full"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};
