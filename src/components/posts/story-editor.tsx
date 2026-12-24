'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Download, PanelsTopLeft, Shirt, Sparkle, Type, type LucideIcon } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import { prefersReducedMotion } from '@/lib/scroll-to-section';
import styles from './story-editor.module.css';

// 장면 번호. CSS 의 [data-do] 와 같은 값이고, 이 순서대로 돌아간다.
const TEXT = 0;
const FRAME = 1;
const GALLERY = 2;
const AI = 3;
const DOWNLOAD = 4;
const SCENE_MS = [5600, 3000, 3000, 4000, 2600];

const TOOLS: { scene: number; label: string; icon: LucideIcon }[] = [
    { scene: AI, label: 'AI', icon: Sparkle },
    { scene: GALLERY, label: '갤러리', icon: Shirt },
    { scene: FRAME, label: '프레임', icon: PanelsTopLeft },
    { scene: TEXT, label: '텍스트', icon: Type },
];

const FIRST_LINE = '매일 입기 좋아요.';
const EDITED_LINE = '어디에나 잘 어울려요.';
const GALLERY_PHOTOS = ['g-shop', 'g-wall', 'g-park', 'g-room', 'g-hall', 'g-yoke'];
const MALL_SIZES = [
    ['스마트스토어', '860px'],
    ['카페24', '800px'],
    ['쿠팡', '780px'],
];

const photo = (file: string) => `/landing/editor/${file}.webp`;

/** 상세페이지에서 지금 보이는 상태. 장면이 시간에 따라 이 값을 바꾼다. */
interface Page {
    /** 글이 채워졌거나 새 컷이 다 만들어졌다 */
    ready: boolean;
    typing: boolean;
    line: string;
    /** 일상 착용컷을 두 장으로 나눴다 */
    split: boolean;
    /** 첫 장 사진을 바꿨다 */
    swapped: boolean;
}

const startOf = (scene: number): Page => ({
    ready: false,
    typing: false,
    line: scene === TEXT ? FIRST_LINE : EDITED_LINE,
    split: scene > FRAME,
    swapped: scene > GALLERY,
});
const endOf = (scene: number): Page => ({
    ready: scene === TEXT || scene === AI,
    typing: false,
    line: EDITED_LINE,
    split: scene >= FRAME,
    swapped: scene >= GALLERY,
});

/** 장면 하나를 시간 순서로 적은 것: [몇 ms 뒤, 바뀌는 값] */
const timelineOf = (scene: number): [number, Partial<Page>][] => {
    if (scene === FRAME) return [[1000, { split: true }]];
    if (scene === GALLERY) return [[1000, { swapped: true }]];
    if (scene === AI) return [[1700, { ready: true }]];
    if (scene !== TEXT) return [];
    const erase = Array.from(FIRST_LINE, (_, i): [number, Partial<Page>] => [2145 + i * 45, { line: FIRST_LINE.slice(0, -1 - i) }]);
    const write = Array.from(EDITED_LINE, (_, i): [number, Partial<Page>] => [2980 + i * 80, { line: EDITED_LINE.slice(0, i + 1) }]);
    return [[600, { ready: true }], [1800, { typing: true }], ...erase, ...write];
};

/**
 * 셋째 이야기: 실제 에디터의 뼈대(위 도구 줄, 고르는 칸, 상세페이지, 섹션 목록)만 남긴 화면.
 * 화면에 보일 때만 저절로 돌고, 도구를 누르면 그 장면에 머문다.
 */
