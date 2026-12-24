import type { CSSProperties } from 'react';
import Image from 'next/image';
import styles from './partners-section.module.css';

// --h 는 로고마다 다르게 보이는 크기를 눈으로 맞춘 높이다.
const height = (px: number) => ({ '--h': `${px}px` }) as CSSProperties;

const PartnersSection = () => (
    <section aria-label="함께한 기관" className={styles.partners}>
        <div>
            <p lang="en">Supported by</p>
            <ul>
                <li>
                    <Image src="/landing/orgs/hanyang-emblem.webp" alt="" width={42} height={42} unoptimized style={height(42)} />
                    <Image src="/landing/orgs/hanyang.svg" alt="한양대학교" width={98} height={32} unoptimized style={height(32)} />
                </li>
                <li>
                    <Image src="/landing/orgs/kwangwoon-seal.webp" alt="광운대학교" width={142} height={42} unoptimized style={height(42)} />
                </li>
                <li>
                    <Image src="/landing/orgs/nowon.png" alt="" width={46} height={30} unoptimized style={height(30)} />
                    <span>서울시 노원구</span>
                </li>
                <li className={styles.kisa}>
                    <Image src="/landing/orgs/kisa.svg" alt="KISA 한국인터넷진흥원" width={197} height={30} unoptimized style={height(30)} />
                </li>
            </ul>
        </div>
    </section>
);

export { PartnersSection };
