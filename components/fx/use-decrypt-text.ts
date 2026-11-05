"use client";

import { useEffect } from "react";
import { scrambleFrame } from "@/lib/decrypt";

const DECRYPT_CHARS = "ABCDEF0123456789{}[]<>/=+*#$%&_";
const HYPER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const TICK_MS = 50;
const HYPER_MS = 800;
const DECRYPT_MIN_MS = 900;
const DECRYPT_PER_CHAR_MS = 8;
const DECRYPT_MAX_MS = 1800;
/** Passar o mouse num filho sem texto próprio ainda anima o texto de quem o envolve. */
const HOVER_LOOKUP_DEPTH = 3;

/**
 * Terminal, jogos e telas cheias ficam de fora (o modal de projeto entra pelo
 * `data-decrypt`): lá o texto muda sozinho ou precisa ser lido sem interrupção.
 */
const EXCLUDED =
  'script,style,noscript,textarea,svg,.sr-only,[role="log"],[role="dialog"]:not([data-decrypt])';

type Tracked = { original: string; written: string };
type Run = { start: number; duration: number; chars: string };

/**
 * Efeito global do Dia do Programador: cada texto decifra ao entrar na tela
 * (Decrypted Text) e embaralha de novo com o mouse em cima (Hyper Text).
 * Escreve direto nos nós de texto, então nenhum componente precisa conhecê-lo;
 * a fonte é mono, então o layout não se mexe.
 */
export function useDecryptText() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tracked = new WeakMap<Text, Tracked>();
    const textsOf = new WeakMap<Element, Text[]>();
    const active = new Map<Text, Run>();
    let timer: number | undefined;

    const tick = () => {
      const now = performance.now();
      active.forEach((run, node) => {
        const entry = tracked.get(node);
        if (!entry) return;
        // o React trocou o texto no meio do caminho (relógio, por exemplo): ele vence
        if (node.nodeValue !== entry.written) {
          entry.original = node.nodeValue ?? "";
          active.delete(node);
          return;
        }
        const progress = (now - run.start) / run.duration;
        if (progress >= 1) {
          node.nodeValue = entry.original;
          entry.written = entry.original;
          active.delete(node);
          return;
        }
        entry.written = scrambleFrame(entry.original, progress, run.chars);
        node.nodeValue = entry.written;
      });
      if (active.size === 0) {
        clearInterval(timer);
        timer = undefined;
      }
    };

    const animate = (node: Text, duration: number, chars: string) => {
      const entry = tracked.get(node);
      if (!entry || active.has(node) || !node.isConnected) return;
      entry.original = node.nodeValue ?? "";
      entry.written = entry.original;
      active.set(node, { start: performance.now(), duration, chars });
      timer ??= window.setInterval(tick, TICK_MS);
    };

    const decrypt = (node: Text) => {
      const length = node.nodeValue?.length ?? 0;
      const duration = Math.min(
        DECRYPT_MAX_MS,
        DECRYPT_MIN_MS + length * DECRYPT_PER_CHAR_MS,
      );
      animate(node, duration, DECRYPT_CHARS);
    };

    const onView = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        onView.unobserve(target);
        textsOf.get(target)?.forEach(decrypt);
      }
    });

    const register = (node: Text) => {
      const parent = node.parentElement;
      if (tracked.has(node) || !parent || !node.nodeValue?.trim()) return;
      if (parent.closest(EXCLUDED)) return;
      const value = node.nodeValue;
      tracked.set(node, { original: value, written: value });
      const siblings = textsOf.get(parent);
      if (siblings) siblings.push(node);
      else textsOf.set(parent, [node]);
      onView.observe(parent);
    };

    const scan = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return register(root as Text);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) register(walker.currentNode as Text);
    };

    // telas que entram depois (modal, Reveal, listas) também recebem o efeito
    const onAdded = new MutationObserver((mutations) => {
      for (const { addedNodes } of mutations) addedNodes.forEach(scan);
    });

    const onHover = (event: PointerEvent) => {
      let el = event.target instanceof Element ? event.target : null;
      for (let depth = 0; el && depth < HOVER_LOOKUP_DEPTH; depth++) {
        const texts = textsOf.get(el);
        if (texts) {
          texts.forEach((node) => animate(node, HYPER_MS, HYPER_CHARS));
          return;
        }
        el = el.parentElement;
      }
    };

    scan(document.body);
    onAdded.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerover", onHover);

    return () => {
      clearInterval(timer);
      onView.disconnect();
      onAdded.disconnect();
      document.removeEventListener("pointerover", onHover);
      active.forEach((_, node) => {
        const entry = tracked.get(node);
        if (entry && node.nodeValue === entry.written) node.nodeValue = entry.original;
      });
    };
  }, []);
}