const StoryEditor = ({ active }: { active: boolean }) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);
    const [held, setHeld] = useState(false);
    // run 은 이미 켜진 도구를 다시 눌러도 장면을 처음부터 돌리려고 센다
    const [{ scene, run }, setPlay] = useState({ scene: TEXT, run: 0 });
    const [page, setPage] = useState<Page>(() => startOf(TEXT));
    const playing = active && visible;

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
        observer.observe(root);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!playing) return;
        const timers: number[] = [];
        const wait = (callback: () => void, ms: number) => timers.push(window.setTimeout(callback, ms));
        if (prefersReducedMotion()) {
            wait(() => setPage(endOf(scene)), 0);
        } else {
            wait(() => setPage(startOf(scene)), 0);
            timelineOf(scene).forEach(([ms, change]) => wait(() => setPage((before) => ({ ...before, ...change })), ms));
            if (!held) wait(() => setPlay({ scene: (scene + 1) % SCENE_MS.length, run: 0 }), SCENE_MS[scene]);
        }
        return () => timers.forEach((timer) => window.clearTimeout(timer));
    }, [playing, held, scene, run]);

    const tool = (value: number) => ({
        type: 'radio',
        name: 'editor-tool',
        checked: scene === value,
        onChange: () => undefined,
        onClick: () => {
            setHeld(true);
            setPlay((before) => ({ scene: value, run: before.run + 1 }));
        },
    });

    const cover = page.swapped ? 'cover-b' : 'cover-a';

    return (
        <div className={styles.window}>
            <div
                ref={rootRef}
                data-do={scene}
                className={cn(styles.editor, page.ready && styles.ready, page.typing && styles.typing, page.split && styles.split)}
            >
                <div className={styles.bar} role="radiogroup" aria-label="에디터 도구 고르기">
                    <Image src="/logo.svg" alt="" width={26} height={26} />
                    <div className={styles.tabs}>
                        {TOOLS.map(({ scene: value, label, icon: Icon }) => (
                            <label key={value}>
                                <input {...tool(value)} />
                                <Icon aria-hidden="true" />
                                {label}
                            </label>
                        ))}
                    </div>
                    <p className={styles.docName}><b>셔링 골지 블라우스</b><span>자동 저장됨</span></p>
                    <label className={styles.download}>
                        <input {...tool(DOWNLOAD)} />
                        <Download aria-hidden="true" />
                        다운로드
                    </label>
                    <div className={styles.save}>
                        <p>쇼핑몰 크기로 내려받기</p>
                        <dl>
                            {MALL_SIZES.map(([mall, width]) => (
                                <div key={mall}><dt>{mall}</dt><dd>{width}</dd></div>
                            ))}
                        </dl>
                    </div>
                </div>

                <div className={styles.panel} aria-hidden="true">
                    <div className={cn(styles.pane, styles.textPane)}>
                        <h4>텍스트</h4>
                        <ul><li>큰 제목</li><li>소제목</li><li className={styles.on}>설명글</li></ul>
                    </div>
                    <div className={cn(styles.pane, styles.framePane)}>
                        <h4>프레임</h4>
                        <ul>
                            <li className={cn(!page.split && styles.on)}><i><b /></i>1컷</li>
                            <li className={cn(page.split && styles.on)}><i className={styles.two}><b /><b /></i>2분할</li>
                            <li><i className={styles.three}><b /><b /><b /></i>3컷</li>
                            <li><i className={styles.four}><b /><b /><b /></i>큰 사진+2</li>
                        </ul>
                    </div>
                    <div className={cn(styles.pane, styles.galleryPane)}>
                        <h4>갤러리</h4>
                        <ul>
                            {GALLERY_PHOTOS.map((file, index) => (
                                <li key={file} className={cn(index === Number(page.swapped) && styles.on)}>
                                    <Image src={photo(file)} alt="" width={240} height={280} unoptimized />
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className={cn(styles.pane, styles.aiPane)}>
                        <h4>어떤 컷을 만들까요</h4>
                        <ul>
                            <li><Image src={photo('a-style')} alt="" width={120} height={120} unoptimized /><b>스타일링컷</b><span>일상적인 배경</span></li>
                            <li><Image src={photo('a-studio')} alt="" width={120} height={120} unoptimized /><b>스튜디오컷</b><span>깔끔한 배경</span></li>
                            <li className={styles.on}><Image src={photo('a-item')} alt="" width={120} height={120} unoptimized /><b>제품컷</b><span>모델 없이 옷만</span></li>
                        </ul>
                    </div>
                </div>

                <div
                    className={styles.canvas}
                    role="img"
                    aria-label="에디터에서 소개 글을 다듬고, 사진 두 장을 나란히 놓고, 첫 장 사진을 바꾸고, 제품컷을 새로 만들어 넣는 모습"
                >
                    <div className={styles.page}>
                        <div className={styles.cover}>
                            <Image src={photo('cover-a')} alt="" width={720} height={820} unoptimized className={cn(!page.swapped && styles.on)} />
                            <Image src={photo('cover-b')} alt="" width={720} height={820} unoptimized className={cn(page.swapped && styles.on)} />
                            <p><em lang="en">Shirring Rib Blouse</em><b>셔링 골지 블라우스</b></p>
                        </div>
                        <div className={styles.comment}>
                            <em lang="en">Comment</em>
                            <div className={styles.writing}>
                                <span>셔링이 과하지 않아서</span><br /><span>{page.line || '\u200b'}</span><i />
                            </div>
                            <em lang="en">For you</em>
                            <div><span>청바지에 입을 상의를 찾는 분</span><br /><span>은근한 퍼프 소매를 좋아하는 분</span></div>
                        </div>
                        <div className={styles.daily}>
                            <em lang="en">Daily look</em>
                            <div>
                                <span><Image src={photo('w-room')} alt="" width={720} height={680} unoptimized /></span>
                                <span><Image src={photo('w-park')} alt="" width={480} height={680} unoptimized /></span>
                            </div>
                        </div>
                        <div className={styles.detail}>
                            <em lang="en">Detail</em>
                            <div><Image src={photo('d-yoke')} alt="" width={720} height={620} unoptimized /><u>만드는 중이에요</u></div>
                            <p>은은한 무늬가 가까이서 더 예뻐요.</p>
                        </div>
                    </div>
                </div>

                <ul className={styles.strip} aria-hidden="true">
                    <li><p>첫 장</p><div><Image src={photo(cover)} alt="" width={720} height={820} unoptimized /></div></li>
                    <li><p>상품 소개</p><div className={styles.textThumb}>Comment</div></li>
                    <li><p>추천 대상</p><div className={styles.textThumb}>For you</div></li>
                    <li>
                        <p>일상 착용컷</p>
                        <div className={styles.pairThumb}>
                            <Image src={photo('w-room')} alt="" width={720} height={680} unoptimized />
                            <Image src={photo('w-park')} alt="" width={480} height={680} unoptimized />
                        </div>
                    </li>
                    <li><p>디테일</p><div><Image src={photo('d-yoke')} alt="" width={720} height={620} unoptimized /></div></li>
                </ul>
            </div>
        </div>
    );
};

export { StoryEditor };
