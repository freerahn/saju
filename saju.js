// 천간 (Heavenly Stems)
const HEAVENLY_STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];

// 지지 (Earthly Branches)
const EARTHLY_BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];

// 천간 오행
const STEM_ELEMENTS = {
    '갑': '목', '을': '목',
    '병': '화', '정': '화',
    '무': '토', '기': '토',
    '경': '금', '신': '금',
    '임': '수', '계': '수'
};

// 지지 오행
const BRANCH_ELEMENTS = {
    '인': '목', '묘': '목',
    '사': '화', '오': '화',
    '진': '토', '술': '토', '축': '토', '미': '토',
    '신': '금', '유': '금',
    '자': '수', '해': '수'
};

// 월별 지지 (절입일 고려 안함, 간단한 계산)
const MONTH_BRANCHES = ['인', '묘', '진', '사', '오', '미', '신', '유', '술', '해', '자', '축'];

// 시진별 지지
const HOUR_BRANCHES = {
    23: '자', 0: '자', 1: '축', 2: '축',
    3: '인', 4: '인', 5: '묘', 6: '묘',
    7: '진', 8: '진', 9: '사', 10: '사',
    11: '오', 12: '오', 13: '미', 14: '미',
    15: '신', 16: '신', 17: '유', 18: '유',
    19: '술', 20: '술', 21: '해', 22: '해'
};

class SajuCalculator {
    constructor() {
        this.baseYear = 1984; // 갑자년 기준
    }

    // 연간지 계산
    getYearPillar(year) {
        const yearOffset = (year - 4) % 60;
        const stemIndex = yearOffset % 10;
        const branchIndex = yearOffset % 12;

        return {
            stem: HEAVENLY_STEMS[stemIndex],
            branch: EARTHLY_BRANCHES[branchIndex]
        };
    }

    // 월간지 계산
    getMonthPillar(year, month) {
        const yearStemIndex = (year - 4) % 10;

        // 월간 계산: 년간에 따라 월간이 정해짐
        const monthStemBase = (yearStemIndex % 5) * 2;
        const monthStemIndex = (monthStemBase + month - 1) % 10;

        // 월지는 고정 (절입일 미고려)
        const branchIndex = (month + 1) % 12;

        return {
            stem: HEAVENLY_STEMS[monthStemIndex],
            branch: MONTH_BRANCHES[branchIndex]
        };
    }

    // 일간지 계산 (그레고리력 기준)
    getDayPillar(year, month, day) {
        // 기준일: 1900년 1월 1일 = 갑진일
        const baseDate = new Date(1900, 0, 1);
        const targetDate = new Date(year, month - 1, day);

        const diffTime = targetDate - baseDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        // 1900년 1월 1일은 갑진일 (천간 0, 지지 4)
        const stemIndex = (0 + diffDays) % 10;
        const branchIndex = (4 + diffDays) % 12;

        return {
            stem: HEAVENLY_STEMS[stemIndex < 0 ? stemIndex + 10 : stemIndex],
            branch: EARTHLY_BRANCHES[branchIndex < 0 ? branchIndex + 12 : branchIndex]
        };
    }

    // 시간지 계산
    getHourPillar(hour, dayStem) {
        // 시지 결정
        const branch = HOUR_BRANCHES[hour];

        // 시간 계산: 일간에 따라 시간이 정해짐
        const dayStemIndex = HEAVENLY_STEMS.indexOf(dayStem);
        const hourBranchIndex = EARTHLY_BRANCHES.indexOf(branch);

        const hourStemBase = (dayStemIndex % 5) * 2;
        const hourStemIndex = (hourStemBase + hourBranchIndex) % 10;

        return {
            stem: HEAVENLY_STEMS[hourStemIndex],
            branch: branch
        };
    }

