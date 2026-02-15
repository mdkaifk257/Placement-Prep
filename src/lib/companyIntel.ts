import type { ExtractedSkills } from './analyzer';

// ─── Types ───────────────────────────────────────────────────────────────────

export type CompanySize = 'Startup' | 'Mid-size' | 'Enterprise';

export interface RoundInfo {
    round: number;
    title: string;
    why: string;
}

export interface CompanyIntel {
    name: string;
    industry: string;
    size: CompanySize;
    sizeLabel: string;
    hiringFocus: string;
    rounds: RoundInfo[];
}

// ─── Known Company Database ──────────────────────────────────────────────────

const ENTERPRISE_COMPANIES = new Set([
    'google', 'amazon', 'microsoft', 'meta', 'apple', 'netflix', 'oracle',
    'ibm', 'salesforce', 'adobe', 'vmware', 'cisco', 'intel', 'qualcomm',
    'samsung', 'uber', 'airbnb', 'stripe', 'paypal', 'visa', 'mastercard',
    'infosys', 'tcs', 'wipro', 'hcl', 'cognizant', 'capgemini', 'accenture',
    'deloitte', 'pwc', 'kpmg', 'ey', 'ernst & young',
    'jpmorgan', 'goldman sachs', 'morgan stanley', 'barclays',
    'walmart', 'target', 'flipkart', 'swiggy', 'zomato', 'paytm',
    'razorpay', 'phonepe', 'cred', 'dream11', 'byju', 'unacademy',
    'zoho', 'freshworks', 'atlassian', 'github', 'twitter', 'linkedin',
    'spotify', 'shopify', 'databricks', 'snowflake', 'twilio',
]);

const MIDSIZE_COMPANIES = new Set([
    'thoughtspot', 'postman', 'browserstack', 'hasura', 'razorpay',
    'slice', 'groww', 'upstox', 'lenskart', 'meesho', 'nykaa',
    'dunzo', 'rapido', 'ola', 'instamojo', 'clasplus',
]);

// ─── Industry Inference ──────────────────────────────────────────────────────

function inferIndustry(company: string, jdText: string): string {
    const combined = `${company} ${jdText}`.toLowerCase();

    if (/fintech|payment|banking|finance|trading|wallet/.test(combined)) return 'FinTech / Financial Services';
    if (/ecommerce|e-commerce|retail|shopping|marketplace/.test(combined)) return 'E-Commerce / Retail';
    if (/health|medical|pharma|biotech|wellness/.test(combined)) return 'Healthcare / HealthTech';
    if (/edtech|education|learning|tutor|academy/.test(combined)) return 'EdTech / Education';
    if (/logistics|delivery|supply chain|shipping|fleet/.test(combined)) return 'Logistics / Supply Chain';
    if (/media|content|streaming|entertainment|gaming/.test(combined)) return 'Media / Entertainment';
    if (/cloud|saas|platform|infrastructure|devops/.test(combined)) return 'Cloud / SaaS';
    if (/ai|machine learning|data science|nlp|deep learning/.test(combined)) return 'AI / Machine Learning';
    if (/security|cyber|encryption|identity/.test(combined)) return 'Cybersecurity';
    return 'Technology Services';
}

// ─── Company Size Classification ─────────────────────────────────────────────

function classifyCompanySize(company: string): { size: CompanySize; sizeLabel: string } {
    const lower = company.toLowerCase().trim();

    if (ENTERPRISE_COMPANIES.has(lower)) {
        return { size: 'Enterprise', sizeLabel: '2000+ employees' };
    }
    if (MIDSIZE_COMPANIES.has(lower)) {
        return { size: 'Mid-size', sizeLabel: '200-2000 employees' };
    }
    return { size: 'Startup', sizeLabel: '<200 employees' };
}

// ─── Hiring Focus ────────────────────────────────────────────────────────────

function getHiringFocus(size: CompanySize): string {
    switch (size) {
        case 'Enterprise':
            return 'Structured process with heavy emphasis on DSA, core CS fundamentals, and scalable system design. Expect multiple technical rounds with standardized evaluation criteria.';
        case 'Mid-size':
            return 'Balanced approach combining problem-solving ability with practical engineering skills. Look for questions blending DSA with real-world scenarios and stack-specific depth.';
        case 'Startup':
            return 'Practical problem solving and stack depth over theoretical knowledge. Expect hands-on coding challenges, project discussions, and culture-fit conversations. Move fast, ship often.';
    }
}

// ─── Round Mapping ───────────────────────────────────────────────────────────

