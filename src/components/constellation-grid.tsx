import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface ConstellationGridProps {
  /** Additional class names for the fixed background container */
  className?: string;
  /** Overall visibility multiplier (0.25 - 1.0). Use lower values on dense dashboard/notes screens. */
  intensity?: number;
  /** Desktop grid node spacing in CSS pixels (original spec: ~55px) */
  spacing?: number;
  /** Maximum distance in CSS pixels to draw connecting lines (original spec: ~75px) */
  connectionDistance?: number;
  /** Toggle dark radial/linear vignette overlay for foreground legibility */
  withVignette?: boolean;
}

interface GridNode {
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  row: number;
  col: number;
  highlight: number;
  radarPhase: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  alpha: number;
}

interface PointerState {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  speed: number;
  active: boolean;
  lastWaveTime: number;
}

// Calibrated physics & visual constants preserving all 15 original behaviors
const ACCENT_RGB = "182, 255, 0"; // Neon Green (#B6FF00)
const BASE_LINE_RGB = "38, 38, 38"; // Subtle border tone (#262626)
const INTERACTION_RADIUS = 165;
const SPRING_STIFFNESS = 0.068;
const VELOCITY_DAMPING = 0.88;
const SHOCKWAVE_SPEED_THRESHOLD = 14;
const SHOCKWAVE_COOLDOWN_MS = 95;
const RADAR_MAX_RADIUS = 28;

