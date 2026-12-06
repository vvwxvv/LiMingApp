"use client";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle } from "lucide-react";
import { expandPattern, PATTERN_MIN_POINTS } from "@/lib/patternNormalize.mjs";
import useFont from "@/hooks/useFont";

// Copy for this lock lives here: one component, one place to edit.
const lockI18n = {
  en: {
    title: "PATTERN AUTHENTICATION TO UNLOCK",
    tip: "Connect minimum 6 points",
    clear: "CLEAR",
    unlock: "UNLOCK",
    incorrect: "INCORRECT PATTERN",
    success: "ACCESS GRANTED",
    tooMany: "TOO MANY ATTEMPTS - TRY AGAIN LATER",
    tooShort: "MINIMUM 6 POINTS REQUIRED",
  },
  cn: {
    title: "图案认证解锁",
    tip: "至少连接 6 个点",
    clear: "清除",
    unlock: "解锁",
    incorrect: "图案错误",
    success: "访问已授权",
    tooMany: "尝试次数过多，请稍后再试",
    tooShort: "至少需要 6 个点",
  },
};

// Canvas geometry — kept here so this component is one self-contained file.
const toCanvasCoords = (canvas, clientX, clientY, size) => { if (!canvas) return null; const r = canvas.getBoundingClientRect(); return { x: (clientX - r.left) * (size / r.width), y: (clientY - r.top) * (size / r.height) }; };
const findPointAt = (points, coords, radius) => (coords ? points.find((p) => Math.hypot(coords.x - p.x, coords.y - p.y) <= radius) || null : null);

