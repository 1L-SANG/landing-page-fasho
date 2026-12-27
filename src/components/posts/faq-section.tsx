import { Accordion } from '@/components/ui/accordion';
import type { AccordionItem, AccordionLink } from '@/components/ui/accordion';
import { Section } from '@/components/ui/section';
import { SectionHeader } from '@/components/ui/section-header';
import documents from '../../../content/legal/manifest.json';
import company from '../../../content/legal/company-info.json';

// 링크 라벨과 본문 속 문서 이름을 푸터와 같은 manifest 값으로 맞춘다.
const legalLink = (slug: string): AccordionLink => {
    const doc = documents.find((item) => item.slug === slug);
    if (!doc) throw new Error(`content/legal/manifest.json에 '${slug}' 문서가 없습니다.`);
    return { href: doc.path, label: doc.label };
};

const refundLink = legalLink('refund');
const termsLink = legalLink('terms-seller');
const modelLicenseLink = legalLink('seller-license-terms');

// 가입 크레딧 지급량은 표기하지 않는다. 모바일에서 짧은 어구는 NBSP로 묶는다.
const FAQ_ITEMS: AccordionItem[] = [
    {
        question: '옷 사진은 몇 장이 필요한가요?',
        answer: [
            '대표 색상은 앞면과 뒷면 사진이 최소 한 장씩 필요해요. 다른 색상은 뒷면 디자인이 크게 다르지 않은 이상 앞면만 추가해 주시면 돼요.',
            '바닥에 펼치거나 옷걸이에 걸어서 아이앵글에 맞춰 찍어 주시면 좋아요.',
        ],
    },
    {
        question: '모바일로도 서비스 이용이 가능한가요?',
        answer:
            '모바일로 의류 이미지 업로드까지는 가능해요. 모바일에서 업로드를 마치고 이후 상세페이지 제작은 PC에서 이어가세요.',
    },
    {
        question: '마음에 안 드는 사진만 바꿀 수 있나요?',
        answer: [
            '네. 에디터에서 원하는 사진만 교체하거나, 수정하거나, 새로 만들 수 있어요. 문구와 배치도 직접 고칠 수 있어요.',
            '직접 찍은 이미지 또한 추가로 업로드가 가능해요.',
        ],
    },
    {
        question: '쇼핑몰에는 어떻게 올리나요?',
        answer: [
            '다운로드할 때 스마트스토어, 쿠팡, 카페24 중 업로드할 판매처를 고르면 자동으로 이미지 너비가 맞춰져요.',
            '너비를 직접 지정할 수도 있어요.',
        ],
    },
    {
        question: '광고나 콘텐츠에 활용해도 되나요?',
        answer: '네. 결과물에 대한 권리는 회원님에게 있어요.',
        links: [termsLink, modelLicenseLink],
    },
    {
        question: '올린 사진을 AI 학습에 쓰나요?',
        answer: '아니요. 웨어리스는 올린 사진과 결과물들을 AI 학습에 쓰지 않아요.',
        links: [termsLink],
    },
    {
        question: '결제 전에 무료로 써볼 수 있나요?',
        answer:
            '네. 지금은 처음 가입하는 분께 상세페이지 제작이 가능할 정도의 무료 크레딧을 드리고 있어요.',
    },
    {
        question: '구독을 해지하면 남은 크레딧은 어떻게 되나요?',
        answer: [
            '구독 관리에서 언제든 자동 갱신을 끌 수 있어요. 다음 결제부터 요금이 청구되지 않고, 이미 결제한 기간이 끝날 때까지 남은 크레딧을 언제나 사용할 수 있어요.',
            '구독을 유지하면 남은 구독 크레딧은 다음 달로 넘어가요. 구독이 끝나면 이월분까지 모두 사라져요.',
        ],
        details: {
            label: '추가 구매 크레딧 유효기간',
            text: '2026년 11월 23일 이후 추가로 구매한 크레딧은 구독 중에만 쓸 수 있고, 구독 이용기간 종료 또는 구매일부터 1년 중 먼저 오는 날에 소멸해요. 그 전에 구매한 무기한 크레딧은 기존 조건을 유지해요.',
        },
        links: [refundLink],
    },
    {
        question: '결제 후 환불받을 수 있나요?',
        answer: [
            '크레딧을 하나도 쓰지 않았다면 결제일부터 7일 이내에 전액 환불을 신청할 수 있어요.',
            `고객센터 ${company.email}로 결제일과 금액을 보내주시면 도와드릴게요.`,
        ],
        links: [refundLink],
    },
];

const FAQSection = () => {
    return (
        <Section id="faq" size="compact" aria-labelledby="faq-title" className="border-t border-[rgba(34,42,53,0.08)] bg-[rgba(245,245,247,0.6)] backdrop-blur-[30px]">
            <div className="mx-auto w-full max-w-[760px]">
                <SectionHeader label="FAQ" title="자주 묻는 질문" titleId="faq-title" />
                <Accordion items={FAQ_ITEMS} />
            </div>
        </Section>
    );
};

export { FAQ_ITEMS, FAQSection };