export const ConstellationGrid: React.FC<ConstellationGridProps> = ({
  className,
  intensity = 0.9,
  spacing = 55,
  connectionDistance = 75,
  withVignette = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef({ intensity, spacing, connectionDistance });

  configRef.current = { intensity, spacing, connectionDistance };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;
    let isMobile = width < 768;

    let nodes: GridNode[] = [];
    let shockwaves: Shockwave[] = [];
    let animationFrameId: number | null = null;
    let lastTimestamp = performance.now();

    const pointer: PointerState = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
      lastWaveTime: 0,
    };

    const buildGrid = () => {
      const baseSpacing = configRef.current.spacing;
      const effectiveSpacing = isMobile
        ? Math.max(baseSpacing, 68)
        : baseSpacing;

      const cols = Math.ceil(width / effectiveSpacing) + 2;
      const rows = Math.ceil(height / effectiveSpacing) + 2;
      const offsetX = (width - (cols - 1) * effectiveSpacing) * 0.5;
      const offsetY = (height - (rows - 1) * effectiveSpacing) * 0.5;

      const nextNodes: GridNode[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ax = offsetX + c * effectiveSpacing;
          const ay = offsetY + r * effectiveSpacing;
          nextNodes.push({
            anchorX: ax,
            anchorY: ay,
            x: ax,
            y: ay,
            vx: 0,
            vy: 0,
            phase: r * 0.48 + c * 0.63,
            row: r,
            col: c,
            highlight: 0,
            radarPhase: ((r * 7 + c * 13) % 100) / 100,
          });
        }
      }
      nodes = nextNodes;
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Reset transform explicitly to prevent cumulative context scaling on resize
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildGrid();

      if (prefersReducedMotion) {
        drawFrame(performance.now(), 0, true);
      }
    };

    const handlePointerMove = (clientX: number, clientY: number) => {
      if (!pointer.active) {
        pointer.prevX = clientX;
        pointer.prevY = clientY;
        pointer.x = clientX;
        pointer.y = clientY;
        pointer.active = true;
        return;
      }

      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = clientX;
      pointer.y = clientY;

      const dx = pointer.x - pointer.prevX;
      const dy = pointer.y - pointer.prevY;
      pointer.vx = pointer.vx * 0.45 + dx * 0.55;
      pointer.vy = pointer.vy * 0.45 + dy * 0.55;
      pointer.speed = Math.hypot(pointer.vx, pointer.vy);

      const now = performance.now();
      if (
        !prefersReducedMotion &&
        pointer.speed >= SHOCKWAVE_SPEED_THRESHOLD &&
        now - pointer.lastWaveTime >= SHOCKWAVE_COOLDOWN_MS
      ) {
        const normalizedSpeed = Math.min(pointer.speed / 48, 1.8);
        shockwaves.push({
          x: pointer.x,
          y: pointer.y,
          radius: 8,
          maxRadius: 150 + normalizedSpeed * 95,
          strength: 1.8 + normalizedSpeed * 2.6,
          alpha: 0.48,
        });
        if (shockwaves.length > 6) {
          shockwaves.shift();
        }
        pointer.lastWaveTime = now;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      handlePointerMove(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.speed = 0;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const drawFrame = (now: number, dt: number, staticOnly = false) => {
      const { intensity: alphaScale, connectionDistance: connDist } =
        configRef.current;
      const effectiveConnDist = isMobile ? Math.max(connDist, 82) : connDist;
      const connDistSq = effectiveConnDist * effectiveConnDist;
      const timeSec = now * 0.001;
      const dtFactor = Math.min(dt * 60, 2.5);

      ctx.clearRect(0, 0, width, height);

      // Decay pointer velocity smoothly when cursor pauses
      if (!staticOnly) {
        const speedDecay = Math.pow(0.86, dtFactor);
        pointer.vx *= speedDecay;
        pointer.vy *= speedDecay;
        pointer.speed = Math.hypot(pointer.vx, pointer.vy);
      }

      // Advance shockwaves
      if (!staticOnly && shockwaves.length > 0) {
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const wave = shockwaves[i];
          wave.radius += 5.4 * dtFactor;
          const progress = wave.radius / wave.maxRadius;
          wave.alpha = Math.max(0, (1 - progress) * 0.42);
          if (wave.radius >= wave.maxRadius) {
            shockwaves.splice(i, 1);
          }
        }
      }

      // Update node spring-mass physics & cursor interactions
      const nearbyRadarCandidates: Array<{ node: GridNode; dist: number }> = [];

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        if (!staticOnly) {
          // 1) Gentle cursor-proximity repulsion + velocity wake
          let targetHighlight = 0;
          if (pointer.active) {
            const dx = node.x - pointer.x;
            const dy = node.y - pointer.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < INTERACTION_RADIUS * INTERACTION_RADIUS) {
              const dist = Math.sqrt(distSq) || 0.001;
              const falloff = 1 - dist / INTERACTION_RADIUS;
              targetHighlight = falloff;

              const nx = dx / dist;
              const ny = dy / dist;

              // Base cursor push + velocity-amplified shockwave repulsion
              const speedBoost = 1 + Math.min(pointer.speed * 0.09, 2.5);
              const force = falloff * falloff * 0.85 * speedBoost * dtFactor;
              node.vx += nx * force + pointer.vx * falloff * 0.035 * dtFactor;
              node.vy += ny * force + pointer.vy * falloff * 0.035 * dtFactor;

              if (dist < 115) {
                nearbyRadarCandidates.push({ node, dist });
              }
            }
          }

          // 2) Expanding shockwave rings impulse
          for (let w = 0; w < shockwaves.length; w++) {
            const wave = shockwaves[w];
            const dx = node.x - wave.x;
            const dy = node.y - wave.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const band = 26;
            const delta = Math.abs(dist - wave.radius);

            if (delta < band) {
              const ringFactor = (1 - delta / band) * (1 - wave.radius / wave.maxRadius);
              const impulse = wave.strength * ringFactor * 0.42 * dtFactor;
              node.vx += (dx / dist) * impulse;
              node.vy += (dy / dist) * impulse;
              targetHighlight = Math.max(targetHighlight, ringFactor * 0.85);
            }
          }

          // 3) Spring-mass restoring force back to original anchor
          const restoreX = (node.anchorX - node.x) * SPRING_STIFFNESS * dtFactor;
          const restoreY = (node.anchorY - node.y) * SPRING_STIFFNESS * dtFactor;
          node.vx += restoreX;
          node.vy += restoreY;

          // 4) Smooth damping
          const damping = Math.pow(VELOCITY_DAMPING, dtFactor);
          node.vx *= damping;
          node.vy *= damping;

          node.x += node.vx * dtFactor;
          node.y += node.vy * dtFactor;

          // Smooth highlight interpolation
          const displacement = Math.hypot(
            node.x - node.anchorX,
            node.y - node.anchorY
          );
          const motionGlow = Math.min(displacement / 24, 0.75);
          const desiredHighlight = Math.max(targetHighlight, motionGlow);
          node.highlight += (desiredHighlight - node.highlight) * 0.16 * dtFactor;
        }
      }

      // Draw thin connecting lines between nearby nodes (~75px threshold)
      ctx.lineWidth = 0.85;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          // Quick bounding box cull before squared distance
          const dx = a.x - b.x;
          if (dx > effectiveConnDist || dx < -effectiveConnDist) continue;
          const dy = a.y - b.y;
          if (dy > effectiveConnDist || dy < -effectiveConnDist) continue;

          const distSq = dx * dx + dy * dy;
          if (distSq <= connDistSq) {
            const dist = Math.sqrt(distSq);
            const proxAlpha = 1 - dist / effectiveConnDist;
            const activeGlow = Math.max(a.highlight, b.highlight);

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);

            if (activeGlow > 0.08) {
              const lineAlpha =
                Math.min(0.62, 0.14 + activeGlow * 0.46) * proxAlpha * alphaScale;
              ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${lineAlpha.toFixed(3)})`;
            } else {
              const baseAlpha = (0.34 * proxAlpha + 0.06) * alphaScale;
              ctx.strokeStyle = `rgba(${BASE_LINE_RGB}, ${baseAlpha.toFixed(3)})`;
            }
            ctx.stroke();
          }
        }
      }

      // Draw expanding shockwave rings
      if (!staticOnly) {
        for (let w = 0; w < shockwaves.length; w++) {
          const wave = shockwaves[w];
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${(wave.alpha * alphaScale).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }

      // Draw pulsating & highlighted nodes
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const pulse = staticOnly
          ? 0.5
          : 0.5 + 0.5 * Math.sin(timeSec * 2.2 + node.phase);

        const radius = 1.15 + pulse * 0.55 + node.highlight * 1.85;
        const baseAlpha = (0.2 + pulse * 0.16) * alphaScale;
        const activeAlpha = Math.min(0.95, baseAlpha + node.highlight * 0.72 * alphaScale);

        if (node.highlight > 0.14) {
          // Soft halo around highlighted nodes
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 3.8 * node.highlight, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ACCENT_RGB}, ${(node.highlight * 0.18 * alphaScale).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          node.highlight > 0.08
            ? `rgba(${ACCENT_RGB}, ${activeAlpha.toFixed(3)})`
            : `rgba(161, 161, 170, ${(baseAlpha * 0.85).toFixed(3)})`;
        ctx.fill();
      }

      // Draw animated radar rings around closest nearby nodes
      if (!staticOnly && pointer.active && nearbyRadarCandidates.length > 0) {
        nearbyRadarCandidates.sort((a, b) => a.dist - b.dist);
        const maxRadarNodes = isMobile ? 2 : 3;

        for (let k = 0; k < Math.min(maxRadarNodes, nearbyRadarCandidates.length); k++) {
          const { node, dist } = nearbyRadarCandidates[k];
          const proximity = 1 - dist / 115;
          const cycle = (timeSec * 0.75 + node.radarPhase) % 1;
          const ringRadius = 4 + cycle * RADAR_MAX_RADIUS;
          const ringAlpha = (1 - cycle) * proximity * 0.55 * alphaScale;

          ctx.beginPath();
          ctx.arc(node.x, node.y, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${ringAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Secondary inner echo ring on the closest locked node
          if (k === 0) {
            const innerCycle = (cycle + 0.45) % 1;
            const innerRadius = 3 + innerCycle * (RADAR_MAX_RADIUS * 0.72);
            const innerAlpha = (1 - innerCycle) * proximity * 0.35 * alphaScale;
            ctx.beginPath();
            ctx.arc(node.x, node.y, innerRadius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${innerAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      // Draw hexadecimal coordinate labels near the cursor
      if (!staticOnly && pointer.active && !isMobile) {
        const hexX = Math.max(0, Math.round(pointer.x))
          .toString(16)
          .toUpperCase()
          .padStart(4, "0");
        const hexY = Math.max(0, Math.round(pointer.y))
          .toString(16)
          .toUpperCase()
          .padStart(4, "0");

        const label = `0x${hexX} : 0x${hexY}`;
        const labelX = Math.min(pointer.x + 16, width - 132);
        const labelY = Math.max(pointer.y - 14, 22);

        ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = "middle";

        // Subtle dark pill backing for crisp legibility
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = `rgba(5, 5, 5, ${(0.62 * alphaScale).toFixed(3)})`;
        ctx.fillRect(labelX - 5, labelY - 9, textWidth + 10, 18);

        ctx.strokeStyle = `rgba(${ACCENT_RGB}, ${(0.24 * alphaScale).toFixed(3)})`;
        ctx.lineWidth = 0.75;
        ctx.strokeRect(labelX - 5, labelY - 9, textWidth + 10, 18);

        ctx.fillStyle = `rgba(${ACCENT_RGB}, ${(0.82 * alphaScale).toFixed(3)})`;
        ctx.fillText(label, labelX, labelY);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      drawFrame(now, dt, false);
      animationFrameId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (prefersReducedMotion) {
        drawFrame(performance.now(), 0, true);
      } else {
        lastTimestamp = performance.now();
        animationFrameId = window.requestAnimationFrame(loop);
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      shockwaves = [];
      startLoop();
    };

    resizeCanvas();
    startLoop();

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "fixed inset-0 z-0 overflow-hidden pointer-events-none select-none",
        className
      )}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {withVignette && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(5, 5, 5, 0.12) 0%, rgba(5, 5, 5, 0.58) 68%, rgba(5, 5, 5, 0.88) 100%)",
          }}
        />
      )}
    </div>
  );
};

export default ConstellationGrid;

