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

const StoriesSection = () => {
    const runRef = useRef<HTMLDivElement>(null);
    const pinRef = useRef<HTMLDivElement>(null);
    const [wide, setWide] = useState(false);
    // previous 는 새 판이 덮으며 올라오는 동안 밑에 남겨 두는 이야기
    const [{ current, previous }, setStory] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });

    const getStep = useCallback(() => {
        const run = runRef.current;
        const pin = pinRef.current;
        return run && pin ? (run.offsetHeight - pin.offsetHeight) / SPAN : 0;
    }, []);

    useEffect(() => {
        const query = window.matchMedia(WIDE_QUERY);
        let frame = 0;
        const read = () => {
            frame = 0;
            const step = getStep();
            if (!query.matches || !pinRef.current || step <= 0) return;
            const next = Math.max(0, Math.min(2, Math.floor(pinRef.current.offsetTop / step + 0.4)));
            setStory((story) => (story.current === next ? story : { current: next, previous: prefersReducedMotion() ? null : story.current }));
        };
        const schedule = () => { if (frame === 0) frame = requestAnimationFrame(read); };
        const handleQueryChange = () => {
            setWide(query.matches);
            schedule();
        };
        handleQueryChange();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        query.addEventListener('change', handleQueryChange);
        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            query.removeEventListener('change', handleQueryChange);
            cancelAnimationFrame(frame);
        };
    }, [getStep]);

    const handleTitleClick = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
        const run = runRef.current;
        const pin = pinRef.current;
        if (isModifiedClick(event) || !run || !pin) return;
        event.preventDefault();
        const start = run.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(pin).top);
        window.scrollTo({ top: start + LANDING[index] * getStep(), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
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
