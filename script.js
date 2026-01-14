// 질문 데이터를 저장할 배열
let questions = [];
let currentQuestionId = null;
let editingAnswerId = null;

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    loadQuestions();
    setupEventListeners();
    displayQuestions();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    // 질문 등록 폼
    document.getElementById('questionForm').addEventListener('submit', handleQuestionSubmit);
    
    // 모달 내 질문 수정 폼
    document.getElementById('modalQuestionForm').addEventListener('submit', handleModalQuestionSubmit);
    
    // 답변 등록 폼
    document.getElementById('answerForm').addEventListener('submit', handleAnswerSubmit);
    
    // 교과목 필터
    document.getElementById('subjectFilter').addEventListener('change', displayQuestions);
    
    // 모달 닫기
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('questionModal');
        if (event.target === modal) {
            closeModal();
        }
    });
}

// 질문 등록 처리
function handleQuestionSubmit(e) {
    e.preventDefault();
    
    const editingId = document.getElementById('editingQuestionId').value;
    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    const subject = document.getElementById('subject').value;
    
    if (!title || !content || !subject) {
        alert('모든 항목을 입력해주세요.');
        return;
    }
    
    // 수정 모드인 경우
    if (editingId) {
        const question = questions.find(q => q.id === parseInt(editingId));
        if (question) {
            question.subject = subject;
            question.title = title;
            question.content = content;
            question.date = new Date().toLocaleString('ko-KR') + ' (수정됨)';
            saveQuestions();
            displayQuestions();
            
            // 모달이 열려있다면 상세 내용도 업데이트
            if (currentQuestionId === parseInt(editingId)) {
                displayQuestionDetail(parseInt(editingId));
            }
            
            resetQuestionForm();
            alert('질문이 수정되었습니다!');
            return;
        }
    }
    
    // 새 질문 등록
    const question = {
        id: Date.now(),
        subject: subject,
        title: title,
        content: content,
        date: new Date().toLocaleString('ko-KR'),
        answers: []
    };
    
    questions.push(question);
    saveQuestions();
    displayQuestions();
    
    // 폼 초기화
    resetQuestionForm();
    
    alert('질문이 등록되었습니다!');
}

