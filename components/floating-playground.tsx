"use client";

import {
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Check, Copy } from "lucide-react";

import { FreakyAhh } from "@/components/freaky-ahh";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

type FloatingItemProps = {
  children: ReactNode;
  className?: string;
  initialPosition: "center" | "bottom-center";
  initialVelocity: Point;
};

const EDGE_PADDING = 8;
const MAX_THROW_SPEED = 1800;
const GRAVITY = 1800;
const WALL_BOUNCE = 0.55;
const THROW_SAMPLE_WINDOW = 160;
const FLOOR_BUMPER_MIN_SPEED = 520;
const FLOOR_BUMPER_BOOST = 0.9;
const FLOOR_CONTACT_WIDTH_RATIO = 0.32;
const FLOOR_VISUAL_INSET_RATIO = 0.05;
const SOFT_BODY_DURATION = 640;
const SOFT_BODY_MAX_EDGE_EXPANSION = 3;
const CHATGPT_PET_URL =
  "https://chatgpt.com/s/sharepet_6a6e410cda3c8191af7f4bb32f6733da";
const INSTALL_PROMPT = `Install Freaky Apple as a custom Codex v2 pet.

Download
https://freakyapple.peaceno.de/downloads/freaky-apple-codex-pet.zip

Inspect the archive and confirm it contains only pet.json and spritesheet.webp.

Install it in the current user's Codex pets directory without modifying any other pets. If a Freaky Apple pet already exists, stop and ask before replacing it. When finished, report the installed path and confirm that the manifest uses spriteVersionNumber 2.`;
const softBodyTimers = new WeakMap<HTMLElement, number>();

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

function deformControl(
  target: HTMLElement,
  contactX: number,
  impactSpeed: number,
) {
  const rect = target.getBoundingClientRect();
  const contactPoint = clamp((contactX - rect.left) / rect.width, 0.12, 0.88);
  const compression = clamp(impactSpeed / MAX_THROW_SPEED, 0.12, 0.2);
  const desiredScaleX = 1 + compression * 0.35;
  const furthestEdgeRatio = Math.max(contactPoint, 1 - contactPoint);
  const safeScaleX =
    1 +
    SOFT_BODY_MAX_EDGE_EXPANSION /
      Math.max(rect.width * furthestEdgeRatio, 1);
  const previousTimer = softBodyTimers.get(target);

  if (previousTimer) window.clearTimeout(previousTimer);
  target.style.transformOrigin = `${contactPoint * 100}% 100%`;
  target.style.setProperty(
    "--soft-body-scale-x",
    String(Math.min(desiredScaleX, safeScaleX)),
  );
  target.style.setProperty("--soft-body-scale-y", String(1 - compression));
  target.classList.remove("soft-body-impact");
  void target.offsetWidth;
  target.classList.add("soft-body-impact");
  softBodyTimers.set(
    target,
    window.setTimeout(() => {
      target.classList.remove("soft-body-impact");
      softBodyTimers.delete(target);
    }, SOFT_BODY_DURATION),
  );
}

function deformFloorControls(
  impactLeft: number,
  impactRight: number,
  impactSpeed: number,
) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  for (const control of document.querySelectorAll<HTMLElement>("[data-soft-body]")) {
    const rect = control.getBoundingClientRect();
    const overlapLeft = Math.max(impactLeft, rect.left);
    const overlapRight = Math.min(impactRight, rect.right);

    if (overlapRight > overlapLeft) {
      deformControl(control, (overlapLeft + overlapRight) / 2, impactSpeed);
    }
  }
}

