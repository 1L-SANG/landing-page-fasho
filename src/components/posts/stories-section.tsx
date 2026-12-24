'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import Image from 'next/image';
import { cn } from '@/components/ui/cn';
import { isModifiedClick, prefersReducedMotion } from '@/lib/scroll-to-section';
import { StoryEditor } from './story-editor';
import { StoryLooks } from './story-looks';
import styles from './stories-section.module.css';

interface Garment {
    input: { file: string; alt: string; width: number; height: number };
    /** 그 옷으로 나온 착용컷 두 장 */
    cuts: { file: string; alt: string }[];
}

const GARMENTS: Garment[] = [
    {
        input: { file: 'in-dress', alt: '바닥에 펼쳐 찍은 흰 핀턱 원피스', width: 420, height: 420 },
        cuts: [
            { file: 'dress-a', alt: '벽에 기대 흰 핀턱 원피스를 입은 모델' },
            { file: 'dress-b', alt: '같은 원피스의 핀턱과 소매 주름을 가까이 담은 모습' },
        ],
    },
    {
        input: { file: 'in-knit', alt: '손으로 들고 찍은 초록 단추 니트', width: 400, height: 440 },
        cuts: [
            { file: 'knit-a', alt: '벽돌 담장 앞에서 초록 단추 니트를 입은 모델' },
            { file: 'knit-b', alt: '같은 모델이 카페에서 옆으로 선 모습' },
        ],
    },
    {
        input: { file: 'in-blouson', alt: '옷걸이에 걸어 앞을 반듯하게 찍은 검정 블루종', width: 420, height: 420 },
        cuts: [
            { file: 'blouson-a', alt: '계단 앞에서 주머니에 손을 넣고 검정 블루종을 입은 모델' },
            { file: 'blouson-b', alt: '같은 모델이 나무 벤치에 앉은 모습' },
        ],
    },
];

