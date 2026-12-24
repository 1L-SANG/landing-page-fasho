import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import styles from './cuts-section.module.css';

interface Cut {
    file: string;
    alt: string;
    width: number;
    height: number;
}

const INPUTS: Cut[] = [
    { file: 'in1', alt: '옷걸이에 건 아이보리 트위드 재킷 앞면', width: 800, height: 1060 },
    { file: 'in2', alt: '같은 재킷의 뒷면', width: 480, height: 600 },
    { file: 'in3', alt: '같은 재킷의 밑단 올 풀림', width: 480, height: 600 },
];

// 세로 두 장씩: 스타일링컷, 스튜디오컷, 제품컷
const OUTPUTS: Cut[][] = [
    [
        { file: 'su1', alt: '햇빛 드는 유리 외벽 앞에서 재킷을 입은 모델', width: 660, height: 880 },
        { file: 'st1', alt: '콘크리트 벽 방에서 선글라스와 가방을 더한 모델', width: 660, height: 880 },
    ],
    [
        { file: 'mi1', alt: '흰 배경에서 비스듬히 선 모델 상반신', width: 660, height: 880 },
        { file: 'mi3', alt: '회색 배경에서 재킷 뒷모습이 보이게 돌아선 모델', width: 660, height: 880 },
    ],
    [
        { file: 'gh1', alt: '입체로 세운 재킷 제품컷', width: 660, height: 880 },
        { file: 'fl1', alt: '바닥에 펼친 재킷 제품컷', width: 660, height: 880 },
    ],
];

const CutImage = ({ file, alt, width, height }: Cut) => (
    <Image src={`/landing/cuts/${file}.webp`} alt={alt} width={width} height={height} unoptimized />
);

const CutsSection = () => (
    <section aria-labelledby="cuts-title" className={styles.cuts}>
        <div className={styles.inner}>
            <h2 id="cuts-title">
                <span>옷 한 벌이면</span> <span>필요한 컷이 다 나와요</span>
            </h2>
            <div className={styles.duo}>
                <div>
                    <h3 lang="en">INPUT</h3>
                    <div className={styles.uploads}>
                        {INPUTS.map((cut) => <CutImage key={cut.file} {...cut} />)}
                    </div>
                </div>
                <i className={styles.gap} aria-hidden="true">
                    <ArrowRight size={20} />
                </i>
                <div>
                    <h3 lang="en">OUTPUT</h3>
                    <div className={styles.output}>
                        {OUTPUTS.map((pair, index) => (
                            <div key={pair[0].file} className={styles.pair}>
                                {pair.map((cut) => (
                                    <span key={cut.file} className={cn(index === 2 && styles.product)}>
                                        <CutImage {...cut} />
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </section>
);

export { CutsSection };
