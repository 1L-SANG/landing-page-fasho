import type { Metadata } from "next";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { JsonLd } from "@/components/common/JsonLd";
import { AuthProvider } from "@/components/auth/auth-provider";
import { APP_URL } from "@/lib/app-url";
import { GOOGLE_SITE_VERIFICATION, NAVER_SITE_VERIFICATION, SITE_URL } from "@/lib/site";
import company from "../../content/legal/company-info.json";
import "./globals.css";

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Wearless',
  alternateName: '웨어리스',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.svg`,
  email: company.email,
  legalName: company.name,
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.address,
    addressCountry: 'KR',
  },
  telephone: company.phone,
  identifier: {
    '@type': 'PropertyValue',
    name: '사업자등록번호',
    value: company.businessRegistrationNumber,
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Wearless',
  alternateName: '웨어리스',
  url: SITE_URL,
  inLanguage: 'ko-KR',
};

export const metadata: Metadata = {
  title: "Wearless | 의류쇼핑몰 전문 상세페이지 AI",
  description:
    "스튜디오, 모델, 조명 없이. 제품 사진만 찍으세요. 쇼핑몰 셀러를 위한 AI 서비스.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  verification: GOOGLE_SITE_VERIFICATION || NAVER_SITE_VERIFICATION
    ? {
        google: GOOGLE_SITE_VERIFICATION || undefined,
        other: NAVER_SITE_VERIFICATION
          ? { 'naver-site-verification': NAVER_SITE_VERIFICATION }
          : undefined,
      }
    : undefined,
  openGraph: {
    title: 'Wearless | 의류쇼핑몰 전문 상세페이지 AI',
    description: '스튜디오, 모델, 조명 없이. 제품 사진만 찍으세요. 쇼핑몰 셀러를 위한 AI 서비스.',
    url: SITE_URL,
    siteName: 'Wearless',
    images: [
      {
        url: '/og-image.jpg?v=black-250-medium-20260924',
        width: 1280,
        height: 720,
        alt: 'Wearless — 쇼핑몰 촬영의 새로운 기준',
      },
    ],
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wearless | 의류쇼핑몰 전문 상세페이지 AI',
    description: '스튜디오, 모델, 조명 없이. 제품 사진만 찍으세요. 쇼핑몰 셀러를 위한 AI 서비스.',
    images: ['/og-image.jpg?v=black-250-medium-20260924'],
  },
  icons: {
    icon: [{ url: "/favicon.png?v=black-250-solid-white-20260924", type: "image/png" }],
    shortcut: ["/favicon.png?v=black-250-solid-white-20260924"],
    apple: [{ url: "/favicon.png?v=black-250-solid-white-20260924" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 시작하기를 누르기 전에 앱 주소 연결(DNS, 보안 연결)을 미리 열어 첫 요청을 앞당긴다. */}
        <link rel="preconnect" href={APP_URL} />
        {/* 글꼴을 CSS보다 먼저 받기 시작해 기기 글꼴로 보이는 시간을 줄인다. globals.css의 주소와 같아야 한다. */}
        <link rel="preload" href="/fonts/PretendardVariable-ks.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              const origin = performance.timeOrigin || (Date.now() - performance.now());
              const phase = (origin - Date.UTC(2026, 0, 1)) / 1000;
              document.documentElement.style.setProperty('--wl-t', phase.toFixed(3));
            })();`,
          }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-TGVNWXLW10"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-TGVNWXLW10');
            `,
          }}
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {/* AuthProvider 가 Header 를 감싸야 한다 — 로그인 버튼이 이 컨텍스트의 openLogin 을
            부르고, 모달도 이 안에서 렌더된다. */}
        <AuthProvider>
          {/* 키보드 사용자가 헤더 메뉴를 건너뛰어 본문으로 바로 가게 한다(포커스될 때만 보임). */}
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-6 focus:z-[60] focus:inline-flex focus:h-10 focus:items-center focus:rounded-full focus:bg-white focus:px-4 focus:text-[15px] focus:leading-none focus:font-semibold focus:text-[#1A1A1A] focus:shadow-[0_12px_32px_rgba(34,42,53,0.14)]"
          >
            본문 바로가기
          </a>
          <Header />
          <main id="main" className="relative">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
