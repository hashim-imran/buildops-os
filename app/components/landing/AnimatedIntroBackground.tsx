"use client";

import { useEffect, useRef } from "react";

type Particle = {
  progress: number;
  waveIndex: number;
  speed: number;
  size: number;
  opacity: number;
};

export default function AnimatedIntroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let previousTime = 0;
    let elapsed = 0;

    let particles: Particle[] = [];

    const waveCount = 13;

    const orange = {
      main: "255,107,0",
      bright: "255,155,65",
      soft: "255,195,125",
    };

    function resizeCanvas() {
      const rect = canvas!.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      const isMobile = width < 768;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        isMobile ? 1.25 : 1.5
      );

      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = Array.from(
        { length: isMobile ? 65 : 145 },
        () => ({
          progress: Math.random(),
          waveIndex: Math.floor(Math.random() * waveCount),
          speed: 0.000015 + Math.random() * 0.000035,
          size: 0.5 + Math.random() * 1.3,
          opacity: 0.25 + Math.random() * 0.6,
        })
      );
    }

    /*
     * Original wave shape aur animation same hain.
     *
     * Sirf coordinate direction change hui hai:
     *
     * Top Left ↘ Bottom Right
     *
     * Progress barhne par X aur Y dono barhte hain.
     */
    function getWavePoint(
      progress: number,
      waveIndex: number,
      time: number
    ) {
      const x = progress * (width + 160) - 80;

      const normalizedX = x / Math.max(width, 1);

      // Diagonal direction: top-left to bottom-right
      const diagonalSlope = height * 0.55;

      const diagonalY =
        height * 0.18 + normalizedX * diagonalSlope;

      const spread =
        (waveIndex - (waveCount - 1) / 2) *
        Math.min(height * 0.028, 24);

      const waveOne =
        Math.sin(
          normalizedX * Math.PI * 2.15 -
            time * 0.00038 +
            waveIndex * 0.14
        ) *
        height *
        0.115;

      const waveTwo =
        Math.sin(
          normalizedX * Math.PI * 3.7 +
            time * 0.00022 +
            waveIndex * 0.2
        ) *
        height *
        0.035;

      const y =
        diagonalY + spread + waveOne + waveTwo;

      return { x, y };
    }

    function drawBackground() {
      const background = ctx!.createLinearGradient(
        0,
        0,
        width,
        height
      );

      background.addColorStop(0, "#1b100c");
      background.addColorStop(0.48, "#110d11");
      background.addColorStop(1, "#080b16");

      ctx!.fillStyle = background;
      ctx!.fillRect(0, 0, width, height);

      const glow = ctx!.createRadialGradient(
        width * 0.5,
        height * 0.72,
        0,
        width * 0.5,
        height * 0.72,
        width * 0.65
      );

      glow.addColorStop(0, "rgba(255,107,0,0.12)");
      glow.addColorStop(0.5, "rgba(255,107,0,0.045)");
      glow.addColorStop(1, "rgba(255,107,0,0)");

      ctx!.fillStyle = glow;
      ctx!.fillRect(0, 0, width, height);
    }

    function drawWaves(time: number) {
      const isMobile = width < 768;

      const totalSegments = isMobile ? 115 : 220;

      const dashLength = isMobile ? 0.005 : 0.0035;
      const dashGap = isMobile ? 0.004 : 0.0028;

      for (let wave = 0; wave < waveCount; wave++) {
        const distanceFromCenter = Math.abs(
          wave - (waveCount - 1) / 2
        );

        const waveOpacity =
          0.2 + (1 - distanceFromCenter / 7) * 0.45;

        const flowOffset =
          (time * 0.000025 * (1 + wave * 0.025)) % 1;

        for (let i = 0; i < totalSegments; i++) {
          const sequence = i * (dashLength + dashGap);

          const startProgress =
            ((sequence + flowOffset) % 1 + 1) % 1;

          const endProgress =
            startProgress + dashLength;

          if (endProgress > 1) continue;

          const start = getWavePoint(
            startProgress,
            wave,
            time
          );

          const end = getWavePoint(
            endProgress,
            wave,
            time
          );

          const brightness =
            0.7 +
            0.3 *
              Math.sin(
                startProgress * Math.PI * 5 -
                  time * 0.001
              );

          const opacity = Math.max(
            0.08,
            waveOpacity * brightness
          );

          ctx!.beginPath();
          ctx!.moveTo(start.x, start.y);
          ctx!.lineTo(end.x, end.y);

          ctx!.strokeStyle = `rgba(${orange.main},${opacity})`;
          ctx!.lineWidth = isMobile ? 0.9 : 1.1;
          ctx!.lineCap = "round";
          ctx!.stroke();
        }
      }
    }

    function drawParticles(time: number, delta: number) {
      for (const particle of particles) {
        particle.progress += particle.speed * delta;

        if (particle.progress > 1) {
          particle.progress -= 1;
        }

        const point = getWavePoint(
          particle.progress,
          particle.waveIndex,
          time
        );

        const shimmer =
          0.65 +
          Math.sin(
            time * 0.002 + particle.progress * 15
          ) *
            0.35;

        ctx!.beginPath();

        ctx!.arc(
          point.x,
          point.y,
          particle.size,
          0,
          Math.PI * 2
        );

        ctx!.fillStyle = `rgba(${orange.soft},${
          particle.opacity * shimmer
        })`;

        ctx!.fill();
      }
    }

    function drawAmbientParticles(time: number) {
      const count = width < 768 ? 28 : 65;

      for (let i = 0; i < count; i++) {
        const seed = i * 127.17;

        const x =
          ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1;

        const y =
          ((Math.sin(seed * 2.7) * 22578.1459) % 1 + 1) %
          1;

        const drift =
          Math.sin(time * 0.00025 + i) * 7;

        const opacity =
          0.12 +
          (Math.sin(time * 0.001 + i * 2) + 1) *
            0.12;

        ctx!.beginPath();

        ctx!.arc(
          x * width,
          y * height + drift,
          0.6,
          0,
          Math.PI * 2
        );

        ctx!.fillStyle = `rgba(${orange.bright},${opacity})`;
        ctx!.fill();
      }
    }

    function drawCenterOverlay() {
      const overlay = ctx!.createRadialGradient(
        width * 0.5,
        height * 0.39,
        0,
        width * 0.5,
        height * 0.39,
        Math.max(width * 0.52, height * 0.5)
      );

      overlay.addColorStop(0, "rgba(8,10,18,0.52)");
      overlay.addColorStop(0.5, "rgba(8,10,18,0.22)");
      overlay.addColorStop(1, "rgba(8,10,18,0)");

      ctx!.fillStyle = overlay;
      ctx!.fillRect(0, 0, width, height);
    }

    function render(time: number) {
      const delta = previousTime
        ? Math.min(time - previousTime, 40)
        : 16;

      previousTime = time;

      if (!motionPreference.matches) {
        elapsed += delta;
      }

      ctx!.clearRect(0, 0, width, height);

      drawBackground();
      drawWaves(elapsed);

      drawParticles(
        elapsed,
        motionPreference.matches ? 0 : delta
      );

      drawAmbientParticles(elapsed);
      drawCenterOverlay();

      if (!motionPreference.matches) {
        animationFrame = requestAnimationFrame(render);
      }
    }

    function startAnimation() {
      cancelAnimationFrame(animationFrame);
      previousTime = 0;

      if (document.hidden) return;

      animationFrame = requestAnimationFrame(render);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(animationFrame);
      } else {
        startAnimation();
      }
    }

    function handleResize() {
      resizeCanvas();
      startAnimation();
    }

    resizeCanvas();
    startAnimation();

    window.addEventListener("resize", handleResize);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    motionPreference.addEventListener(
      "change",
      startAnimation
    );

    return () => {
      cancelAnimationFrame(animationFrame);

      window.removeEventListener(
        "resize",
        handleResize
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      motionPreference.removeEventListener(
        "change",
        startAnimation
      );
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}