import { VideoContainer } from '@/components/ui/video-container';

// 넓은 화면에서는 영상이 한 화면에 다 들어오도록 높이로도 폭을 묶는다(16:9).
const FilmSection = () => (
    <section
        id="how-it-works"
        aria-label="사용 영상"
        className="relative z-[2] px-5 pt-[clamp(8px,2vw,24px)] pb-[clamp(44px,5vw,64px)] md:px-6"
    >
        <VideoContainer
            src="/video/optimized/wearless-desktop.mp4"
            poster="/video/optimized/wearless-desktop-poster.jpg"
            mobileSrc="/video/optimized/wearless-mobile.mp4"
            mobilePoster="/video/optimized/wearless-mobile-poster.jpg"
            mobileAspectRatio="4/3"
            aspectRatio="16/9"
            borderTone="blue"
            label="옷 사진 업로드부터 상세페이지 완성까지 Wearless 제작 과정 시연 영상"
            className="mx-auto w-full max-w-[560px] md:max-w-[1080px] lg:max-w-[min(1080px,calc((100svh-150px)*16/9))]"
        />
    </section>
);

export { FilmSection };
