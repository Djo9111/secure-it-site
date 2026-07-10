import { useEffect, useRef } from "react";

// Effet reseau: points relies par des lignes fines, reaction a la souris.
// Purement decoratif, aria-hidden, et desactive si l'utilisateur refuse le mouvement.
export default function NetworkCanvas() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        const CONFIG = {
            density: 0.00008,
            maxNodes: 90,
            minNodes: 22,
            linkDist: 140,
            mouseDist: 180,
            speed: 0.25,
        };

        let width = 0;
        let height = 0;
        let nodes = [];
        let mouse = { x: -9999, y: -9999 };
        let rafId = 0;

        function initNodes() {
            const target = Math.max(
                CONFIG.minNodes,
                Math.min(CONFIG.maxNodes, Math.floor(width * height * CONFIG.density))
            );
            nodes = [];
            for (let i = 0; i < target; i++) {
                nodes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * CONFIG.speed,
                    vy: (Math.random() - 0.5) * CONFIG.speed,
                    accent: Math.random() < 0.12,
                });
            }
        }

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            initNodes();
        }

        function draw() {
            ctx.clearRect(0, 0, width, height);
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;

                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const dx = n.x - m.x;
                    const dy = n.y - m.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < CONFIG.linkDist) {
                        const alpha = (1 - dist / CONFIG.linkDist) * 0.18;
                        ctx.strokeStyle = "rgba(255,255,255," + alpha + ")";
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.stroke();
                    }
                }

                const mdx = n.x - mouse.x;
                const mdy = n.y - mouse.y;
                const mdist = Math.hypot(mdx, mdy);
                if (mdist < CONFIG.mouseDist) {
                    const alpha = (1 - mdist / CONFIG.mouseDist) * 0.5;
                    ctx.strokeStyle = "rgba(193,18,31," + alpha + ")";
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }

            for (const n of nodes) {
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.accent ? 2.4 : 1.6, 0, Math.PI * 2);
                ctx.fillStyle = n.accent
                    ? "rgba(193,18,31,0.9)"
                    : "rgba(255,255,255,0.55)";
                ctx.fill();
            }
        }

        function loop() {
            draw();
            rafId = requestAnimationFrame(loop);
        }

        function onMouseMove(e) {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        }
        function onMouseLeave() {
            mouse.x = -9999;
            mouse.y = -9999;
        }

        resize();
        window.addEventListener("resize", resize);
        window.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseleave", onMouseLeave);

        if (prefersReduced) {
            draw();
        } else {
            loop();
        }

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseleave", onMouseLeave);
        };
    }, []);

    return (
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
    );
}