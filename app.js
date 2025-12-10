// DOM 요소
const yearSelect = document.getElementById('year');
const monthSelect = document.getElementById('month');
const daySelect = document.getElementById('day');
const hourSelect = document.getElementById('hour');
const calculateBtn = document.getElementById('calculate-btn');
const loadingDiv = document.getElementById('loading');
const resultDiv = document.getElementById('result');

// 콤보박스 초기화
function initializeComboBoxes() {
    // 년도 (1900 ~ 현재년도 + 10년)
    const currentYear = new Date().getFullYear();
    for (let year = currentYear + 10; year >= 1900; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year + '년';
        if (year === currentYear - 30) option.selected = true;
        yearSelect.appendChild(option);
    }

    // 월 (1-12)
    for (let month = 1; month <= 12; month++) {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = month + '월';
        monthSelect.appendChild(option);
    }

    // 일 (1-31)
    for (let day = 1; day <= 31; day++) {
        const option = document.createElement('option');
        option.value = day;
        option.textContent = day + '일';
        daySelect.appendChild(option);
    }

    // 시 (0-23)
    const hourNames = [
        '자시(23-01시)', '축시(01-03시)', '인시(03-05시)', '묘시(05-07시)',
        '진시(07-09시)', '사시(09-11시)', '오시(11-13시)', '미시(13-15시)',
        '신시(15-17시)', '유시(17-19시)', '술시(19-21시)', '해시(21-23시)'
    ];

    for (let i = 0; i < 24; i++) {
        const option = document.createElement('option');
        option.value = i;
        const hourIndex = Math.floor((i + 1) / 2) % 12;
        option.textContent = `${i}시 (${hourNames[hourIndex]})`;
        hourSelect.appendChild(option);
    }
}

// 사주 분석 및 운세 생성
async function analyzeSaju() {
    const year = parseInt(yearSelect.value);
    const month = parseInt(monthSelect.value);
    const day = parseInt(daySelect.value);
    const hour = parseInt(hourSelect.value);
    const gender = document.getElementById('gender').value;

    // 유효성 검사
    if (!year || !month || !day || hour === null) {
        alert('생년월일시를 모두 입력해주세요.');
        return;
    }

    // 로딩 표시
    loadingDiv.style.display = 'block';
    resultDiv.style.display = 'none';

    // 약간의 지연 (사용자 경험)
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
        // 사주 계산
        const saju = sajuCalculator.calculateSaju(year, month, day, hour);

        // 사주 명식 표시
        displaySajuPillars(saju);

        // 기본 분석 표시
        const basicAnalysis = sajuCalculator.getBasicAnalysis(saju, gender);
        document.getElementById('analysis-content').innerHTML = basicAnalysis;

        // 운세 생성
        const fortune = await generateFortune(saju, gender, year, month, day);
        document.getElementById('fortune-content').innerHTML = fortune;

        // 결과 표시
        loadingDiv.style.display = 'none';
        resultDiv.style.display = 'block';

        // 결과로 스크롤
        resultDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });

    } catch (error) {
        console.error('사주 분석 오류:', error);
        alert('사주 분석 중 오류가 발생했습니다.');
        loadingDiv.style.display = 'none';
    }
}

// 사주 명식 표시
function displaySajuPillars(saju) {
    document.getElementById('year-stem').textContent = saju.year.stem;
    document.getElementById('year-branch').textContent = saju.year.branch;

    document.getElementById('month-stem').textContent = saju.month.stem;
    document.getElementById('month-branch').textContent = saju.month.branch;

    document.getElementById('day-stem').textContent = saju.day.stem;
    document.getElementById('day-branch').textContent = saju.day.branch;

    document.getElementById('hour-stem').textContent = saju.hour.stem;
    document.getElementById('hour-branch').textContent = saju.hour.branch;
}

// 운세 생성 (룰 기반)
async function generateFortune(saju, gender, year, month, day) {
    const dayStem = saju.day.stem;
    const dayBranch = saju.day.branch;
    const elements = sajuCalculator.interpretElements(saju.elements);

    let fortune = '';

    // 성격 및 기질
    fortune += '<h3>성격 및 기질</h3>';
    fortune += getPersonalityAnalysis(dayStem, elements.strongest);

    // 직업 운
    fortune += '<h3>직업 운</h3>';
    fortune += getCareerFortune(dayStem, elements);

    // 재물 운
    fortune += '<h3>재물 운</h3>';
    fortune += getWealthFortune(saju, elements);

    // 연애 및 결혼 운
    fortune += '<h3>연애 및 결혼 운</h3>';
    fortune += getLoveFortune(dayStem, gender, elements);

    // 건강 운
    fortune += '<h3>건강 운</h3>';
    fortune += getHealthFortune(elements);

    // 인생 조언
    fortune += '<h3>인생 조언</h3>';
    fortune += getLifeAdvice(elements);

    return fortune;
}

