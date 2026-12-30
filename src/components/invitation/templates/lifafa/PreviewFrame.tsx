'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Dispatch on `window` with `detail` set to a section id to scroll every preview there. */
export const PREVIEW_GOTO_EVENT = 'lifafa:goto';

export type Goto = { id: string } | null;

/** The part of the page the preview may fill: its scroll box, or the browser window. */
function availableHeight(frame: HTMLElement): number {
  for (let el = frame.parentElement; el && el !== document.body; el = el.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200) return el.clientHeight;
  }
  return window.innerHeight - 60;
}

/**
 * Shows its children as a page of their own, inside an iframe on the same site.
 * Screen units, scrolling and phone layouts then follow the size of the preview.
 */
export default function PreviewFrame({ children }: { children: (gotoId: Goto) => ReactNode }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState(640);
  const [gotoId, setGotoId] = useState<Goto>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const doc = frame?.contentDocument;
    if (!frame || !doc) return undefined;

    doc.open();
    doc.write(
      '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width"></head><body></body></html>',
    );
    doc.close();
    doc.documentElement.lang = 'en';
    doc.documentElement.className = document.documentElement.className;
    doc.body.className = document.body.className;
    doc.body.style.margin = '0';

    const copied = new Map<Node, Node>();
    const copyStyles = () => {
      document.head.querySelectorAll('link[rel="stylesheet"], style').forEach((node) => {
        const old = copied.get(node);
        if (old && old.textContent === node.textContent) return;
        const copy = doc.importNode(node, true);
        if (old) doc.head.replaceChild(copy, old);
        else doc.head.appendChild(copy);
        copied.set(node, copy);
      });
    };
    copyStyles();
    const headWatcher = new MutationObserver(copyStyles);
    headWatcher.observe(document.head, { childList: true });

    const resize = () => setHeight(availableHeight(frame));
    resize();
    window.addEventListener('resize', resize);
    const onGoto = (event: Event) => setGotoId({ id: (event as CustomEvent<string>).detail });
    window.addEventListener(PREVIEW_GOTO_EVENT, onGoto);

    // Wait for the stylesheets, because the page measures itself when it starts.
    let cancelled = false;
    const links = Array.from(doc.head.querySelectorAll('link')).map((link) =>
      link.sheet
        ? null
        : new Promise((done) => {
            link.addEventListener('load', done);
            link.addEventListener('error', done);
            setTimeout(done, 3000);
          }),
    );
    Promise.all(links).then(() => !cancelled && setMount(doc.body));

    return () => {
      cancelled = true;
      headWatcher.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener(PREVIEW_GOTO_EVENT, onGoto);
      setMount(null);
    };
  }, []);

  return (
    <>
      <iframe
        ref={frameRef}
        title="Lifafa invitation preview"
        allow="autoplay"
        style={{ display: 'block', width: '100%', height, border: 0, background: '#4b0b1c' }}
      />
      {mount && createPortal(children(gotoId), mount)}
    </>
  );
}