function FloatingItem({
  children,
  className,
  initialPosition,
  initialVelocity,
}: FloatingItemProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<Point>({ x: 0, y: 0 });
  const velocityRef = useRef<Point>(initialVelocity);
  const grabOffsetRef = useRef<Point>({ x: 0, y: 0 });
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const pointerHistoryRef = useRef<Array<Point & { time: number }>>([]);
  const draggingRef = useRef(false);
  const draggedRef = useRef(false);
  const [ready, setReady] = useState(false);

  const getLimits = () => {
    const element = elementRef.current;
    if (!element) return { maxX: 0, maxY: 0 };
    const footerHeight =
      document.querySelector<HTMLElement>("[data-physics-footer]")?.offsetHeight ?? 0;

    return {
      maxX: Math.max(EDGE_PADDING, window.innerWidth - element.offsetWidth - EDGE_PADDING),
      maxY: Math.max(
        EDGE_PADDING,
        window.innerHeight -
          element.offsetHeight -
          footerHeight +
          element.offsetHeight * FLOOR_VISUAL_INSET_RATIO,
      ),
    };
  };

  const applyPosition = () => {
    const element = elementRef.current;
    if (!element) return;

    const { x, y } = positionRef.current;
    element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  useLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const { maxX, maxY } = getLimits();
    const x = maxX / 2;
    const y =
      initialPosition === "center"
        ? Math.max(EDGE_PADDING, maxY * 0.15)
        : Math.max(EDGE_PADDING, maxY - 40);

    positionRef.current = { x, y };
    applyPosition();
    setReady(true);
  }, [initialPosition]);

  useEffect(() => {
    let animationFrame = 0;
    let previousTime = window.performance.now();

    const animate = (time: number) => {
      const elapsed = Math.min((time - previousTime) / 1000, 0.032);
      previousTime = time;

      if (!draggingRef.current) {
        const position = positionRef.current;
        const velocity = velocityRef.current;
        const { maxX, maxY } = getLimits();
        const restingOnFloor =
          position.y >= maxY - 0.5 && Math.abs(velocity.y) < 28;

        if (restingOnFloor) {
          position.y = maxY;
          velocity.y = 0;
          velocity.x *= Math.pow(0.97, elapsed * 60);
          if (Math.abs(velocity.x) < 3) velocity.x = 0;
        } else {
          velocity.y += GRAVITY * elapsed;
          velocity.x *= Math.pow(0.999, elapsed * 60);
        }

        position.x += velocity.x * elapsed;
        position.y += velocity.y * elapsed;

        if (position.x <= EDGE_PADDING) {
          position.x = EDGE_PADDING;
          velocity.x = Math.abs(velocity.x) * WALL_BOUNCE;
        } else if (position.x >= maxX) {
          position.x = maxX;
          velocity.x = -Math.abs(velocity.x) * WALL_BOUNCE;
        }

        if (position.y <= EDGE_PADDING) {
          position.y = EDGE_PADDING;
          velocity.y = Math.abs(velocity.y) * WALL_BOUNCE;
        } else if (position.y >= maxY) {
          position.y = maxY;
          const elementWidth = elementRef.current?.offsetWidth ?? 0;
          const contactInset =
            (elementWidth * (1 - FLOOR_CONTACT_WIDTH_RATIO)) / 2;
          deformFloorControls(
            position.x + contactInset,
            position.x + elementWidth - contactInset,
            Math.abs(velocity.y),
          );
          velocity.y = -Math.min(
            MAX_THROW_SPEED,
            Math.max(
              Math.abs(velocity.y) * FLOOR_BUMPER_BOOST,
              FLOOR_BUMPER_MIN_SPEED,
            ),
          );
          velocity.x *= 0.94;
        }

        applyPosition();
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    const handleResize = () => {
      const { maxX, maxY } = getLimits();
      positionRef.current.x = clamp(positionRef.current.x, EDGE_PADDING, maxX);
      positionRef.current.y = clamp(positionRef.current.y, EDGE_PADDING, maxY);
      applyPosition();
    };

    animationFrame = window.requestAnimationFrame(animate);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    draggedRef.current = false;
    velocityRef.current = { x: 0, y: 0 };
    grabOffsetRef.current = {
      x: event.clientX - positionRef.current.x,
      y: event.clientY - positionRef.current.y,
    };
    lastPointerRef.current = {
      x: event.clientX,
      y: event.clientY,
      time: window.performance.now(),
    };
    pointerHistoryRef.current = [lastPointerRef.current];
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (event.cancelable) event.preventDefault();

    const now = window.performance.now();
    const previous = lastPointerRef.current;
    const elapsed = Math.max((now - previous.time) / 1000, 0.008);
    const { maxX, maxY } = getLimits();
    const nextX = clamp(
      event.clientX - grabOffsetRef.current.x,
      EDGE_PADDING,
      maxX,
    );
    const nextY = clamp(
      event.clientY - grabOffsetRef.current.y,
      EDGE_PADDING,
      maxY,
    );
    const deltaX = event.clientX - previous.x;
    const deltaY = event.clientY - previous.y;
    const pointerMoved = Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5;

    if (
      Math.abs(deltaX) > 2 ||
      Math.abs(deltaY) > 2
    ) {
      draggedRef.current = true;
    }

    positionRef.current = { x: nextX, y: nextY };
    if (pointerMoved) {
      velocityRef.current = {
        x: clamp(deltaX / elapsed, -MAX_THROW_SPEED, MAX_THROW_SPEED),
        y: clamp(deltaY / elapsed, -MAX_THROW_SPEED, MAX_THROW_SPEED),
      };
      lastPointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        time: now,
      };
      pointerHistoryRef.current = [
        ...pointerHistoryRef.current,
        lastPointerRef.current,
      ].filter((sample) => now - sample.time <= THROW_SAMPLE_WINDOW);
    }
    applyPosition();
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const releasedAt = window.performance.now();
    const history = pointerHistoryRef.current.filter(
      (sample) => releasedAt - sample.time <= THROW_SAMPLE_WINDOW,
    );
    const first = history[0];
    const last = history[history.length - 1];

    if (first && last && first !== last && releasedAt - last.time < 120) {
      const elapsed = Math.max((last.time - first.time) / 1000, 0.016);
      velocityRef.current = {
        x: clamp((last.x - first.x) / elapsed, -MAX_THROW_SPEED, MAX_THROW_SPEED),
        y: clamp((last.y - first.y) / elapsed, -MAX_THROW_SPEED, MAX_THROW_SPEED),
      };
    } else {
      velocityRef.current = { x: 0, y: 0 };
    }

    draggingRef.current = false;
    pointerHistoryRef.current = [];
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div
      className={cn(
        "fixed left-0 top-0 z-50 cursor-grab touch-none select-none active:cursor-grabbing",
        !ready && "opacity-0",
        className,
      )}
      onClickCapture={(event) => {
        if (draggedRef.current) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onPointerCancel={handlePointerUp}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      ref={elementRef}
    >
      {children}
    </div>
  );
}

export function FloatingPlayground() {
  const [copied, setCopied] = useState(false);
  const [hasCopyInteraction, setHasCopyInteraction] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    },
    [],
  );

  const copyInstallPrompt = async () => {
    await navigator.clipboard.writeText(INSTALL_PROMPT);
    setHasCopyInteraction(true);
    setCopied(true);
    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <FloatingItem
        initialPosition="center"
        initialVelocity={{ x: 0, y: 0 }}
      >
        <FreakyAhh />
      </FloatingItem>

      <footer
        className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-2 gap-2 px-2 pb-2"
        data-physics-footer
      >
        <a
          className={cn(
            buttonVariants({
              className: "h-full w-full rounded-full text-xs",
              size: "lg",
              variant: "secondary",
            }),
          )}
          data-soft-body
          draggable={false}
          href={CHATGPT_PET_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          Adopt in ChatGPT
          <span aria-hidden="true" className="text-base leading-none">
            ↗
          </span>
        </a>
        <button
          aria-label="Adopt in Codex"
          className={cn(
            buttonVariants({
              className: "h-full w-full overflow-hidden rounded-full text-xs",
              size: "lg",
            }),
          )}
          data-soft-body
          onClick={copyInstallPrompt}
          type="button"
        >
          <span
            className="relative grid"
            style={{
              clipPath: "inset(0 -1.5rem)",
              marginBlock: "-0.5rem",
              maskImage:
                "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
              paddingBlock: "0.5rem",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
            }}
          >
            {!hasCopyInteraction ? (
              <span className="col-start-1 row-start-1 inline-flex items-center justify-center gap-2">
                Adopt in Codex
                <Copy />
              </span>
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="copy-label-out col-start-1 row-start-1 inline-flex items-center justify-center gap-2"
                  key={`copy-label-out-${copied ? "copy" : "copied"}`}
                >
                  {copied ? (
                    <>
                      Adopt in Codex
                      <Copy />
                    </>
                  ) : (
                    <>
                      Prompt copied
                      <Check />
                    </>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="copy-label-in col-start-1 row-start-1 inline-flex items-center justify-center gap-2"
                  key={`copy-label-in-${copied ? "copied" : "copy"}`}
                >
                  {copied ? (
                    <>
                      Prompt copied
                      <Check />
                    </>
                  ) : (
                    <>
                      Adopt in Codex
                      <Copy />
                    </>
                  )}
                </span>
              </>
            )}
          </span>
          <span aria-live="polite" className="sr-only">
            {copied ? "Prompt copied" : ""}
          </span>
        </button>
      </footer>
    </>
  );
}
