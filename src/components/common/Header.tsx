'use client';

import { useState, useEffect, useRef, type FocusEvent, type MouseEvent } from 'react';
import { Equal, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { goToApp } from '@/lib/app-url';
import { installHandoffLifecycle } from '@/lib/landing-handoff';
import { isModifiedClick, prefersReducedMotion, scrollToSection } from '@/lib/scroll-to-section';
import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';

// 데스크톱·모바일 메뉴가 같은 배열을 쓴다('홈'은 로고가 맡는다).
const NAV_LINKS = [
    { label: '주요 기능', id: 'features' },
    { label: '사용법', id: 'how-it-works' },
    { label: '요금제', id: 'pricing' },
    { label: '자주 묻는 질문', id: 'faq' },
    { label: '문의하기', id: 'contact' },
] as const;

// 메뉴 한 줄의 폭. 좌우 여백과 가운데 묶음 폭을 첫 화면의 알약과 나눠 쓴다.
const HEADER_VARS = '[--header-pad:clamp(20px,5vw,72px)] [--header-max:clamp(1200px,74vw,1480px)]';
const ACCOUNT_LINK = 'inline-flex min-h-11 items-center rounded-md px-3 text-[15px] leading-[1.6] tracking-[-0.01em] text-[#5C5C5C] transition-colors hover:text-[#1A1A1A]';
const START_BUTTON = 'h-11 bg-[#2C2C2C] px-4 text-[15px] font-[540] tracking-[-0.01em] shadow-none after:hidden hover:bg-[#1B1B1B] min-[480px]:px-5';
const MENU_ROW = 'flex min-h-[52px] w-full items-center text-left text-[16px] text-[#1A1A1A]';

const Header = () => {
    const [heroInView, setHeroInView] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);
    const mobileMenuRef = useRef<HTMLElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const pathname = usePathname();
    const { session, loading, isConfigured, openLogin, signOut } = useAuth();
    // 로그인한 사람에게 '로그인/회원가입' 버튼은 잡음이다 — 그 자리를 스튜디오 진입으로 바꾼다.
    // 환경변수가 없으면(로그인 자체가 불가능) 버튼을 아예 내지 않는다: 눌러도 아무 일이
    // 없는 버튼보다 없는 편이 낫다.
    // 세션 확인이 끝나기 전에는 '로그인/회원가입' 을 그대로 둔다 — 방문자 대부분이 비로그인이고,
    // loading 동안 버튼을 숨기면 헤더에서 버튼 하나가 늦게 튀어나오는 게 보인다.
    const showLogin = isConfigured && !session;
    const showEnterApp = isConfigured && !loading && Boolean(session);
    // 첫 화면 위에서는 떠 있는 흰 알약, 그 밖에서는 아래 선이 있는 흰 띠다. 글자와 버튼 자리는 두 모양이 같다.
    const isBand = pathname !== '/' || !heroInView || mobileMenuOpen;
    // 섹션이 있는 곳은 랜딩 홈뿐이다. 다른 경로에서는 이전 값이 남아 있어도 표시하지 않는다.
    const currentId = pathname === '/' ? activeId : null;

    // 홈·법적 고지 모두에서 복귀를 처리하고, 경로가 바뀌면 진행 중인 전환을 정리한다.
    useEffect(installHandoffLifecycle, [pathname]);

    useEffect(() => {
        const hero = document.getElementById('home');
        if (!hero) return;
        const navHeight = getComputedStyle(document.documentElement).getPropertyValue('--site-nav-height').trim();
        const observer = new IntersectionObserver(([entry]) => setHeroInView(entry.isIntersecting), { rootMargin: `-${navHeight} 0px 0px 0px` });
        observer.observe(hero);
        return () => observer.disconnect();
    }, [pathname]);

    useEffect(() => {
        const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
            (section): section is HTMLElement => section !== null,
        );
        if (sections.length === 0) return;

        const intersecting = new Set<string>();
        // 화면 세로 가운데 1% 띠에 걸린 섹션을 지금 보고 있는 섹션으로 본다.
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) intersecting.add(entry.target.id);
                    else intersecting.delete(entry.target.id);
                });
                setActiveId(NAV_LINKS.find((link) => intersecting.has(link.id))?.id ?? null);
            },
            { rootMargin: '-50% 0px -49% 0px' },
        );
        sections.forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, [pathname]);

    useEffect(() => {
        if (!mobileMenuOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setMobileMenuOpen(false);
            menuButtonRef.current?.focus();
        };
        window.addEventListener('keydown', handleKeyDown);

        // 태블릿을 돌려 데스크톱 메뉴가 나오면 닫는다. 안 그러면 안 보이는 메뉴가 열린 채로 남는다.
        const desktopQuery = window.matchMedia('(min-width: 1024px)');
        const handleDesktop = () => setMobileMenuOpen(false);
        desktopQuery.addEventListener('change', handleDesktop);

        const animation = prefersReducedMotion()
            ? undefined
            : mobileMenuRef.current?.animate(
                [
                    { opacity: 0, transform: 'translateY(-6px)' },
                    { opacity: 1, transform: 'none' },
                ],
                { duration: 150, easing: 'ease-out' },
            );

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            desktopQuery.removeEventListener('change', handleDesktop);
            animation?.cancel();
        };
    }, [mobileMenuOpen]);

    const closeMenuToTrigger = () => {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
    };

    const handleSectionClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
        if (isModifiedClick(event)) return;
        setMobileMenuOpen(false);
        scrollToSection(event, id);
    };

    // 포커스가 메뉴와 트리거 밖으로 나가면 닫는다. 포커스는 옮기지 않아 Tab 으로 나간 자리에 그대로 머문다.
    const handleMenuBlur = (event: FocusEvent<HTMLElement>) => {
        const next = event.relatedTarget as Node | null;
        if (next && !event.currentTarget.contains(next) && next !== menuButtonRef.current) {
            setMobileMenuOpen(false);
        }
    };

    const handleMenuButtonBlur = (event: FocusEvent<HTMLButtonElement>) => {
        if (!mobileMenuOpen) return;
        const next = event.relatedTarget as Node | null;
        if (next && !mobileMenuRef.current?.contains(next)) setMobileMenuOpen(false);
    };

    return (
        <header>
            <nav aria-label="주 메뉴" className={cn(HEADER_VARS, 'fixed inset-x-0 top-0 z-50 h-(--site-nav-height)')}>
                {/* 세로 화면은 폭이 좁아 알약 대신 흰 바탕을 화면 끝까지 채운다. */}
                <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-white [@media(min-aspect-ratio:1/1)]:inset-x-[max(16px,50%-min(50vw-var(--header-pad),var(--header-max)/2)-24px)] [@media(min-aspect-ratio:1/1)]:inset-y-[9px] [@media(min-aspect-ratio:1/1)]:rounded-full [@media(min-aspect-ratio:1/1)]:shadow-[0_0_0_1px_rgba(34,42,53,0.07),0_10px_28px_-14px_rgba(40,46,66,0.24)]"
                />
                <span
                    aria-hidden="true"
                    className={cn(
                        'absolute inset-0 border-b border-[rgba(34,42,53,0.1)] bg-white transition-opacity duration-[280ms]',
                        isBand ? 'opacity-100' : 'opacity-0',
                    )}
                />
                <div className="relative mx-auto flex h-full max-w-[calc(var(--header-max)+var(--header-pad)*2)] items-center px-(--header-pad)">
                    {/* Logo */}
                    <Link
                        href="/#home"
                        onClick={(event) => handleSectionClick(event, 'home')}
                        className="flex min-h-11 shrink-0 items-center gap-2 rounded-md transition-opacity hover:opacity-80"
                        aria-label="Wearless 홈, 맨 위로 이동"
                    >
                        <Image src="/logo.svg" alt="" width={28} height={28} loading="eager" />
                        <Image src="/wordmark.svg" alt="" width={92} height={19} loading="eager" />
                    </Link>

                    {/* Desktop Navigation */}
                    <ul className="ml-7 hidden lg:flex">
                        {NAV_LINKS.map((link) => {
                            const isCurrent = currentId === link.id;
                            return (
                                <li key={link.id}>
                                    <Link
                                        href={`/#${link.id}`}
                                        onClick={(event) => handleSectionClick(event, link.id)}
                                        className={cn(
                                            'inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-[15px] leading-[1.6] tracking-[-0.01em] transition-colors hover:text-[#1A1A1A]',
                                            isCurrent ? 'text-[#1A1A1A]' : 'text-[#5C5C5C]',
                                        )}
                                        aria-label={`${link.label} 섹션으로 이동`}
                                        aria-current={isCurrent ? 'location' : undefined}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    {/* 메뉴를 열지 않아도 시작 경로가 늘 보인다. 480px 미만에서는 로그인만 메뉴 안으로 들어간다. */}
                    <div className="ml-auto flex items-center gap-1.5">
                        {showLogin && (
                            <button type="button" onClick={openLogin} aria-label="로그인 또는 회원가입" className={cn(ACCOUNT_LINK, 'max-[480px]:hidden')}>
                                로그인
                            </button>
                        )}
                        {showEnterApp && (
                            <button type="button" onClick={signOut} className={cn(ACCOUNT_LINK, 'max-[480px]:hidden')}>
                                로그아웃
                            </button>
                        )}
                        <Button className={START_BUTTON} data-start-cta onClick={goToApp}>
                            시작하기
                        </Button>
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            onBlur={handleMenuButtonBlur}
                            className="-mr-2.5 grid size-11 place-items-center rounded-full text-[#1A1A1A] lg:hidden"
                            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls={mobileMenuOpen ? 'mobile-menu' : undefined}
                        >
                            {mobileMenuOpen ? <X size={24} strokeWidth={1.75} aria-hidden="true" /> : <Equal size={24} strokeWidth={1.75} aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <>
                    <div
                        data-handoff-menu-backdrop
                        className="fixed inset-0 z-40 touch-none lg:hidden"
                        onClick={closeMenuToTrigger}
                        aria-hidden="true"
                    />
                    <nav
                        ref={mobileMenuRef}
                        id="mobile-menu"
                        aria-label="모바일 메뉴"
                        onBlur={handleMenuBlur}
                        className={cn(
                            HEADER_VARS,
                            'fixed inset-x-0 top-(--site-nav-height) z-40 max-h-[calc(100dvh-var(--site-nav-height))] overflow-y-auto overscroll-contain border-b border-[rgba(34,42,53,0.1)] bg-white px-(--header-pad) pt-1 pb-3 lg:hidden',
                        )}
                    >
                        <ul className="divide-y divide-[rgba(34,42,53,0.1)]">
                            {NAV_LINKS.map((link) => {
                                const isCurrent = currentId === link.id;
                                return (
                                    <li key={link.id}>
                                        <Link
                                            href={`/#${link.id}`}
                                            onClick={(event) => handleSectionClick(event, link.id)}
                                            className={cn(MENU_ROW, isCurrent && 'font-semibold')}
                                            aria-label={`${link.label} 섹션으로 이동`}
                                            aria-current={isCurrent ? 'location' : undefined}
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                );
                            })}
                            {(showLogin || showEnterApp) && (
                                <li className="min-[480px]:hidden">
                                    <button
                                        type="button"
                                        className={MENU_ROW}
                                        aria-label={showLogin ? '로그인 또는 회원가입' : undefined}
                                        onClick={() => {
                                            // 이 버튼은 메뉴와 함께 사라지므로, 모달이 닫힐 때 돌아올 자리로 트리거에 먼저 포커스를 둔다.
                                            closeMenuToTrigger();
                                            if (showLogin) openLogin();
                                            else signOut();
                                        }}
                                    >
                                        {showLogin ? '로그인' : '로그아웃'}
                                    </button>
                                </li>
                            )}
                        </ul>
                    </nav>
                </>
            )}
        </header>
    );
};

export { Header };