const FitStory = () => {
    const [picked, setPicked] = useState(0);
    return (
        <div className={styles.fit}>
            <div className={styles.side} role="radiogroup" aria-labelledby="fit-input">
                <p id="fit-input" className={styles.inputLabel} lang="en">INPUT</p>
                <div className={styles.uploads}>
                    {GARMENTS.map(({ input }, index) => (
                        <label key={input.file}>
                            <input type="radio" name="fit-garment" checked={picked === index} onChange={() => setPicked(index)} />
                            <Image src={`/landing/fit/${input.file}.webp`} alt={input.alt} width={input.width} height={input.height} unoptimized />
                        </label>
                    ))}
                </div>
            </div>
            {[0, 1].map((slot) => (
                <div key={slot} className={cn(styles.photo, styles.cut)}>
                    {GARMENTS.map(({ cuts }, index) => (
                        <Image
                            key={cuts[slot].file}
                            src={`/landing/fit/${cuts[slot].file}.webp`}
                            alt={cuts[slot].alt}
                            aria-hidden={picked !== index}
                            width={720}
                            height={1200}
                            unoptimized
                            className={cn(picked === index && styles.shown)}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

const STORIES: { title: [string, string]; body: ReactNode }[] = [
    {
        title: ['실제 핏에 가깝게,', '직접 찍은 듯 자연스럽게'],
        body: <>실제 의류 핏과 디테일을 최대한<br />자연스럽게 구현해내요</>,
    },
    {
        title: ['내가 원하는', '쇼핑몰 분위기로 만들기'],
        body: <>상세페이지 스타일, 코디, 장소 등등을<br />전부 원하는{'\u00a0'}대로 선택해서 만들 수 있어요</>,
    },
    {
        title: ['카피라이팅, 레이아웃 배치도 알아서.', '에디팅도 가능해요'],
        body: <>이미 완성형이지만 에디터 페이지에서<br />수정까지 해서 완성이 가능해요</>,
    },
];

// 넓은 화면에서는 판과 목차가 한 자리에 멈추고, 스크롤한 만큼 이야기만 바뀐다. 좁은 화면에서는 셋을 차례로 쌓는다.
const WIDE_QUERY = '(min-width: 1024px) and (min-height: 600px)';
// 멈춰 있는 동안 스크롤하는 길이는 2.2칸(CSS 의 --step * 2.2 와 같은 값). 0.6칸, 1.6칸에서 다음 이야기로 넘어간다.
const SPAN = 2.2;
const LANDING = [0, 1.1, 2.1];
// 휠이나 트랙패드를 세게 굴려도 이야기마다 잠깐 걸렸다 간다. 판이 붙어 있는 동안에는 스크롤 자리를 되돌려도 화면이 움직이지 않는다.
const ARRIVE_MS = 350; // 판이 막 멈췄을 때
const HOLD_MS = 600; // 이야기가 바뀐 뒤. 새 판이 덮는 시간(460ms)에 조금 더한 값
// 가는 방향으로 잰 자리(칸): 이야기마다 끝나는 자리와, 걸렸을 때 되돌려 놓는 자리. 마지막은 판이 풀리지 않게 넉넉히 되돌린다.
const EDGE = [0.6, 1.6, SPAN];
const CATCH = [0.45, 1.45, 1.62];

const StoriesSection = () => {
    const runRef = useRef<HTMLDivElement>(null);
    const pinRef = useRef<HTMLDivElement>(null);
    const [wide, setWide] = useState(false);
    // previous 는 새 판이 덮으며 올라오는 동안 밑에 남겨 두는 이야기
    const [{ current, previous }, setStory] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });

    // start: 판이 멈추기 시작하는 스크롤 자리, step: 한 칸의 길이
    const measure = useCallback(() => {
        const run = runRef.current;
        const pin = pinRef.current;
        if (!run || !pin) return { start: 0, step: 0 };
        return {
            start: run.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(pin).top),
            step: (run.offsetHeight - pin.offsetHeight) / SPAN,
        };
    }, []);

    useEffect(() => {
        const query = window.matchMedia(WIDE_QUERY);
        let frame = 0;
        let shown = 0;
        let inside = false;
        let wheel = { at: -Infinity, down: true };
        let hold = { until: 0, down: true };
        let last = { at: 0, place: 0 };
        const read = () => {
            frame = 0;
            if (!query.matches) return;
            const { start, step } = measure();
            if (step <= 0) return;
            const now = performance.now();
            let place = (window.scrollY - start) / step;
            let next = Math.max(0, Math.min(2, Math.floor(place + 0.4)));

            // 메뉴 이동, 키보드, 스크롤 막대는 걸지 않는다.
            const wasInside = inside;
            inside = place > 0 && place < SPAN;
            if (now - wheel.at < 250 && (inside || wasInside)) {
                const { down } = wheel;
                if (inside && !wasInside) hold = { until: now + ARRIVE_MS, down };
                if (now < hold.until && hold.down === down) next = shown;
                else if (next !== shown) {
                    next = shown + Math.sign(next - shown);
                    hold = { until: now + HOLD_MS, down };
                }
                // 지금 빠르기로 가면 머물 시간이 끝나기 전에 넘어갈 때만 되돌린다. 천천히 내리면 걸리지 않는다.
                const rest = hold.down === down ? hold.until - now : 0;
                const ahead = down ? place : SPAN - place;
                const speed = Math.abs(place - last.place) / Math.max(1, now - last.at);
                const turn = down ? next : 2 - next;
                if (rest > 0 && ahead > CATCH[turn] && ahead + speed * rest > EDGE[turn]) {
                    place = down ? CATCH[turn] : SPAN - CATCH[turn];
                    inside = true;
                    window.scrollTo({ top: start + place * step, behavior: 'instant' });
                }
            }
            last = { at: now, place };

            shown = next;
            setStory((story) => (story.current === next ? story : { current: next, previous: prefersReducedMotion() ? null : story.current }));
        };
        const schedule = () => { if (frame === 0) frame = requestAnimationFrame(read); };
        const handleWheel = ({ deltaY }: WheelEvent) => {
            if (deltaY !== 0) wheel = { at: performance.now(), down: deltaY > 0 };
        };
        const releaseWheel = () => { wheel.at = -Infinity; };
        // 창 크기가 바뀌면 자리의 기준도 바뀌므로 걸림을 풀고 새 자리에 맞춘다.
        const handleResize = () => {
            releaseWheel();
            schedule();
        };
        const handleQueryChange = () => {
            setWide(query.matches);
            handleResize();
        };
        handleQueryChange();
        window.addEventListener('wheel', handleWheel, { passive: true });
        window.addEventListener('click', releaseWheel);
        window.addEventListener('keydown', releaseWheel);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', handleResize);
        query.addEventListener('change', handleQueryChange);
        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('click', releaseWheel);
            window.removeEventListener('keydown', releaseWheel);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', handleResize);
            query.removeEventListener('change', handleQueryChange);
            cancelAnimationFrame(frame);
        };
    }, [measure]);

    const handleTitleClick = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
        if (isModifiedClick(event)) return;
        event.preventDefault();
        const { start, step } = measure();
        window.scrollTo({ top: start + LANDING[index] * step, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    };

    const stages = [
        <FitStory key="fit" />,
        <StoryLooks key="looks" />,
        <StoryEditor key="editor" active={!wide || current === 2} />,
    ];

    return (
        <section id="features" aria-labelledby="stories-title" className={styles.stories}>
            <div ref={runRef} className={cn(styles.inner, styles.live)}>
                <div ref={pinRef} className={styles.pin}>
                    <div className={styles.head}>
                        <h2 id="stories-title">
                            <span>착용컷부터 편집까지</span> <span>한 곳에서 완성해요</span>
                        </h2>
                    </div>
                    <div className={styles.grid}>
                        <div className={styles.rail} aria-hidden="true">
                            <i style={{ '--i': current } as CSSProperties} />
                        </div>
                        {STORIES.map(({ title, body }, index) => (
                            <article
                                key={title[0]}
                                className={cn(styles.scene, index === current && styles.on, index === previous && styles.was)}
                            >
                                <div className={styles.text}>
                                    <h3>
                                        {/* 넓은 화면에서만 목차로 눌린다. 쌓인 화면에서는 그냥 제목이다. */}
                                        <a
                                            href={wide ? '#features' : undefined}
                                            aria-current={wide && index === current ? 'true' : undefined}
                                            onClick={wide ? (event) => handleTitleClick(event, index) : undefined}
                                        >
                                            <span>{title[0]}</span> <span>{title[1]}</span>
                                        </a>
                                    </h3>
                                    <div className={styles.body}>
                                        <p>{body}</p>
                                    </div>
                                </div>
                                <div
                                    // 새 판이 덮는 동안 밑에 남은 이전 판이 키보드로 잡히지 않게 한다.
                                    inert={wide && index !== current}
                                    className={cn(styles.stage, index === 1 && styles.looksStage, index === 2 && styles.editorStage)}
                                    onAnimationEnd={(event) => {
                                        if (event.target === event.currentTarget && index === current) setStory({ current, previous: null });
                                    }}
                                >
                                    {stages[index]}
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export { StoriesSection };
