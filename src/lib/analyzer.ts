import { CompanyIntel, generateCompanyIntel } from './companyIntel';
import type { RoundInfo } from './companyIntel';

// ─── Skill Categories & Keywords ─────────────────────────────────────────────

export interface SkillCategory {
    name: string;
    key: keyof ExtractedSkills;
    skills: string[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
    { name: 'Core CS', key: 'coreCS', skills: ['DSA', 'OOP', 'DBMS', 'OS', 'Networks'] },
    { name: 'Languages', key: 'languages', skills: ['Java', 'Python', 'JavaScript', 'TypeScript', 'C++', 'C#', 'Go', 'C'] },
    { name: 'Web', key: 'web', skills: ['React', 'Next.js', 'Node.js', 'Express', 'REST', 'GraphQL'] },
    { name: 'Data', key: 'data', skills: ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis'] },
    { name: 'Cloud/DevOps', key: 'cloud', skills: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Linux'] },
    { name: 'Testing', key: 'testing', skills: ['Selenium', 'Cypress', 'Playwright', 'JUnit', 'PyTest'] },
];

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ExtractedSkills {
    coreCS: string[];
    languages: string[];
    web: string[];
    data: string[];
    cloud: string[];
    testing: string[];
    other: string[];
}

export interface ChecklistItem {
    text: string;
    checked: boolean;
}

export interface RoundChecklist {
    roundTitle: string;
    items: string[];
}

export interface DayPlan {
    day: string;
    focus: string;
    tasks: string[];
}

export interface RoundMapping {
    roundTitle: string;
    focusAreas: string[];
    whyItMatters: string;
}

export interface AnalysisEntry {
    id: string;
    createdAt: string;
    updatedAt: string;
    company: string;
    role: string;
    jdText: string;
    extractedSkills: ExtractedSkills;
    roundMapping: RoundMapping[];
    checklist: RoundChecklist[];
    plan7Days: DayPlan[];
    questions: string[];
    baseScore: number;
    finalScore: number;
    skillConfidenceMap: Record<string, 'know' | 'practice'>;
    companyIntel?: CompanyIntel | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const DEFAULT_OTHER_SKILLS = ['Communication', 'Problem solving', 'Basic coding', 'Projects'];

function emptySkills(): ExtractedSkills {
    return { coreCS: [], languages: [], web: [], data: [], cloud: [], testing: [], other: [] };
}

/** Count how many non-other skills were detected */
function countDetectedSkills(skills: ExtractedSkills): number {
    return skills.coreCS.length + skills.languages.length + skills.web.length +
        skills.data.length + skills.cloud.length + skills.testing.length;
}

/** Get all skills as a flat array */
export function allSkillsFlat(skills: ExtractedSkills): string[] {
    return [
        ...skills.coreCS, ...skills.languages, ...skills.web,
        ...skills.data, ...skills.cloud, ...skills.testing, ...skills.other,
    ];
}

/** Category label map for display */
export const CATEGORY_LABELS: Record<keyof ExtractedSkills, string> = {
    coreCS: 'Core CS',
    languages: 'Languages',
    web: 'Web',
    data: 'Data',
    cloud: 'Cloud/DevOps',
    testing: 'Testing',
    other: 'Other',
};

// ─── Skill Extraction ────────────────────────────────────────────────────────

export function extractSkills(jdText: string): ExtractedSkills {
    const text = jdText.toLowerCase();
    const result = emptySkills();

    for (const category of SKILL_CATEGORIES) {
        const found: string[] = [];
        for (const skill of category.skills) {
            const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pattern = new RegExp(`\\b${escaped}\\b`, 'i');
            if (pattern.test(text)) {
                found.push(skill);
            }
        }
        result[category.key] = found;
    }

    // If no technical skills detected, populate "other" with defaults
    if (countDetectedSkills(result) === 0) {
        result.other = [...DEFAULT_OTHER_SKILLS];
    }

    return result;
}

// ─── Readiness Score ─────────────────────────────────────────────────────────

export function calculateBaseScore(
    skills: ExtractedSkills,
    company: string,
    role: string,
    jdText: string
): number {
    let score = 35;

    // +5 per detected category with skills (max 30)
    const cats: (keyof ExtractedSkills)[] = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing'];
    const categoryCount = cats.filter(k => skills[k].length > 0).length;
    score += Math.min(categoryCount * 5, 30);

    if (company.trim().length > 0) score += 10;
    if (role.trim().length > 0) score += 10;
    if (jdText.length > 800) score += 10;

    return Math.min(score, 100);
}

/** Compute finalScore from baseScore and confidence map */
export function computeFinalScore(
    baseScore: number,
    skills: ExtractedSkills,
    confidenceMap: Record<string, 'know' | 'practice'>
): number {
    let adjusted = baseScore;
    for (const skill of allSkillsFlat(skills)) {
        if (confidenceMap[skill] === 'know') adjusted += 2;
        else adjusted -= 2;
    }
    return Math.max(0, Math.min(100, adjusted));
}

// ─── Round-wise Checklist ────────────────────────────────────────────────────

export function generateChecklist(skills: ExtractedSkills): RoundChecklist[] {
    const has = (arr: string[]) => arr.length > 0;
    const hasSkill = (skill: string) => allSkillsFlat(skills).includes(skill);

    const round1: string[] = [
        'Practice quantitative aptitude (percentages, ratios, averages)',
        'Review logical reasoning patterns',
        'Practice verbal ability and comprehension',
        'Take 3 timed aptitude mock tests',
        'Brush up on basic probability and statistics',
    ];

    const round2: string[] = [
        'Revise arrays, strings, and hashing',
        'Practice linked lists and stacks/queues',
        'Solve 10 tree/graph problems',
        'Practice dynamic programming basics',
        'Review time/space complexity analysis',
    ];
    if (has(skills.coreCS)) {
        if (hasSkill('OOP')) round2.push('Revise OOP principles: SOLID, abstraction, polymorphism');
        if (hasSkill('DBMS')) round2.push('Review normalization, ACID properties, joins');
        if (hasSkill('OS')) round2.push('Revise process scheduling, memory management, deadlocks');
    }

    const round3: string[] = [
        'Prepare a 2-minute project walkthrough',
        'Be ready to explain architecture decisions',
        'Review your resume for consistency',
    ];
    if (has(skills.web)) {
        if (hasSkill('React')) round3.push('Revise React lifecycle, hooks, and state management');
        if (hasSkill('Node.js')) round3.push('Revise Node.js event loop, middleware, Express routing');
        if (hasSkill('REST')) round3.push('Be ready to design a RESTful API for a given problem');
        if (hasSkill('GraphQL')) round3.push('Explain GraphQL vs REST trade-offs');
    }
    if (has(skills.data)) {
        if (hasSkill('SQL')) round3.push('Write complex SQL queries with joins and subqueries');
        if (hasSkill('MongoDB')) round3.push('Explain MongoDB schema design and aggregation pipeline');
    }
    if (has(skills.cloud)) {
        if (hasSkill('Docker')) round3.push('Explain Docker containers, images, and Dockerfile basics');
        if (hasSkill('AWS')) round3.push('Revise key AWS services: EC2, S3, Lambda, RDS');
        if (hasSkill('CI/CD')) round3.push('Describe a CI/CD pipeline you have worked with');
    }
    if (has(skills.testing)) {
        round3.push('Explain your testing strategy and tools used');
    }
    if (has(skills.languages)) {
        if (hasSkill('Java')) round3.push('Revise Java collections, multithreading, and exception handling');
        if (hasSkill('Python')) round3.push('Revise Python generators, decorators, and data structures');
    }

    // Default: if only other skills detected, add generic items
    if (countDetectedSkills(skills) === 0) {
        round3.push('Prepare to discuss personal projects in detail');
        round3.push('Review basic coding concepts and problem-solving approach');
    }

    const round4: string[] = [
        'Prepare "Tell me about yourself" - 90 seconds',
        'Prepare answers for strengths and weaknesses',
        'Research the company mission and recent news',
        'Prepare a "Why this company?" answer',
        'Practice behavioral questions using STAR method',
        'Prepare 2-3 thoughtful questions to ask the interviewer',
    ];

    return [
        { roundTitle: 'Aptitude / Basics', items: round1 },
        { roundTitle: 'DSA + Core CS', items: round2 },
        { roundTitle: 'Tech Interview (Projects + Stack)', items: round3 },
        { roundTitle: 'Managerial / HR', items: round4 },
    ];
}

// ─── 7-Day Plan ──────────────────────────────────────────────────────────────

export function generatePlan(skills: ExtractedSkills): DayPlan[] {
    const has = (arr: string[]) => arr.length > 0;
    const hasSkill = (skill: string) => allSkillsFlat(skills).includes(skill);

    const day1Tasks = [
        'Review quantitative aptitude formulas',
        'Practice 20 logical reasoning questions',
        'Revise verbal ability and reading comprehension',
    ];
    if (has(skills.coreCS)) {
        day1Tasks.push('Revise OOP concepts and SOLID principles');
        if (hasSkill('DBMS')) day1Tasks.push('Review ER diagrams and normalization');
        if (hasSkill('OS')) day1Tasks.push('Revise process management and scheduling');
    }
    if (countDetectedSkills(skills) === 0) {
        day1Tasks.push('Review basic programming concepts');
        day1Tasks.push('Practice simple coding exercises');
    }

    const day2Tasks = [
        'Deep-dive into core CS fundamentals',
        'Review networking basics (TCP/IP, HTTP, DNS)',
    ];
    if (hasSkill('DBMS')) day2Tasks.push('Practice SQL queries: joins, subqueries, window functions');
    if (hasSkill('OS')) day2Tasks.push('Study memory management and virtual memory');
    if (has(skills.data)) day2Tasks.push('Review database indexing and query optimization');
    if (countDetectedSkills(skills) === 0) {
        day2Tasks.push('Practice communication and presentation skills');
    }

    const day3Tasks = [
        'Solve 5 easy + 3 medium array/string problems',
        'Revise sorting algorithms and their complexities',
        'Practice recursion and backtracking problems',
    ];
    if (hasSkill('DSA')) day3Tasks.push('Focus on sliding window and two-pointer patterns');

    const day4Tasks = [
        'Solve 3 medium + 2 hard DSA problems',
        'Practice dynamic programming (knapsack, LCS, LIS)',
        'Revise graph traversal: BFS, DFS, Dijkstra',
    ];
    if (hasSkill('DSA')) day4Tasks.push('Practice tree problems: BST, tries, segment trees');

    const day5Tasks = [
        'Polish your resume - quantify achievements',
        'Prepare a 2-minute project walkthrough',
        'Align resume keywords with the JD',
    ];
    if (has(skills.web)) {
        if (hasSkill('React')) day5Tasks.push('Review your React project: component design, state management');
        if (hasSkill('Node.js')) day5Tasks.push('Review your backend project: API design, error handling');
    }
    if (has(skills.cloud)) {
        day5Tasks.push('Document any deployment/DevOps work you have done');
    }

    const day6Tasks = [
        'Practice 5 behavioral questions using STAR method',
        'Do a mock whiteboard coding session (30 min)',
        'Prepare "Tell me about yourself" and "Why this company?"',
    ];
    if (has(skills.web)) day6Tasks.push('Practice system design: design a URL shortener or chat app');
    if (has(skills.data)) day6Tasks.push('Practice designing a database schema from scratch');
    if (has(skills.testing)) day6Tasks.push('Prepare to explain your testing methodology');

    const day7Tasks = [
        'Review all weak areas identified during the week',
        'Take a full-length mock test',
        'Review and organize notes',
        'Get a good night of sleep and prepare logistics',
    ];
    if (has(skills.web)) day7Tasks.push('Quick revision: React hooks / Node.js event loop / REST principles');
    if (has(skills.cloud)) day7Tasks.push('Quick revision: Docker commands, AWS services overview');

    return [
        { day: 'Day 1', focus: 'Basics + Aptitude', tasks: day1Tasks },
        { day: 'Day 2', focus: 'Core CS Fundamentals', tasks: day2Tasks },
        { day: 'Day 3', focus: 'DSA - Easy to Medium', tasks: day3Tasks },
        { day: 'Day 4', focus: 'DSA - Medium to Hard', tasks: day4Tasks },
        { day: 'Day 5', focus: 'Projects + Resume Alignment', tasks: day5Tasks },
        { day: 'Day 6', focus: 'Mock Interview Practice', tasks: day6Tasks },
        { day: 'Day 7', focus: 'Revision + Weak Areas', tasks: day7Tasks },
    ];
}

// ─── Interview Questions ─────────────────────────────────────────────────────

const QUESTION_BANK: Record<string, string[]> = {
    DSA: [
        'How would you optimize search in a sorted array?',
        'Explain the difference between BFS and DFS with use cases.',
        'How does a hash map handle collisions?',
        'What is dynamic programming? Walk through a classic DP problem.',
    ],
    OOP: [
        'Explain the four pillars of OOP with examples.',
        'What is the difference between abstraction and encapsulation?',
        'Explain SOLID principles with a real-world example.',
    ],
    DBMS: [
        'What are ACID properties? Why are they important?',
        'Explain normalization up to 3NF with examples.',
        'What is the difference between a clustered and non-clustered index?',
    ],
    OS: [
        'What is a deadlock? How can it be prevented?',
        'Explain process vs thread with real-world analogies.',
        'What is virtual memory and how does paging work?',
    ],
    Networks: [
        'Explain the OSI model layers briefly.',
        'What happens when you type a URL in the browser?',
    ],
    Java: [
        'What is the difference between ArrayList and LinkedList in Java?',
        'Explain garbage collection in Java.',
    ],
    Python: [
        'What are Python decorators and when would you use them?',
        'Explain list comprehension vs generator expressions.',
    ],
    JavaScript: [
        'Explain closures in JavaScript with an example.',
        'What is the event loop and how does async/await work?',
    ],
    TypeScript: [
        'What are generics in TypeScript and why are they useful?',
        'Explain the difference between interface and type in TypeScript.',
    ],
    React: [
        'Explain state management options in React (useState, Context, Redux).',
        'What is the virtual DOM and how does reconciliation work?',
        'How do React hooks replace class component lifecycle methods?',
    ],
    'Next.js': [
        'Explain the difference between SSR, SSG, and ISR in Next.js.',
    ],
    'Node.js': [
        'Explain the Node.js event loop and non-blocking I/O.',
        'How would you handle errors in an Express middleware chain?',
    ],
    REST: [
        'Design a RESTful API for a to-do application.',
        'What is the difference between PUT and PATCH?',
    ],
    GraphQL: [
        'When would you choose GraphQL over REST?',
    ],
    SQL: [
        'Explain indexing and when it improves performance.',
        'Write a query to find the second-highest salary using SQL.',
    ],
    MongoDB: [
        'When would you prefer MongoDB over a relational database?',
        'Explain the aggregation pipeline in MongoDB.',
    ],
    PostgreSQL: [
        'What are PostgreSQL-specific features that set it apart from MySQL?',
    ],
    Docker: [
        'What is the difference between a Docker image and a container?',
        'How would you optimize a Dockerfile for a Node.js app?',
    ],
    AWS: [
        'Explain the difference between EC2, Lambda, and ECS.',
        'How would you design a scalable architecture on AWS?',
    ],
    Kubernetes: [
        'What problem does Kubernetes solve? Explain pods and services.',
    ],
    'CI/CD': [
        'Describe a CI/CD pipeline you have set up or worked with.',
        'What is the difference between continuous delivery and continuous deployment?',
    ],
    Selenium: [
        'How does Selenium WebDriver interact with the browser?',
    ],
    Cypress: [
        'What are the advantages of Cypress over Selenium for frontend testing?',
    ],
    // Fallback for "other" skills
    Communication: [
        'Describe a time you explained a complex technical concept to a non-technical person.',
    ],
    'Problem solving': [
        'Walk me through your approach to solving a problem you have never seen before.',
    ],
    'Basic coding': [
        'Write a function to check if a string is a palindrome.',
    ],
    Projects: [
        'Tell me about a project you are most proud of and why.',
    ],
};

const GENERIC_QUESTIONS = [
    'Tell me about a challenging project you worked on.',
    'How do you approach debugging a complex issue?',
    'Explain a time you had to learn a new technology quickly.',
    'What is your approach to writing clean, maintainable code?',
    'How do you handle disagreements in a team setting?',
];

export function generateQuestions(skills: ExtractedSkills): string[] {
    const questions: string[] = [];

    for (const category of Object.values(skills)) {
        for (const skill of category) {
            const skillQuestions = QUESTION_BANK[skill];
            if (skillQuestions) {
                questions.push(...skillQuestions);
            }
        }
    }

    if (questions.length < 10) {
        for (const q of GENERIC_QUESTIONS) {
            if (questions.length >= 10) break;
            questions.push(q);
        }
    }

    const shuffled = questions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 10);
}

// ─── Round Mapping (flattened from CompanyIntel) ─────────────────────────────

function buildRoundMapping(intel: CompanyIntel | null, skills: ExtractedSkills): RoundMapping[] {
    if (intel) {
        return intel.rounds.map((r: RoundInfo) => ({
            roundTitle: r.title,
            focusAreas: extractFocusAreas(r.title, skills),
            whyItMatters: r.why,
        }));
    }
    // Default 4-round mapping when no company provided
    return [
        { roundTitle: 'Online Assessment', focusAreas: ['Aptitude', 'DSA basics'], whyItMatters: 'Filters candidates based on speed and foundational problem-solving.' },
        { roundTitle: 'Technical Round', focusAreas: ['DSA', 'Core CS'], whyItMatters: 'Tests depth of understanding in algorithms and computer science fundamentals.' },
        { roundTitle: 'Project Discussion', focusAreas: ['Projects', 'Stack depth'], whyItMatters: 'Validates real-world experience and ability to explain technical decisions.' },
        { roundTitle: 'HR / Managerial', focusAreas: ['Behavioral', 'Culture fit'], whyItMatters: 'Assesses communication, cultural alignment, and long-term potential.' },
    ];
}

function extractFocusAreas(roundTitle: string, skills: ExtractedSkills): string[] {
    const title = roundTitle.toLowerCase();
    const areas: string[] = [];
    if (title.includes('dsa') || title.includes('aptitude') || title.includes('assessment')) areas.push('DSA', 'Aptitude');
    if (title.includes('technical') || title.includes('coding')) areas.push('Problem Solving');
    if (title.includes('project') || title.includes('system')) areas.push('Projects', 'System Design');
    if (title.includes('hr') || title.includes('culture') || title.includes('managerial') || title.includes('founder')) areas.push('Behavioral', 'Communication');
    if (areas.length === 0) areas.push('General');
    return areas;
}

// ─── Full Analysis ───────────────────────────────────────────────────────────

export function runAnalysis(company: string, role: string, jdText: string): AnalysisEntry {
    const extractedSkills = extractSkills(jdText);
    const baseScore = calculateBaseScore(extractedSkills, company, role, jdText);
    const checklist = generateChecklist(extractedSkills);
    const plan7Days = generatePlan(extractedSkills);
    const questions = generateQuestions(extractedSkills);
    const companyIntel = generateCompanyIntel(company, jdText, extractedSkills);
    const roundMapping = buildRoundMapping(companyIntel, extractedSkills);

    // Initialize confidence map: all "practice" by default
    const skillConfidenceMap: Record<string, 'know' | 'practice'> = {};
    for (const skill of allSkillsFlat(extractedSkills)) {
        skillConfidenceMap[skill] = 'practice';
    }

    const finalScore = computeFinalScore(baseScore, extractedSkills, skillConfidenceMap);
    const now = new Date().toISOString();

    return {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        company,
        role,
        jdText,
        extractedSkills,
        roundMapping,
        checklist,
        plan7Days,
        questions,
        baseScore,
        finalScore,
        skillConfidenceMap,
        companyIntel,
    };
}