function generateRoundMapping(size: CompanySize, skills: ExtractedSkills): RoundInfo[] {
    const hasWeb = skills.web.length > 0;
    const hasCloud = skills.cloud.length > 0;
    const hasData = skills.data.length > 0;
    const hasSkill = (skill: string) => {
        const all = [
            ...skills.coreCS, ...skills.languages, ...skills.web,
            ...skills.data, ...skills.cloud, ...skills.testing, ...skills.other,
        ];
        return all.includes(skill);
    };

    if (size === 'Enterprise') {
        const rounds: RoundInfo[] = [
            {
                round: 1,
                title: 'Online Assessment (DSA + Aptitude)',
                why: 'Enterprise companies filter at scale. This round tests raw problem-solving speed and eliminates candidates who lack foundational algorithmic thinking.',
            },
            {
                round: 2,
                title: 'Technical Round 1 (DSA + Core CS)',
                why: 'Deep-dive into data structures, algorithms, and core CS concepts. Interviewers assess your ability to reason through edge cases and optimize solutions.',
            },
        ];

        if (hasWeb || hasCloud) {
            rounds.push({
                round: 3,
                title: 'Technical Round 2 (Projects + System Design)',
                why: 'Evaluates how you apply knowledge to real systems. Expect questions about your tech stack choices, trade-offs, and architecture decisions.',
            });
        } else {
            rounds.push({
                round: 3,
                title: 'Technical Round 2 (Projects + Domain)',
                why: 'Validates hands-on experience through project discussions. Be ready to explain your contribution, challenges faced, and lessons learned.',
            });
        }

        rounds.push({
            round: 4,
            title: 'HR / Managerial Round',
            why: 'Cultural alignment and behavioral assessment. Enterprise teams value collaboration, communication, and long-term growth mindset.',
        });

        return rounds;
    }

    if (size === 'Mid-size') {
        const rounds: RoundInfo[] = [
            {
                round: 1,
                title: 'Coding Challenge (Problem Solving)',
                why: 'Mid-size companies value practical coding ability. Expect problems that blend algorithmic thinking with real-world constraints.',
            },
        ];

        if (hasWeb || hasData) {
            rounds.push({
                round: 2,
                title: 'Tech Deep-dive (Stack + Projects)',
                why: 'Your tech stack knowledge matters here. Be ready for hands-on questions about the frameworks and tools listed in the JD.',
            });
        } else {
            rounds.push({
                round: 2,
                title: 'Technical Discussion (CS + Projects)',
                why: 'Combines theoretical knowledge with practical experience. Expect follow-up questions that drill into your project architecture.',
            });
        }

        rounds.push({
            round: 3,
            title: 'Culture Fit + Managerial',
            why: 'Mid-size teams are tight-knit. They assess whether you align with their pace, values, and collaborative style.',
        });

        return rounds;
    }

    // Startup
    const rounds: RoundInfo[] = [];

    if (hasSkill('React') || hasSkill('Node.js') || hasSkill('Python') || hasSkill('JavaScript')) {
        rounds.push({
            round: 1,
            title: 'Practical Coding (Live Build)',
            why: 'Startups need builders. This round tests whether you can write production-ready code under time pressure using your primary stack.',
        });
    } else {
        rounds.push({
            round: 1,
            title: 'Technical Assessment (Problem Solving)',
            why: 'Startups value getting things done. Expect problems that mirror real tasks you would encounter on the job.',
        });
    }

    rounds.push({
        round: 2,
        title: 'System Discussion + Architecture',
        why: 'At a startup, every engineer impacts architecture. This round tests your ability to think about scalability, trade-offs, and design decisions.',
    });

    rounds.push({
        round: 3,
        title: 'Culture Fit + Founder Chat',
        why: 'Startups hire for alignment. The founders want to know you share their mission, can handle ambiguity, and thrive in a fast-moving environment.',
    });

    return rounds;
}

// ─── Main Export ─────────────────────────────────────────────────────────────

export function generateCompanyIntel(
    company: string,
    jdText: string,
    skills: ExtractedSkills
): CompanyIntel | null {
    if (!company.trim()) return null;

    const { size, sizeLabel } = classifyCompanySize(company);
    const industry = inferIndustry(company, jdText);
    const hiringFocus = getHiringFocus(size);
    const rounds = generateRoundMapping(size, skills);

    return {
        name: company.trim(),
        industry,
        size,
        sizeLabel,
        hiringFocus,
        rounds,
    };
}
