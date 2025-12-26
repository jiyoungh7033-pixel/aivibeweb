// Supabase 설정
var SUPABASE_URL = 'https://zsjxcjostnevugwkpdut.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpzanhjam9zdG5ldnVnd2twZHV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxMTEzMTEsImV4cCI6MjA4MTY4NzMxMX0.wdI26BGHJArlcjXu-X73G3arlRpOHkVbUysXwOCaaAA';

// Supabase 클라이언트 초기화 (전역 변수로 선언)
var supabaseClient;

// Supabase 라이브러리가 로드되었는지 확인
if (typeof window.supabase !== 'undefined') {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase 클라이언트 초기화 완료');
    console.log('Supabase URL:', SUPABASE_URL);
} else {
    console.error('Supabase 라이브러리가 로드되지 않았습니다!');
}

// 편의를 위한 별칭
var supabase = supabaseClient;

// 현재 로그인한 사용자 가져오기
async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

// 로그인 상태 확인
async function checkAuth() {
    const user = await getCurrentUser();
    return user !== null;
}

// 로그아웃
async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error('로그아웃 에러:', error);
        return false;
    }
    return true;
}
