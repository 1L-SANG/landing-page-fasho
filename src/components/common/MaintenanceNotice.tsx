'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import company from '../../../content/legal/company-info.json';
import styles from './MaintenanceNotice.module.css';

/* 2026-12-23 오너 지시: 서버 점검 기간(12/23~12/25) 동안 홈 화면을 흐리게 덮고 안내한다.
 * 점검이 끝나면 page.tsx에서 이 컴포넌트를 빼면 된다. 약관 등 법적 문서 페이지는 덮지 않는다. */
const noopSubscribe = () => () => {};

export const MaintenanceNotice = () => {
  // 서버 HTML에서는 false, 브라우저에 붙은 뒤에는 true.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const { documentElement: root, body } = document;
    const prev = [root.style.overflow, body.style.overflow];
    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    // 사파리는 backdrop-filter가 3D 히어로 위에서 듣지 않아, 덮개 밖 페이지 자체를 흐린다(CSS 참고).
    root.dataset.maintenance = 'on';
    return () => {
      root.style.overflow = prev[0];
      body.style.overflow = prev[1];
      delete root.dataset.maintenance;
    };
  }, []);

  // body로 옮긴 뒤에는 덮개 밖 페이지를 키보드로도 못 누르게 하고, 안내 제목에 포커스를 둔다.
  useEffect(() => {
    if (!mounted) return;
    const overlay = overlayRef.current;
    const blocked = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== overlay && !el.inert,
    );
    blocked.forEach((el) => { el.inert = true; });
    titleRef.current?.focus({ preventScroll: true });
    return () => blocked.forEach((el) => { el.inert = false; });
  }, [mounted]);

  // 사파리(WebKit)는 3D 변형을 쓰는 히어로 요소가 같은 쌓임 안의 fixed 덮개를 뚫고 올라온다.
  // 첫 HTML에는 제자리로 그려 랜딩이 잠깐 보이는 일을 막고, 화면이 붙은 뒤 body 바로 아래로 옮긴다.
  const notice = (
    <div ref={overlayRef} className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="maintenance-title">
      <section className={styles.card}>
        <div className={styles.hanger} aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M32 18a5 5 0 1 1 5-5c0 2.6-2 3.8-5 5.5v3.5" />
            <path d="M32 22 8 40c-2.6 2-1.2 6 2 6h44c3.2 0 4.6-4 2-6L32 22Z" />
          </svg>
        </div>
        <p className={styles.badge}>서버 점검 중</p>
        <h1 id="maintenance-title" ref={titleRef} tabIndex={-1} className={styles.title}>
          잠깐 옷 갈아입는 중이에요
        </h1>
        <p className={styles.body}>더 좋은 모습으로 금방 돌아올게요.</p>
        <p className={styles.period}>
          <span>점검 기간</span>
          <strong>12월 23일 ~ 12월 25일</strong>
        </p>
        <p className={styles.contact}>
          급한 문의는 <a href={`mailto:${company.email}`}>{company.email}</a>
        </p>
      </section>
    </div>
  );

  return mounted ? createPortal(notice, document.body) : notice;
};