    // 전체 사주 계산
    calculateSaju(year, month, day, hour) {
        const yearPillar = this.getYearPillar(year);
        const monthPillar = this.getMonthPillar(year, month);
        const dayPillar = this.getDayPillar(year, month, day);
        const hourPillar = this.getHourPillar(hour, dayPillar.stem);

        return {
            year: yearPillar,
            month: monthPillar,
            day: dayPillar,
            hour: hourPillar,
            elements: this.analyzeElements(yearPillar, monthPillar, dayPillar, hourPillar)
        };
    }

    // 오행 분석
    analyzeElements(year, month, day, hour) {
        const elements = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };

        // 천간 오행 (가중치 높음)
        elements[STEM_ELEMENTS[year.stem]] += 1.5;
        elements[STEM_ELEMENTS[month.stem]] += 1.5;
        elements[STEM_ELEMENTS[day.stem]] += 2; // 일간이 가장 중요
        elements[STEM_ELEMENTS[hour.stem]] += 1.5;

        // 지지 오행
        elements[BRANCH_ELEMENTS[year.branch]] += 1;
        elements[BRANCH_ELEMENTS[month.branch]] += 1;
        elements[BRANCH_ELEMENTS[day.branch]] += 1;
        elements[BRANCH_ELEMENTS[hour.branch]] += 1;

        return elements;
    }

    // 오행 해석
    interpretElements(elements) {
        const total = Object.values(elements).reduce((a, b) => a + b, 0);
        const percentages = {};

        for (let element in elements) {
            percentages[element] = ((elements[element] / total) * 100).toFixed(1);
        }

        // 가장 강한 오행과 약한 오행 찾기
        const strongest = Object.keys(elements).reduce((a, b) =>
            elements[a] > elements[b] ? a : b
        );
        const weakest = Object.keys(elements).reduce((a, b) =>
            elements[a] < elements[b] ? a : b
        );

        return {
            percentages,
            strongest,
            weakest
        };
    }

    // 사주 기본 분석
    getBasicAnalysis(saju, gender) {
        const dayStem = saju.day.stem;
        const elements = this.interpretElements(saju.elements);

        let analysis = `<h3>일간(日干): ${dayStem}${STEM_ELEMENTS[dayStem]}</h3>`;
        analysis += `<p>당신의 일간은 <strong>${dayStem}(${STEM_ELEMENTS[dayStem]})</strong>입니다. 일간은 나 자신을 의미하며, 사주 분석의 기준점입니다.</p>`;

        analysis += `<h3>오행 분포</h3>`;
        analysis += `<ul>`;
        for (let element in elements.percentages) {
            analysis += `<li><strong>${element}:</strong> ${elements.percentages[element]}%</li>`;
        }
        analysis += `</ul>`;

        analysis += `<p><strong>가장 강한 오행:</strong> ${elements.strongest} (${elements.percentages[elements.strongest]}%)</p>`;
        analysis += `<p><strong>가장 약한 오행:</strong> ${elements.weakest} (${elements.percentages[elements.weakest]}%)</p>`;

        // 오행 균형 판단
        if (parseFloat(elements.percentages[elements.strongest]) > 40) {
            analysis += `<p>⚠️ ${elements.strongest} 기운이 너무 강합니다. ${this.getBalancingElement(elements.strongest)} 기운을 보강하면 좋습니다.</p>`;
        } else if (parseFloat(elements.percentages[elements.weakest]) < 10) {
            analysis += `<p>⚠️ ${elements.weakest} 기운이 부족합니다. ${elements.weakest} 기운을 보강하면 좋습니다.</p>`;
        } else {
            analysis += `<p>✅ 오행의 균형이 비교적 잘 맞는 사주입니다.</p>`;
        }

        return analysis;
    }

    // 균형을 맞추는 오행
    getBalancingElement(strongElement) {
        const control = {
            '목': '금',
            '화': '수',
            '토': '목',
            '금': '화',
            '수': '토'
        };
        return control[strongElement];
    }
}

// 전역 인스턴스
const sajuCalculator = new SajuCalculator();
