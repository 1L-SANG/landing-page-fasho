import type { CSSProperties } from 'react';
import Image from 'next/image';
import styles from './story-looks.module.css';

interface Item {
    file: string;
    alt: string;
    width: number;
    height: number;
    /** 코디 칸 너비에 대한 % */
    size: number;
}

interface Look {
    tone: string;
    /** 입은 사진에서 보여 줄 세로 자리 */
    focus: string;
    photo: { file: string; alt: string };
    english: string;
    korean: string;
    lines: [string, string];
    /** 상의와 하의 */
    clothes: Item[];
    /** 이너, 가방, 신발 */
    extras: Item[];
}

const LOOKS: Look[] = [
    {
        tone: styles.knit,
        focus: '36%',
        photo: { file: 'l-cafe', alt: '벽돌 카페 앞 나무 의자에 앉아 초록 니트와 회색 랩 스커트를 입은 모델' },
        english: 'Pointelle Henley Knit',
        korean: '포인텔 헨리넥 반팔 니트',
        lines: ['잔잔한 꽃무늬 짜임이라', '하나만 입어도 예뻐요'],
        clothes: [
            { file: 'c-knit', alt: '초록 포인텔 헨리넥 니트', width: 517, height: 560, size: 56 },
            { file: 'c-skirt', alt: '회색 플리츠 랩 스커트', width: 460, height: 389, size: 53 },
        ],
        extras: [
            { file: 'c-bag', alt: '갈색 숄더백', width: 332, height: 380, size: 32 },
            { file: 'c-mary', alt: '검정 메리제인 슈즈', width: 360, height: 188, size: 34 },
        ],
    },
    {
        tone: styles.shirt,
        focus: '30%',
        photo: { file: 'l-town', alt: '흰 집이 있는 주택가를 걸으며 파란 체크 셔츠와 청바지를 입은 모델' },
        english: 'Blue Check Shirt',
        korean: '블루 체크 셔츠',
        lines: ['티셔츠 위에 툭 걸치면', '코디 고민이 끝나요'],
        clothes: [
            { file: 'c-shirt', alt: '파란 체크 셔츠', width: 554, height: 620, size: 50 },
            { file: 'c-jeans', alt: '연청 데님 팬츠', width: 372, height: 720, size: 31 },
        ],
        extras: [
            { file: 'c-tee', alt: '셔츠 안에 입은 검정 티셔츠', width: 422, height: 440, size: 34 },
            { file: 'c-tote', alt: '검정 토트백', width: 314, height: 420, size: 28 },
            { file: 'c-sneakers', alt: '검정 스니커즈', width: 360, height: 206, size: 34 },
        ],
    },
    {
        tone: styles.slacks,
        focus: '12%',
        photo: { file: 'l-studio', alt: '회색 스튜디오에서 검정 톱과 베이지 와이드 슬랙스를 입은 모델' },
        english: 'Pleated Wide Slacks',
        korean: '핀턱 와이드 슬랙스',
        lines: ['허리는 깔끔하게 잡아 주고', '다리는 여유 있게 떨어져요'],
        clothes: [
            { file: 'c-top', alt: '검정 버튼 반소매 톱', width: 436, height: 480, size: 43 },
            { file: 'c-slacks', alt: '베이지 핀턱 와이드 슬랙스', width: 285, height: 760, size: 26 },
        ],
        extras: [
            { file: 'c-bucket', alt: '검정 버킷백', width: 400, height: 302, size: 34 },
            { file: 'c-suede', alt: '베이지 스웨이드 스니커즈', width: 360, height: 207, size: 34 },
        ],
    },
];

const OutfitItem = ({ file, alt, width, height, size }: Item) => (
    <Image
        src={`/landing/looks/${file}.webp`}
        alt={alt}
        width={width}
        height={height}
        unoptimized
        style={{ '--s': size } as CSSProperties}
    />
);

/** 둘째 이야기: 쇼핑몰마다 다른 분위기 셋. 위는 입은 사진, 가운데는 상품 이름과 소개글, 아래는 상의부터 신발까지의 코디 */
const StoryLooks = () => (
    <div className={styles.looks}>
        {LOOKS.map(({ tone, focus, photo, english, korean, lines, clothes, extras }) => (
            <article key={photo.file} className={tone} style={{ '--py': focus } as CSSProperties}>
                <div className={styles.photo}>
                    <Image src={`/landing/looks/${photo.file}.webp`} alt={photo.alt} width={840} height={1250} unoptimized />
                </div>
                <div className={styles.text}>
                    <em lang="en">{english}</em>
                    <b>{korean}</b>
                    <p>{lines[0]}<br />{lines[1]}</p>
                </div>
                <div className={styles.outfit}>
                    <div>
                        <span>{clothes.map((item) => <OutfitItem key={item.file} {...item} />)}</span>
                        <span>{extras.map((item) => <OutfitItem key={item.file} {...item} />)}</span>
                    </div>
                </div>
            </article>
        ))}
    </div>
);

export { StoryLooks };