// 성격 분석
function getPersonalityAnalysis(dayStem, strongestElement) {
    const personalities = {
        '갑': '큰 나무처럼 곧고 정직하며, 리더십이 강합니다. 원칙을 중요시하고 책임감이 강한 성격입니다.',
        '을': '초목처럼 유연하고 섬세하며, 적응력이 뛰어납니다. 예술적 감각이 있고 타인을 배려하는 성격입니다.',
        '병': '태양처럼 밝고 열정적이며, 사교성이 좋습니다. 활동적이고 진취적인 성격으로 주목받기를 좋아합니다.',
        '정': '촛불처럼 따뜻하고 섬세하며, 감수성이 풍부합니다. 예의 바르고 문화 예술에 관심이 많습니다.',
        '무': '산처럼 든든하고 포용력이 있으며, 신뢰감을 줍니다. 중재자 역할을 잘하고 안정을 추구합니다.',
        '기': '대지처럼 포근하고 현실적이며, 실용적입니다. 섬세하고 계획적이며 저축을 잘합니다.',
        '경': '금속처럼 강하고 명확하며, 결단력이 있습니다. 정의감이 강하고 원칙을 고수하는 성격입니다.',
        '신': '보석처럼 세련되고 예리하며, 완벽주의 성향이 있습니다. 감각이 뛰어나고 미적 감각이 좋습니다.',
        '임': '큰 물처럼 지혜롭고 포용력이 있으며, 통찰력이 뛰어납니다. 학문을 좋아하고 깊이 있는 사고를 합니다.',
        '계': '빗물처럼 부드럽고 순응적이며, 상상력이 풍부합니다. 직관력이 뛰어나고 감성적입니다.'
    };

    let text = `<p>${personalities[dayStem]}</p>`;

    // 강한 오행에 따른 추가 성격 분석
    const elementTraits = {
        '목': '성장하고 발전하려는 욕구가 강하며, 새로운 것에 도전하는 것을 좋아합니다.',
        '화': '열정적이고 활동적이며, 사람들과 어울리는 것을 즐깁니다.',
        '토': '안정을 추구하고 신중하며, 주변을 돌보는 성향이 있습니다.',
        '금': '명확하고 단호하며, 정의와 원칙을 중시합니다.',
        '수': '지혜롭고 사려 깊으며, 깊이 있는 사고를 합니다.'
    };

    text += `<p>${elementTraits[strongestElement]}</p>`;

    return text;
}

// 직업운
function getCareerFortune(dayStem, elements) {
    const careerByElement = {
        '목': '교육, 출판, 언론, 환경, 디자인, 건축, 의료 분야',
        '화': '예술, 연예, 마케팅, 영업, 정치, IT, 서비스업',
        '토': '부동산, 건설, 금융, 농업, 요식업, 상담, 중개업',
        '금': '법조, 경찰, 군인, 금융, 제조, 기계, 스포츠',
        '수': '학문, 연구, 무역, 물류, 관광, 예술, 상담'
    };

    const strongest = elements.strongest;
    let text = `<p>당신에게 적합한 직업 분야는 <strong>${careerByElement[strongest]}</strong> 등입니다.</p>`;

    if (parseFloat(elements.percentages[strongest]) > 35) {
        text += `<p>${strongest} 기운이 강하므로 관련 분야에서 큰 성공을 거둘 가능성이 높습니다. 리더십을 발휘할 수 있는 위치에 오를 수 있습니다.</p>`;
    } else {
        text += `<p>오행의 균형이 잘 맞아 다양한 분야에서 능력을 발휘할 수 있습니다. 여러 직무를 경험하며 자신의 길을 찾아가는 것이 좋습니다.</p>`;
    }

    return text;
}

