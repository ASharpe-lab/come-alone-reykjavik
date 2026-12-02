"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Dropdown.module.css";

function placeMenu(trigger: HTMLButtonElement, menu: HTMLDivElement, preferredWidth: number, anchored: boolean) {
  const bounds = trigger.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  if (bounds.bottom <= 0 || bounds.top >= clientHeight || bounds.right <= 0 || bounds.left >= clientWidth) return false;

  const width = Math.min(preferredWidth, clientWidth - 16);
  const left = Math.min(Math.max(bounds.right - width, 8), clientWidth - width - 8);
  const top = bounds.bottom + 4;
  menu.style.width = `${width}px`;
  menu.style.left = `${anchored ? left - bounds.left : left}px`;
  const fitsBelow = clientHeight - top >= menu.offsetHeight;
  const anchorOffset = "calc(100% + 4px)";
  const topOffset = anchored ? anchorOffset : `${top}px`;
  const bottomOffset = anchored ? anchorOffset : `${clientHeight - bounds.top + 4}px`;
  menu.style.top = fitsBelow ? topOffset : "";
  menu.style.bottom = fitsBelow ? "" : bottomOffset;
  return true;
}

export default function Dropdown({ label, triggerClassName, triggerContent, menuWidth = 132, anchored = false, disabled, children }: {
  label: string;
  triggerClassName: string;
  triggerContent: ReactNode;
  menuWidth?: number;
  anchored?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const button = trigger.current;
    const panel = menu.current;
    if (!open || !button || !panel) return;

    const followTrigger = () => {
      if (!placeMenu(button, panel, menuWidth, anchored)) setOpen(false);
    };

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !group.current?.contains(event.target)) setOpen(false);
    }

    placeMenu(button, panel, menuWidth, anchored);
    panel.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
    window.addEventListener("pointerdown", dismissOutside);
    window.addEventListener("resize", followTrigger);
    window.addEventListener("scroll", followTrigger, true);
    return () => {
      window.removeEventListener("pointerdown", dismissOutside);
      window.removeEventListener("resize", followTrigger);
      window.removeEventListener("scroll", followTrigger, true);
    };
  }, [anchored, menuWidth, open]);

  function closeMenu() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function toggleMenu() {
    if (open) closeMenu();
    else setOpen(true);
  }

  return (
    <div
      className={anchored ? `${styles.dropdown} ${styles.anchored}` : styles.dropdown}
      ref={group}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          closeMenu();
        }
      }}
    >
      <button
        className={triggerClassName}
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        disabled={disabled}
        onClick={toggleMenu}
      >
        {triggerContent}
      </button>
      <div
        className={styles.menu}
        id={id}
        ref={menu}
        hidden={!open}
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("button:not(:disabled)")) closeMenu();
        }}
      >
        {children}
      </div>
    </div>
  );
}
