'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { cn } from '@/components/ui/cn';
import styles from './thumbnails-section.module.css';

const PRODUCTS = [
    { file: 'dress', name: '셔링 셔츠 원피스' },
    { file: 'slacks', name: '슬랙스' },
    { file: 'blouson', name: '카라 블루종' },
    { file: 'cardigan', name: '레드 가디건' },
];
const CUT_SECONDS = 1.5; // 앱에서 만드는 GIF 와 같은 빠르기
const CUTS = [1, 2, 3];

/**
 * 움직이는 썸네일. 실제 GIF 파일은 무겁고 색이 뭉개져서, 같은 사진을 CSS 로 바꿔 보여 준다.
 * 첫 사진을 바닥에 두고 나머지를 차례로 덮는다. 네 상품이 한꺼번에 바뀌지 않게 둘씩 반 박자 어긋난다.
 */
const ThumbnailsSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        observer.observe(section);
        return () => observer.disconnect();
    }, []);

    return (
        <section ref={sectionRef} aria-labelledby="thumbnails-title" className={cn(styles.thumbnails, visible && styles.playing)}>
            <div className={styles.inner}>
                <h2 id="thumbnails-title">
                    <span>상품마다 하나씩,</span> <span>움직이는 썸네일까지</span>
                </h2>
                <p>썸네일, GIF까지 손쉽게 만들어낼 수 있어요</p>
                <ul>
                    {PRODUCTS.map(({ file, name }, index) => (
                        <li key={file}>
                            {CUTS.map((cut) => (
                                <Image
                                    key={cut}
                                    src={`/landing/thumbs/${file}-${cut}.webp`}
                                    alt={cut === 1 ? `${name} 썸네일` : ''}
                                    width={640}
                                    height={768}
                                    unoptimized
                                    style={{ '--delay': `${(cut - 1 - CUTS.length) * CUT_SECONDS - (index % 2) * (CUT_SECONDS / 2)}s` } as CSSProperties}
                                />
                            ))}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export { ThumbnailsSection };