// 질문 폼 초기화
function resetQuestionForm() {
    document.getElementById('questionForm').reset();
    document.getElementById('editingQuestionId').value = '';
    document.getElementById('formTitle').textContent = '새 질문 작성';
    document.getElementById('submitBtn').textContent = '질문 등록';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

// 답변 등록 처리
function handleAnswerSubmit(e) {
    e.preventDefault();
    
    if (!currentQuestionId) {
        alert('질문이 선택되지 않았습니다.');
        return;
    }
    
    const editingId = document.getElementById('editingAnswerId').value;
    const answerContent = document.getElementById('answerContent').value.trim();
    
    if (!answerContent) {
        alert('답변 내용을 입력해주세요.');
        return;
    }
    
    const question = questions.find(q => q.id === currentQuestionId);
    if (!question) {
        alert('질문을 찾을 수 없습니다.');
        return;
    }
    
    // 수정 모드인 경우
    if (editingId) {
        const answer = question.answers.find(a => a.id === parseInt(editingId));
        if (answer) {
            answer.content = answerContent;
            answer.date = new Date().toLocaleString('ko-KR') + ' (수정됨)';
            saveQuestions();
            displayQuestionDetail(currentQuestionId);
            resetAnswerForm();
            alert('답변이 수정되었습니다!');
            return;
        }
    }
    
    // 새 답변 등록
    const answer = {
        id: Date.now(),
        content: answerContent,
        date: new Date().toLocaleString('ko-KR')
    };
    
    question.answers.push(answer);
    saveQuestions();
    displayQuestionDetail(currentQuestionId);
    
    // 답변 입력 필드 초기화
    resetAnswerForm();
    
    alert('답변이 등록되었습니다!');
}

// 답변 폼 초기화
function resetAnswerForm() {
    document.getElementById('answerContent').value = '';
    document.getElementById('editingAnswerId').value = '';
    document.getElementById('answerSubmitBtn').textContent = '답변 등록';
    document.getElementById('cancelAnswerEditBtn').style.display = 'none';
    editingAnswerId = null;
}

// 질문 목록 표시
function displayQuestions() {
    const questionsList = document.getElementById('questionsList');
    const subjectFilter = document.getElementById('subjectFilter').value;
    
    let filteredQuestions = questions;
    if (subjectFilter) {
        filteredQuestions = questions.filter(q => q.subject === subjectFilter);
    }
    
    // 최신순으로 정렬
    filteredQuestions.sort((a, b) => b.id - a.id);
    
    if (filteredQuestions.length === 0) {
        questionsList.innerHTML = '<div class="empty-state"><p>등록된 질문이 없습니다.</p></div>';
        return;
    }
    
    questionsList.innerHTML = filteredQuestions.map(question => `
        <div class="question-item">
            <div class="question-clickable" onclick="openQuestionDetail(${question.id})">
                <div class="question-header">
                    <span class="question-subject">${question.subject}</span>
                </div>
                <div class="question-title">${escapeHtml(question.title)}</div>
                <div class="question-content">${escapeHtml(question.content)}</div>
                <div class="question-footer">
                    <span>${question.date}</span>
                    <span class="answer-count">답변 ${question.answers.length}개</span>
                </div>
            </div>
            <div class="question-actions">
                <button class="btn-icon btn-edit" onclick="event.stopPropagation(); editQuestion(${question.id})" title="수정">
                    ✏️
                </button>
                <button class="btn-icon btn-delete" onclick="event.stopPropagation(); deleteQuestion(${question.id})" title="삭제">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

// 질문 상세 보기
function openQuestionDetail(questionId) {
    // questionId를 숫자로 변환
    const id = typeof questionId === 'string' ? parseInt(questionId) : questionId;
    currentQuestionId = id;
    displayQuestionDetail(id);
    document.getElementById('questionModal').style.display = 'block';
}

// 질문 상세 내용 표시
function displayQuestionDetail(questionId) {
    // questionId를 숫자로 변환
    const id = typeof questionId === 'string' ? parseInt(questionId) : questionId;
    const question = questions.find(q => q.id === id);
    if (!question) {
        alert('질문을 찾을 수 없습니다.');
        return;
    }
    
    // 보기 모드로 전환
    document.getElementById('questionDetail').style.display = 'block';
    document.getElementById('questionEditForm').style.display = 'none';
    document.getElementById('questionActions').style.display = 'block';
    
    const questionDetail = document.getElementById('questionDetail');
    questionDetail.innerHTML = `
        <span class="detail-subject">${question.subject}</span>
        <div class="detail-title">${escapeHtml(question.title)}</div>
        <div class="detail-content">${escapeHtml(question.content)}</div>
        <div class="detail-date">작성일: ${question.date}</div>
    `;
    
    // 답변 목록 표시
    displayAnswers(question.answers);
}

// 답변 목록 표시
function displayAnswers(answers) {
    const answersList = document.getElementById('answersList');
    
    if (answers.length === 0) {
        answersList.innerHTML = '<div class="empty-state"><p>아직 답변이 없습니다. 첫 번째 답변을 작성해보세요!</p></div>';
        return;
    }
    
    // 최신순으로 정렬
    const sortedAnswers = [...answers].sort((a, b) => b.id - a.id);
    
    answersList.innerHTML = sortedAnswers.map(answer => `
        <div class="answer-item">
            <div class="answer-content">${escapeHtml(answer.content)}</div>
            <div class="answer-footer">
                <div class="answer-date">${answer.date}</div>
                <div class="answer-actions">
                    <button class="btn-icon btn-edit" onclick="editAnswer(${answer.id})" title="수정">✏️</button>
                    <button class="btn-icon btn-delete" onclick="deleteAnswer(${answer.id})" title="삭제">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// 모달 닫기
function closeModal() {
    document.getElementById('questionModal').style.display = 'none';
    currentQuestionId = null;
    resetAnswerForm();
    document.getElementById('questionActions').style.display = 'none';
    // 편집 모드였다면 보기 모드로 복귀
    document.getElementById('questionDetail').style.display = 'block';
    document.getElementById('questionEditForm').style.display = 'none';
}

// 질문 수정
function editQuestion(questionId) {
    // questionId를 숫자로 변환
    const id = typeof questionId === 'string' ? parseInt(questionId) : questionId;
    const question = questions.find(q => q.id === id);
    if (!question) {
        alert('질문을 찾을 수 없습니다.');
        return;
    }
    
    document.getElementById('editingQuestionId').value = id;
    document.getElementById('subject').value = question.subject;
    document.getElementById('title').value = question.title;
    document.getElementById('content').value = question.content;
    document.getElementById('formTitle').textContent = '질문 수정';
    document.getElementById('submitBtn').textContent = '질문 수정';
    document.getElementById('cancelEditBtn').style.display = 'inline-block';
    
    // 폼 섹션으로 스크롤
    document.querySelector('.question-form-section').scrollIntoView({ behavior: 'smooth' });
}

// 질문 수정 취소
function cancelQuestionEdit() {
    resetQuestionForm();
}

// 질문 삭제
function deleteQuestion(questionId) {
    if (!confirm('정말로 이 질문을 삭제하시겠습니까?')) {
        return;
    }
    
    // questionId를 숫자로 변환
    const id = typeof questionId === 'string' ? parseInt(questionId) : questionId;
    questions = questions.filter(q => q.id !== id);
    saveQuestions();
    displayQuestions();
    
    // 모달이 열려있다면 닫기
    if (currentQuestionId === id) {
        closeModal();
    }
    
    alert('질문이 삭제되었습니다.');
}

// 모달에서 질문 수정 모드로 전환
function editQuestionFromModal() {
    if (!currentQuestionId) return;
    
    const question = questions.find(q => q.id === currentQuestionId);
    if (!question) {
        alert('질문을 찾을 수 없습니다.');
        return;
    }
    
    // 편집 모드로 전환
    document.getElementById('questionDetail').style.display = 'none';
    document.getElementById('questionActions').style.display = 'none';
    document.getElementById('questionEditForm').style.display = 'block';
    
    // 폼에 기존 값 채우기
    document.getElementById('modalSubject').value = question.subject;
    document.getElementById('modalTitle').value = question.title;
    document.getElementById('modalContent').value = question.content;
    
    // 제목 필드로 포커스 이동
    document.getElementById('modalTitle').focus();
}

// 모달 내 질문 수정 폼 제출 처리
function handleModalQuestionSubmit(e) {
    e.preventDefault();
    
    if (!currentQuestionId) {
        alert('질문이 선택되지 않았습니다.');
        return;
    }
    
    const subject = document.getElementById('modalSubject').value.trim();
    const title = document.getElementById('modalTitle').value.trim();
    const content = document.getElementById('modalContent').value.trim();
    
    if (!title || !content || !subject) {
        alert('모든 항목을 입력해주세요.');
        return;
    }
    
    const question = questions.find(q => q.id === currentQuestionId);
    if (!question) {
        alert('질문을 찾을 수 없습니다.');
        return;
    }
    
    // 질문 업데이트
    question.subject = subject;
    question.title = title;
    question.content = content;
    question.date = new Date().toLocaleString('ko-KR') + ' (수정됨)';
    
    saveQuestions();
    displayQuestions(); // 질문 목록 업데이트
    displayQuestionDetail(currentQuestionId); // 모달 내 상세 내용 업데이트
    
    alert('질문이 수정되었습니다!');
}

// 모달 내 질문 수정 취소
function cancelModalQuestionEdit() {
    if (!currentQuestionId) return;
    displayQuestionDetail(currentQuestionId); // 보기 모드로 복귀
}

// 모달에서 질문 삭제
function deleteQuestionFromModal() {
    if (!currentQuestionId) return;
    deleteQuestion(currentQuestionId);
}

// 답변 수정
function editAnswer(answerId) {
    if (!currentQuestionId) return;
    
    const question = questions.find(q => q.id === currentQuestionId);
    if (!question) return;
    
    const answer = question.answers.find(a => a.id === answerId);
    if (!answer) return;
    
    editingAnswerId = answerId;
    document.getElementById('editingAnswerId').value = answerId;
    document.getElementById('answerContent').value = answer.content;
    document.getElementById('answerSubmitBtn').textContent = '답변 수정';
    document.getElementById('cancelAnswerEditBtn').style.display = 'inline-block';
    
    // 답변 입력 필드로 스크롤
    document.getElementById('answerContent').scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('answerContent').focus();
}

// 답변 삭제
function deleteAnswer(answerId) {
    if (!confirm('정말로 이 답변을 삭제하시겠습니까?')) {
        return;
    }
    
    if (!currentQuestionId) return;
    
    const question = questions.find(q => q.id === currentQuestionId);
    if (!question) return;
    
    question.answers = question.answers.filter(a => a.id !== answerId);
    saveQuestions();
    displayQuestionDetail(currentQuestionId);
    
    alert('답변이 삭제되었습니다.');
}

// 로컬 스토리지에 질문 저장
function saveQuestions() {
    localStorage.setItem('questions', JSON.stringify(questions));
}

// 로컬 스토리지에서 질문 불러오기
function loadQuestions() {
    const savedQuestions = localStorage.getItem('questions');
    if (savedQuestions) {
        questions = JSON.parse(savedQuestions);
    }
}

// XSS 방지를 위한 HTML 이스케이프
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 취소 버튼 이벤트 리스너 추가
document.addEventListener('DOMContentLoaded', function() {
    // 질문 수정 취소 버튼
    document.getElementById('cancelEditBtn').addEventListener('click', cancelQuestionEdit);
    
    // 답변 수정 취소 버튼
    document.getElementById('cancelAnswerEditBtn').addEventListener('click', resetAnswerForm);
});