export default function PatternLock({ onSuccess }) {
  const canvasRef = useRef(null);
  const [selected, setSelected] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoint, setCur] = useState(null);
  const [alertConfig, setAlertConfig] = useState({ open: false, severity: "error", message: "" });
  const [isValidating, setIsValidating] = useState(false);
  const [isCn] = useState(false);
  const [mounted, setMounted] = useState(false);

  const t = lockI18n[isCn ? "cn" : "en"];
  const { contentFontFamily, contentTitleFontFamily, buttonFontFamily } = useFont();
  // Theme — everything (bg, text, strokes, buttons) follows light/dark.

  const POINT_RADIUS = 22, ACTIVE_POINT_RADIUS = 6;
  const LINE_WIDTH = 2.5;
  const CANVAS_SIZE = 320, GRID_SIZE = 3;
  const POINT_SPACING = CANVAS_SIZE / (GRID_SIZE + 1);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration flag (client-only, runs once)
    setMounted(true);
  }, []);

  const points = React.useMemo(() => {
    const arr = [];
    let id = 1;
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        arr.push({ x: POINT_SPACING * (col + 1), y: POINT_SPACING * (row + 1), id: id++ });
      }
    }
    return arr;
  }, [POINT_SPACING]);

  /* ----------  canvas render (theme-coloured) ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Canvas is not CSS: "var(--color-fg)" is an invalid colour and the context
    // keeps its previous fill/stroke value, which turned every idle dot black.
    // Resolve the tokens to real colours first, and fall back to ink on paper.
    const rootStyles = getComputedStyle(document.documentElement);
    const token = (name, fallback) => {
      const value = rootStyles.getPropertyValue(name).trim();
      return value || fallback;
    };
    const stroke = token("--color-fg", "#0a0a0a");
    const bg = token("--color-bg", "#ffffff");

    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    /* lines */
    if (selected.length) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = LINE_WIDTH;
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
      ctx.beginPath();
      selected.forEach((id, i) => {
        const p = points.find((v) => v.id === id);
        if (p) {
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
      });
      if (isDrawing && currentPoint) ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();
    }

    /* points */
    points.forEach((p) => {
      const active = selected.includes(p.id);

      // Outer square (Bauhaus style)
      const squareSize = POINT_RADIUS * 1.6;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(p.x - squareSize / 2, p.y - squareSize / 2, squareSize, squareSize);

      // Inner circle
      ctx.beginPath();
      ctx.arc(p.x, p.y, POINT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = active ? stroke : bg;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (active) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, ACTIVE_POINT_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();
      }
    });
  }, [selected, currentPoint, isDrawing, points]);

  /* ----------  coordinate helpers ---------- */
  const getCanvasCoordinates = (clientX, clientY) => toCanvasCoords(canvasRef.current, clientX, clientY, CANVAS_SIZE);
  const getPoint = (clientX, clientY) => findPointAt(points, getCanvasCoordinates(clientX, clientY), POINT_RADIUS + 5);

  /* ----------  validation ---------- */
  const validateAndHandlePattern = async (pattern) => {
    if (isValidating) return;
    // A drag over an untouched point counts it (Android behaviour).
    const canonical = expandPattern(pattern);
    if (canonical.length < PATTERN_MIN_POINTS) {
      setAlertConfig({ open: true, severity: "warning", message: t.tooShort });
      setTimeout(() => {
        setSelected([]);
        setAlertConfig({ open: false, severity: "error", message: "" });
      }, 2000);
      return;
    }

    setIsValidating(true);
    let result = { success: false };
    try {
      result = (await onSuccess?.(canonical)) || { success: true };
    } catch {
      result = { success: false };
    }

    if (result.success !== false) {
      setAlertConfig({ open: true, severity: "success", message: t.success });
      setTimeout(() => {
        setAlertConfig({ open: false, severity: "error", message: "" });
        setIsValidating(false);
      }, 1200);
    } else {
      setAlertConfig({
        open: true,
        severity: "error",
        message: result.status === 429 ? t.tooMany : t.incorrect,
      });
      setTimeout(() => {
        setSelected([]);
        setAlertConfig({ open: false, severity: "error", message: "" });
        setIsValidating(false);
      }, 2000);
    }
  };

  /* ----------  event handlers ---------- */
  const handleStart = (clientX, clientY) => {
    if (isValidating) return;
    setIsDrawing(true);
    const p = getPoint(clientX, clientY);
    if (p) setSelected([p.id]);
  };

  const handleMove = (clientX, clientY) => {
    if (!isDrawing || isValidating) return;
    const coords = getCanvasCoordinates(clientX, clientY);
    if (coords) setCur(coords);
    const p = getPoint(clientX, clientY);
    if (p && !selected.includes(p.id)) setSelected((s) => [...s, p.id]);
  };

  const handleEnd = () => {
    if (!isDrawing || isValidating) return;
    setIsDrawing(false);
    setCur(null);
    if (selected.length) validateAndHandlePattern(selected);
  };

  const handleMouseDown = (e) => handleStart(e.clientX, e.clientY);
  const handleMouseMove = (e) => handleMove(e.clientX, e.clientY);
  const handleMouseUp = () => handleEnd();
  const handleTouchStart = (e) => {
    e.preventDefault();
    const t = e.touches[0];
    handleStart(t.clientX, t.clientY);
  };
  const handleTouchMove = (e) => {
    e.preventDefault();
    const t = e.touches[0];
    handleMove(t.clientX, t.clientY);
  };
  const handleTouchEnd = (e) => {
    e.preventDefault();
    handleEnd();
  };

  const handleClear = () => {
    if (isValidating) return;
    setSelected([]);
    setAlertConfig({ open: false, severity: "error", message: "" });
  };

  /* ----------  animation variants ---------- */
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  };
  const headerVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
  };

  // Theme-driven colours for the DOM chrome.
  const text = "var(--color-fg)";
  const bg = "var(--color-bg)";
  const shadow = (dx) => `${dx}px ${dx}px 0px 0px ${text}`;

  /* ----------  render ---------- */
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: bg, color: text }}
    >
      <motion.div
        initial="hidden"
        animate={mounted ? "visible" : "hidden"}
        variants={containerVariants}
        className="w-full max-w-sm"
      >
        {/* Alert */}
        <AnimatePresence mode="wait">
          {alertConfig.open && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                initial={{ x: -20 }}
                animate={{ x: 0 }}
                exit={{ x: 20 }}
                transition={{ duration: 0.3 }}
                className="border-4 p-4 flex items-center justify-center gap-3 font-bold tracking-wider text-sm"
                style={{ backgroundColor: bg, color: text, borderColor: text }}
              >
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  {alertConfig.severity === "success" ? <CheckCircle size={24} /> : <XCircle size={24} />}
                </motion.div>
                <span style={{ fontFamily: contentFontFamily }}>{alertConfig.message}</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Canvas */}
        <motion.div variants={itemVariants} className="mb-6">
          <motion.div whileHover={{ scale: 1.01 }} transition={{ duration: 0.3 }} className="relative">
            {/* Header */}
            <motion.div variants={headerVariants} className="mb-6 text-center">
              <motion.h1
                variants={itemVariants}
                className="text-sm font-bold tracking-wide mb-1"
                style={{
                  fontFamily: contentTitleFontFamily,
                  letterSpacing: "0.05em",
                  fontSize: "var(--font-size-base)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  color: text,
                }}
              >
                {t.title}
              </motion.h1>
            </motion.div>
            <canvas
              ref={canvasRef}
              className="cursor-pointer touch-none w-full"
              style={{
                aspectRatio: "1/1",
                border: `4px solid ${text}`,
                backgroundColor: bg,
                boxShadow: shadow(6),
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            />
          </motion.div>
        </motion.div>

        {/* Buttons */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
          <motion.button
            onClick={handleClear}
            disabled={isValidating}
            whileHover={{ scale: isValidating ? 1 : 1.02, x: -2, y: -2 }}
            whileTap={{ scale: isValidating ? 1 : 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative py-3 border-4 font-bold tracking-wider text-sm transition-all disabled:opacity-30"
            style={{
              fontFamily: buttonFontFamily,
              backgroundColor: bg,
              color: text,
              borderColor: text,
              boxShadow: shadow(4),
            }}
          >
            {t.clear}
          </motion.button>

          <motion.button
            onClick={() => validateAndHandlePattern(selected)}
            disabled={expandPattern(selected).length < PATTERN_MIN_POINTS || isValidating}
            whileHover={{
              scale: selected.length >= 4 && !isValidating ? 1.02 : 1,
              x: selected.length >= 4 && !isValidating ? -2 : 0,
              y: selected.length >= 4 && !isValidating ? -2 : 0,
            }}
            whileTap={{ scale: selected.length >= 4 && !isValidating ? 0.98 : 1 }}
            transition={{ duration: 0.2 }}
            className="relative py-3 border-4 font-bold tracking-wider text-sm transition-all"
            style={{
              fontFamily: buttonFontFamily,
              borderColor: text,
              // Never a black fill in light mode: the enabled state is white
              // with a black border (the disabled state just fades out).
              backgroundColor: bg,
              color: text,
              ...(selected.length >= 4 && !isValidating ? { boxShadow: shadow(4) } : { opacity: 0.3, cursor: "not-allowed" }),
            }}
          >
            {t.unlock}
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}
