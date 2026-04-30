const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const apiKeyInput = document.getElementById('apiKey');
const prompt1 = document.getElementById('prompt1');
const prompt2 = document.getElementById('prompt2');
const prompt3 = document.getElementById('prompt3');
const generateBtn = document.getElementById('generateBtn');
const copyPromptBtn = document.getElementById('copyPromptBtn');
const chkTistory = document.getElementById('chk-tistory');
const chkBlogspot = document.getElementById('chk-blogspot');
const blogspotTypeRow = document.getElementById('blogspotTypeRow');
const blogspotType = document.getElementById('blogspotType');
const resultsSection = document.getElementById('resultsSection');
const tistoryContent = document.getElementById('tistoryContent');
const blogspotContent = document.getElementById('blogspotContent');
const loadingOverlay = document.getElementById('loadingOverlay');
const toast = document.getElementById('toast');

// API Key Storage
const savedKey = localStorage.getItem('gemini_api_key');
if (savedKey) apiKeyInput.value = savedKey;
apiKeyInput.addEventListener('change', () => localStorage.setItem('gemini_api_key', apiKeyInput.value.trim()));

// UI Logic
function updateUI() {
    blogspotTypeRow.style.display = chkBlogspot.checked ? 'flex' : 'none';
}
chkTistory.addEventListener('change', updateUI);
chkBlogspot.addEventListener('change', updateUI);
updateUI();

// Prompt Helper
function getInstructions() {
    let inst = "";
    if (chkTistory.checked) {
        inst += `\n[티스토리 작성 지침: 병맛/B급 유머 코믹 컨셉]\n`;
        inst += `- [절대 규칙] 이모티콘과 이모지(😊, !! 등)를 단 하나도 사용하지 마세요. 오직 문장과 단어 선택만으로 웃겨야 합니다.\n`;
        inst += `- [톤] 매우 능청스럽고 과장된 '병맛' 스타일의 어조를 사용하세요. (예: "무릎 관절이 자진 퇴사를 선언했다", "경사도가 거의 에베레스트와 맞짱 뜰 기세" 등)\n`;
        inst += `- [드립] 러너들이 공감할 만한 고통과 상황을 유머러스한 비유로 표현하세요.\n`;
        inst += `- [SEO] SEO 키워드는 본문 흐름에 방해되지 않게 아주 자연스럽게 녹여내세요.\n`;
        inst += `- [구조] 제목 -> 서론 -> 본문 -> 결론 -> 해시태그(5-10개).\n`;
    }
    if (chkBlogspot.checked) {
        if (blogspotType.value === 'race') {
            inst += `\n[블로그스팟 대회 안내 지침]\n- SEO 최적화, 한/영 병기, 정보 전달 중심, 일정/접수 강조.\n- 구성: 제목(한/영), 개요(날짜/장소 등), 핵심소개, 코스설명, 접수일정(얼리버드/본접수), 추가정보, 요약, English Summary, 링크 섹션.\n- 톤: 빠르고 직설적.\n`;
        } else {
            inst += `\n[블로그스팟 후기 지침]\n- 화왕산 후기 구조 기반, SEO 최적화, GPX 섹션 상단 배치.\n- 이미지 위치 표시(📸) 및 alt 텍스트 포함.\n- 톤: 현실적이고 직설적, 러너 관점 유머 포함.\n- 구성: 제목(한/영), 코스요약, GPX, 본문(스토리), 난이도, 추천대상, 요약, English Summary.\n`;
        }
    }
    return inst;
}

// Manual Prompt Copy
copyPromptBtn.addEventListener('click', () => {
    const p1 = prompt1.value.trim();
    const p2 = prompt2.value.trim();
    const p3 = prompt3.value.trim();
    if (!p1 && !p2) return showToast('정보를 입력해주세요.', 'error');

    const fullPrompt = `당신은 최고의 블로그 작가입니다. 아래 정보를 바탕으로 포스팅 초안을 작성해주세요.\n${getInstructions()}\n[입력 정보]\n- 주제: ${p1}\n- 상세: ${p2}\n- 요청: ${p3}\n\n마크다운 형식으로 작성해주세요.`;
    
    navigator.clipboard.writeText(fullPrompt).then(() => {
        showToast('프롬프트 복사 완료! 제미나이 웹으로 이동합니다.', 'success');
        setTimeout(() => window.open('https://gemini.google.com', '_blank'), 1000);
    });
});

// Auto Generate
generateBtn.addEventListener('click', async () => {
    const key = apiKeyInput.value.trim();
    if (!key) return showToast('API 키를 입력하거나 수동 모드를 사용하세요.', 'error');
    
    setLoading(true);
    resultsSection.style.display = 'none';
    
    try {
        const fullPrompt = `블로그 포스팅 초안 작성 요청:\n${getInstructions()}\n[입력]\n- 주제: ${prompt1.value}\n- 상세: ${prompt2.value}\n- 요청: ${prompt3.value}\n\n플랫폼별로 구분해서 마크다운으로 작성해줘.`;
        
        const res = await fetch(`${GEMINI_API_BASE}?key=${key}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] })
        });
        
        if (!res.ok) throw new Error('API 요청 실패 (키 또는 할당량 확인)');
        const data = await res.json();
        const result = data.candidates[0].content.parts[0].text;
        
        tistoryContent.innerHTML = result.replace(/\n/g, '<br>');
        tistoryContent.dataset.raw = result;
        resultsSection.style.display = 'block';
        showToast('생성 완료!', 'success');
    } catch (err) {
        showToast(err.message, 'error');
    } finally {
        setLoading(false);
    }
});

function setLoading(on) {
    loadingOverlay.style.display = on ? 'flex' : 'none';
    generateBtn.disabled = on;
}

function showToast(msg, type) {
    toast.textContent = msg;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.className = 'toast', 3000);
}

document.getElementById('copyTistory').addEventListener('click', () => {
    navigator.clipboard.writeText(tistoryContent.dataset.raw);
    showToast('결과 복사 완료!', 'success');
});
document.getElementById('copyBlogspot').addEventListener('click', () => {
    navigator.clipboard.writeText(tistoryContent.dataset.raw);
    showToast('결과 복사 완료!', 'success');
});
