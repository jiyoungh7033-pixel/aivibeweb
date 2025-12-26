// 회원가입 폼 처리
if (document.getElementById('signupForm')) {
    const signupForm = document.getElementById('signupForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 에러/성공 메시지 초기화
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const passwordConfirm = document.getElementById('passwordConfirm').value;

        // 유효성 검사
        if (!email || !password || !passwordConfirm) {
            errorMessage.textContent = '모든 필드를 입력해주세요.';
            errorMessage.style.display = 'block';
            return;
        }

        if (password.length < 6) {
            errorMessage.textContent = '비밀번호는 최소 6자 이상이어야 합니다.';
            errorMessage.style.display = 'block';
            return;
        }

        if (password !== passwordConfirm) {
            errorMessage.textContent = '비밀번호가 일치하지 않습니다.';
            errorMessage.style.display = 'block';
            return;
        }

        try {
            // 버튼 비활성화
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = '가입 중...';

            // 회원가입 실행
            const { data, error } = await supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    emailRedirectTo: window.location.origin + '/login.html'
                }
            });

            // 버튼 복원
            submitBtn.disabled = false;
            submitBtn.textContent = '가입하기';

            if (error) {
                console.error('Supabase 에러:', error);
                throw error;
            }

            console.log('회원가입 성공:', data);

            // 회원가입 성공
            successMessage.textContent = '회원가입이 완료되었습니다! 로그인 페이지로 이동합니다...';
            successMessage.style.display = 'block';

            // 폼 초기화
            signupForm.reset();

            // 2초 후 로그인 페이지로 이동
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);

        } catch (error) {
            console.error('회원가입 에러 전체:', error);
            console.error('에러 메시지:', error.message);
            console.error('에러 상태:', error.status);

            // 버튼 복원
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.textContent = '가입하기';

            // 에러 메시지 처리
            let errorText = '회원가입 중 오류가 발생했습니다.';

            if (error.message.includes('already registered') || error.message.includes('User already registered')) {
                errorText = '이미 가입된 이메일입니다.';
            } else if (error.message.includes('invalid email') || error.message.includes('Invalid email')) {
                errorText = '유효하지 않은 이메일 형식입니다.';
            } else if (error.message.includes('Password should be')) {
                errorText = '비밀번호는 최소 6자 이상이어야 합니다.';
            } else if (error.message) {
                errorText = `오류: ${error.message}`;
            }

            errorMessage.textContent = errorText;
            errorMessage.style.display = 'block';
        }
    });
}

// 로그인 폼 처리
if (document.getElementById('loginForm')) {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 에러/성공 메시지 초기화
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // 유효성 검사
        if (!email || !password) {
            errorMessage.textContent = '이메일과 비밀번호를 입력해주세요.';
            errorMessage.style.display = 'block';
            return;
        }

        try {
            // 로그인 실행
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });

            if (error) {
                throw error;
            }

            // 로그인 성공
            successMessage.textContent = '로그인 성공! 게시판으로 이동합니다...';
            successMessage.style.display = 'block';

            // 1초 후 게시판으로 이동
            setTimeout(() => {
                window.location.href = 'board.html';
            }, 1000);

        } catch (error) {
            console.error('로그인 에러:', error);

            // 에러 메시지 처리
            let errorText = '로그인 중 오류가 발생했습니다.';

            if (error.message.includes('Invalid login credentials')) {
                errorText = '이메일 또는 비밀번호가 올바르지 않습니다.';
            } else if (error.message.includes('Email not confirmed')) {
                errorText = '이메일 인증이 필요합니다. 이메일을 확인해주세요.';
            } else if (error.message) {
                errorText = error.message;
            }

            errorMessage.textContent = errorText;
            errorMessage.style.display = 'block';
        }
    });
}

// 페이지 로드 시 로그인 상태 확인 (게시판 페이지용)
async function initAuthCheck() {
    const currentPath = window.location.pathname;

    // 게시판 페이지인 경우 로그인 확인
    if (currentPath.includes('board.html') ||
        currentPath.includes('board-detail.html') ||
        currentPath.includes('board-write.html')) {

        const isAuthenticated = await checkAuth();

        if (!isAuthenticated) {
            alert('로그인이 필요한 페이지입니다.');
            window.location.href = 'login.html';
        }
    }
}

// 헤더 인증 섹션 업데이트
async function updateAuthHeader() {
    const authSection = document.getElementById('authSection');
    if (!authSection) return;

    const user = await getCurrentUser();

    if (user) {
        // 로그인 상태
        const userEmail = user.email;
        const userInitial = userEmail.charAt(0).toUpperCase();

        authSection.innerHTML = `
            <div class="user-info">
                <div class="user-avatar" title="${userEmail}">${userInitial}</div>
                <span class="user-email">${userEmail}</span>
                <button class="btn-logout" onclick="handleLogout()">로그아웃</button>
            </div>
        `;
    } else {
        // 비로그인 상태
        authSection.innerHTML = `
            <a href="login.html" class="auth-icon" title="로그인">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
            </a>
        `;
    }
}

// 로그아웃 처리
async function handleLogout() {
    const confirmed = confirm('로그아웃 하시겠습니까?');
    if (!confirmed) return;

    const success = await signOut();

    if (success) {
        alert('로그아웃되었습니다.');
        window.location.href = 'index.html';
    } else {
        alert('로그아웃 중 오류가 발생했습니다.');
    }
}

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', () => {
    initAuthCheck();
    updateAuthHeader();
});