// 재물운
function getWealthFortune(saju, elements) {
    const strongest = elements.strongest;
    let text = '';

    const wealthByElement = {
        '목': '꾸준한 성장을 통해 재물을 모으는 타입입니다. 장기 투자나 사업 확장에 유리합니다.',
        '화': '활발한 활동을 통해 재물을 얻습니다. 다만 지출도 많으므로 재정 관리가 필요합니다.',
        '토': '안정적으로 재물을 모으는 타입입니다. 부동산이나 예금 등 안전한 투자가 적합합니다.',
        '금': '결단력 있는 투자로 재물을 얻을 수 있습니다. 단기 투자보다는 중장기 투자가 유리합니다.',
        '수': '지혜로운 판단으로 재물을 모읍니다. 다양한 수입원을 만드는 것이 좋습니다.'
    };

    text += `<p>${wealthByElement[strongest]}</p>`;

    // 오행 균형에 따른 재물운
    if (parseFloat(elements.percentages['토']) > 25) {
        text += `<p>토 기운이 강해 재물을 모으고 관리하는 능력이 뛰어납니다. 저축과 투자에 신중하고 계획적입니다.</p>`;
    }

    if (parseFloat(elements.percentages['수']) > 25) {
        text += `<p>수 기운이 강해 유동적인 재물 운용이 가능합니다. 다양한 재테크 방법을 시도해보는 것이 좋습니다.</p>`;
    }

    return text;
}

// 연애 및 결혼운
function getLoveFortune(dayStem, gender, elements) {
    let text = '';

    const loveByElement = {
        '목': '천천히 발전하는 관계를 선호하며, 성실하고 책임감 있는 연애를 합니다.',
        '화': '열정적이고 로맨틱한 연애를 추구합니다. 다만 식을 때도 빠를 수 있으니 주의가 필요합니다.',
        '토': '안정적이고 현실적인 관계를 중요시합니다. 오래 사귀고 결혼하는 타입입니다.',
        '금': '명확하고 솔직한 관계를 선호합니다. 자존심이 강해 갈등이 생길 수 있으니 유연함이 필요합니다.',
        '수': '감성적이고 깊이 있는 관계를 추구합니다. 정신적 교감을 중요시합니다.'
    };

    text += `<p>${loveByElement[elements.strongest]}</p>`;

    // 성별에 따른 추가 조언
    if (gender === 'male') {
        text += `<p>배우자를 선택할 때 서로의 가치관과 생활 방식을 충분히 이해하는 것이 중요합니다.</p>`;
    } else {
        text += `<p>파트너와의 소통과 이해를 바탕으로 한 관계가 오래 지속됩니다.</p>`;
    }

    return text;
}

// 건강운
function getHealthFortune(elements) {
    let text = '';
    const weakest = elements.weakest;

    const healthByElement = {
        '목': '간, 담낭, 눈, 근육 관련 부위를 주의해야 합니다. 스트레스 관리가 중요합니다.',
        '화': '심장, 혈압, 순환기 계통을 주의해야 합니다. 과로를 피하고 충분한 휴식이 필요합니다.',
        '토': '소화기 계통, 비장, 위장을 주의해야 합니다. 규칙적인 식사와 운동이 중요합니다.',
        '금': '호흡기, 피부, 대장 관련 부위를 주의해야 합니다. 환기와 습도 관리에 신경써야 합니다.',
        '수': '신장, 방광, 생식기 계통을 주의해야 합니다. 수분 섭취와 하체 보온이 중요합니다.'
    };

    text += `<p>${weakest} 기운이 약하므로 ${healthByElement[weakest]}</p>`;

    text += `<p>균형 잡힌 식사와 규칙적인 운동, 충분한 수면을 통해 건강을 유지하세요. 정기적인 건강 검진도 권장합니다.</p>`;

    return text;
}

// 인생 조언
function getLifeAdvice(elements) {
    let text = '';
    const strongest = elements.strongest;
    const weakest = elements.weakest;

    text += `<p><strong>${strongest}</strong> 기운이 강한 만큼, 이를 잘 활용하되 지나치지 않도록 조절하는 것이 중요합니다.</p>`;

    text += `<p><strong>${weakest}</strong> 기운을 보강하기 위해 관련된 색상(`;

    const colors = {
        '목': '초록색, 청색',
        '화': '빨간색, 보라색',
        '토': '노란색, 갈색',
        '금': '흰색, 금색',
        '수': '검정색, 남색'
    };

    text += `${colors[weakest]})을 활용하거나, 관련 방위(`;

    const directions = {
        '목': '동쪽',
        '화': '남쪽',
        '토': '중앙',
        '금': '서쪽',
        '수': '북쪽'
    };

    text += `${directions[weakest]})를 의식하면 도움이 됩니다.</p>`;

    text += `<p>자신의 강점을 살리되, 부족한 부분을 보완하려는 노력을 게을리하지 마세요. 균형 잡힌 삶이 행복한 삶입니다.</p>`;

    return text;
}

// 이벤트 리스너
calculateBtn.addEventListener('click', analyzeSaju);

// 초기화
initializeComboBoxes();
