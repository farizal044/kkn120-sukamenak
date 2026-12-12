"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { Skeleton } from "@/components/ui/skeleton";

const NAVIGATION_START_EVENT = "app:navigation-start";

export function startNavigationFeedback() {
  window.dispatchEvent(new Event(NAVIGATION_START_EVENT));
}

export function NavigationFeedback() {
  const pathname = usePathname();
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    function finishNavigation() {
      pendingRef.current = false;
      setPending(false);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    function startNavigation() {
      if (pendingRef.current) return;
      pendingRef.current = true;
      setPending(true);
      timeoutRef.current = window.setTimeout(finishNavigation, 15000);
    }

    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      const destination = new URL(anchor.href);
      if (
        destination.origin !== window.location.origin ||
        destination.pathname === window.location.pathname
      ) {
        return;
      }

      if (pendingRef.current) {
        event.preventDefault();
        return;
      }

      startNavigation();
    }

    document.addEventListener("click", handleClick, true);
    window.addEventListener(NAVIGATION_START_EVENT, startNavigation);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener(NAVIGATION_START_EVENT, startNavigation);
      finishNavigation();
    };
  }, []);

  useEffect(() => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    setPending(false);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, [pathname]);

  if (!pending) return null;

  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="fixed inset-0 z-[100] min-h-screen overflow-y-auto bg-background"
    >
      <div className="h-1 w-full bg-brand-copper/15">
        <Skeleton className="h-1 w-1/3 rounded-none motion-reduce:animate-none" />
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <Skeleton className="h-5 w-28 motion-reduce:animate-none" />
        <Skeleton className="mt-4 h-10 w-2/3 max-w-xl motion-reduce:animate-none" />
        <Skeleton className="mt-3 h-5 w-1/2 max-w-md motion-reduce:animate-none" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="space-y-3 rounded-xl border p-5">
              <Skeleton className="h-5 w-24 motion-reduce:animate-none" />
              <Skeleton className="h-6 w-4/5 motion-reduce:animate-none" />
              <Skeleton className="h-4 w-full motion-reduce:animate-none" />
              <Skeleton className="h-4 w-11/12 motion-reduce:animate-none" />
              <Skeleton className="h-4 w-2/3 motion-reduce:animate-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
