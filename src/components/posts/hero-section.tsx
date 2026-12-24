'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { APP_URL } from '@/lib/app-url';
import { handleAppLinkClick, handleAppLinkKeyDown } from '@/lib/landing-handoff';
import styles from './hero-section.module.css';

// 가운데는 마크가 작은 teenz를 두고 양옆 로고 아래에 깐다. 글자가 원 끝까지 차는 EKO·O.A.C.는 가려지지 않는다.
const PROOF_LOGOS = ['/eko-logo.png', '/teenz-logo.png', '/oac-logo.png'];

// 한쪽에 종이 두 장씩. 왼쪽 벽은 첫 장이 가운데에 가깝다. 세로 화면에서는 벽마다 첫 장만 보인다.
const LEFT_PAPERS = [
    { src: '/landing/wall/l1.webp', height: 4726 },
    { src: '/landing/wall/l2.webp', height: 3987 },
];
const RIGHT_PAPERS = [
    { src: '/landing/wall/r2.webp', height: 3695 },
    { src: '/landing/wall/r1.webp', height: 3360 },
];
// 네 장을 이어 붙이고 한 장 높이(25%)만큼 흘려 끊김 없이 돈다.
const COPIES = [0, 1, 2, 3];

const Wall = ({ papers, className }: { papers: typeof LEFT_PAPERS; className: string }) => (
    <div className={cn(styles.wall, className)}>
        {papers.map(({ src, height }, index) => (
            <div key={src} className={styles.paper}>
                <div className={styles.view}>
                    <div className={styles.run}>
                        {COPIES.map((copy) => (
                            <Image
                                key={copy}
                                src={src}
                                alt=""
                                width={640}
                                height={height}
                                unoptimized
                                // 둘째 장은 세로 화면에서 숨으므로 그때는 받지 않는다.
                                loading={index === 0 ? 'eager' : 'lazy'}
                                draggable={false}
                            />
                        ))}
                    </div>
                </div>
            </div>
        ))}
    </div>
);

const HeroSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const copyRef = useRef<HTMLDivElement>(null);
    const [wallIn, setWallIn] = useState(false);
    const [offscreen, setOffscreen] = useState(false);
    const [paused, setPaused] = useState(false);
    const [copyEnd, setCopyEnd] = useState<number | null>(null);

    // 보이는 종이 그림이 준비되면 벽을 한 번에 연다. 느린 회선에서도 1.5초 뒤에는 연다.
    useEffect(() => {
        const images = Array.from(sectionRef.current?.querySelectorAll('img') ?? []).filter((image) => image.getClientRects().length > 0);
        let alive = true;
        const open = () => { if (alive) setWallIn(true); };
        const timer = window.setTimeout(open, 1500);
        Promise.all(images.map((image) => image.decode().catch(() => undefined))).then(open);
        return () => {
            alive = false;
            window.clearTimeout(timer);
        };
    }, []);

    // 첫 화면을 지나면 종이와 버튼 테두리의 움직임을 멈춘다.
    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting));
        observer.observe(section);
        return () => observer.disconnect();
    }, []);

    // 세로 화면: 종이는 글 묶음이 끝나는 곳부터 나타난다.
    useEffect(() => {
        const copy = copyRef.current;
        if (!copy) return;
        const observer = new ResizeObserver(() => setCopyEnd(copy.offsetTop + copy.offsetHeight + 6));
        observer.observe(copy);
        return () => observer.disconnect();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="home"
            aria-labelledby="hero-title"
            className={cn(styles.home, wallIn && styles.wallIn, offscreen && styles.off, paused && styles.paused)}
            style={copyEnd === null ? undefined : ({ '--in': `${copyEnd}px` } as CSSProperties)}
        >
            <div className={styles.scene} aria-hidden="true">
                <Wall papers={LEFT_PAPERS} className={styles.left} />
                <Wall papers={RIGHT_PAPERS} className={styles.right} />
            </div>

            <div ref={copyRef} className={styles.copy}>
                <Image src="/logo.svg" alt="" width={116} height={116} loading="eager" className={styles.mark} />
                <h1 id="hero-title">
                    <span>옷 하나를 팔기 위해서,</span> <span>해야 할 일은 너무 많으니까.</span>
                </h1>
                <p className={styles.subtitle}>
                    <b>500+명</b>의 패션 셀러가 <br />
                    선택한 <b>상세페이지 AI</b>
                </p>
                <div className={styles.cta}>
                    {/* 스크립트가 준비되기 전에 눌러도 앱으로 가도록 실제 링크로 둔다. */}
                    <a
                        id="hero-start-cta"
                        href={`${APP_URL}/?from=landing`}
                        data-start-cta
                        onClick={handleAppLinkClick}
                        onKeyDown={handleAppLinkKeyDown}
                        className={buttonStyles({ size: 'lg', className: styles.button })}
                    >
                        무료로 시작하기
                    </a>
                </div>

                <div className={styles.proof}>
                    <span className="sr-only">브랜드 100개사 평균 만족도 5점 만점에 4.9점</span>
                    <div className={styles.marks} aria-hidden="true">
                        <div className={styles.who}>
                            {PROOF_LOGOS.map((logo) => (
                                <Image key={logo} src={logo} alt="" width={36} height={36} />
                            ))}
                        </div>
                        <div className={styles.stars}>
                            {[0, 1, 2, 3].map((star) => (
                                <Star key={star} size={18} strokeWidth={0} className="fill-[#FFB800]" />
                            ))}
                            <span className="relative size-[18px]">
                                <Star size={18} strokeWidth={0} className="fill-[#E3E3E3]" />
                                <span className="absolute inset-y-0 left-0 w-[90%] overflow-hidden">
                                    <Star size={18} strokeWidth={0} className="max-w-none fill-[#FFB800]" />
                                </span>
                            </span>
                        </div>
                    </div>
                    <p aria-hidden="true">
                        브랜드 100개사 평균 만족도 <b>4.9</b>/5
                    </p>
                </div>
            </div>

            <button
                type="button"
                className={styles.stopButton}
                aria-label={paused ? '다시 움직이기' : '움직임 멈추기'}
                onClick={() => setPaused((value) => !value)}
            >
                <svg className={styles.pauseIcon} viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M5 3v10M11 3v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <svg className={styles.playIcon} viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M5 3.2v9.6L12.6 8z" fill="currentColor" />
                </svg>
            </button>
        </section>
    );
};

export { HeroSection };
