import { useEffect } from 'react';
import gsap from 'gsap';

/** Small pointer-only magnetic response; touch and reduced-motion users get static controls. */
export default function MagneticButtons() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches || window.matchMedia('(pointer: coarse)').matches) return;
    const cleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLElement>('.magnetic-button').forEach((element) => {
      const xTo = gsap.quickTo(element, 'x', { duration: 0.32, ease: 'power3.out' });
      const yTo = gsap.quickTo(element, 'y', { duration: 0.32, ease: 'power3.out' });
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.12);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.12);
      };
      const leave = () => { xTo(0); yTo(0); };
      element.addEventListener('pointermove', move);
      element.addEventListener('pointerleave', leave);
      cleanups.push(() => {
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerleave', leave);
        gsap.killTweensOf(element);
      });
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
  return null;
}
