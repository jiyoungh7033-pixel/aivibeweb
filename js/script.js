// 위로 가기 버튼
const scrollToTopBtn = document.getElementById('scrollToTop');

// 스크롤 이벤트 감지
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        scrollToTopBtn.classList.add('show');
    } else {
        scrollToTopBtn.classList.remove('show');
    }

    // 스크롤 애니메이션
    revealSections();
});

// 버튼 클릭 시 맨 위로 스크롤
scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// 스크롤 애니메이션 함수
function revealSections() {
    const sections = document.querySelectorAll('section');
    const windowHeight = window.innerHeight;

    sections.forEach(section => {
        const sectionTop = section.getBoundingClientRect().top;
        const revealPoint = 150;

        if (sectionTop < windowHeight - revealPoint) {
            section.classList.add('visible');
        }
    });
}

// 페이지 로드 시 첫 화면 섹션 표시
window.addEventListener('load', () => {
    revealSections();
});
