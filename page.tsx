'use client';

import { useMemo, useState } from 'react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

type Analysis = {
  company: string;
  role: string;
  score: number;
  keywords: string[];
  resume: string;
  cover: string;
  qa: string;
  questions: string;
};

const profile = {
  name: 'Rohit Gondkar',
  headline: 'Senior Product Manager — Data Analytics & AI Platforms',
  contact: 'Austin, TX | rohitgondkar@gmail.com | (713) 478-2627 | U.S. Citizen | LinkedIn | GitHub | Portfolio',
  summary: 'Senior Technology Product Manager with 15+ years of experience building enterprise data platforms, data warehouses, and SQL-driven analytics. Expert at defining product strategy, translating executive vision into scalable platform capabilities, and building reliable, self-service data platforms with engineering teams. Expert at managing global platforms, including Nike\'s enterprise analytics platform supporting 100+ countries and fintech data platforms processing over 100 million monthly trading events. Strong technical foundation in cloud platforms, APIs, ETL, and data governance. Google Cloud and Generative AI certified, with hands-on experience building AI-powered applications using OpenAI and Claude.',
  skills: [
    'Strategy: Product vision, roadmaps, success metrics, voice of customer, Jira, Aha!, Confluence',
    'Data & Analytics: Enterprise data platforms, SQL, query/reporting performance, data warehousing, governed data',
    'AI / ML: Generative AI, OpenAI, Claude, AI-driven data quality, root-cause analysis, rapid POC prototyping',
    'Pipelines & Cloud: Kafka, Airflow, GCP, AWS, Snowflake, BigQuery, API integrations, CI/CD',
    'Governance: Enterprise data governance, security, data quality, compliance frameworks'
  ],
  bullets: {
    apex: [
      'Core platform capabilities needed a rigorous build-vs-buy decision before investment. Researched options, built POCs, and negotiated contracts with Atlan, Datafold, and Fivetran, accelerating new-client onboarding from one month to one week.',
      'Data-quality defects and code vulnerabilities were surfacing downstream. Led AI adoption by integrating AI-driven checks that validate data quality and flag vulnerabilities before release, reducing downstream rework.',
      'Platform incidents were being caught late. Deployed AI-powered lag monitoring in Datadog and root-cause analysis workflows, reducing incident impact and mean time to resolution.',
      'Regional outage risk threatened client-facing data services. Directed a $2M disaster-recovery program across GCP regions, achieving a 15-minute RTO and 30-second RPO.'
    ],
    five: [
      'Fragmented internal and external data hindered product strategy and executive decisions. Built a centralized inventory-tracking platform integrated into an enterprise data warehouse, improving product-search efficiency 20% and earning a company Gold Medal for Innovation.',
      'Manual tracking of store traffic and logistics created slow, error-prone operations. Developed an AI-driven analytics platform integrating Placer.ai, Motive, and FedEx APIs, eliminating 50+ hours of manual work per week.',
      'E-commerce fulfillment depended on manual intervention. Designed a Kafka-based allocation system that increased fulfillment accuracy and boosted online sales 10%.'
    ],
    nike: [
      'Supply-chain reporting latency slowed global decisions. Led migration from SAP/Teradata to AWS Snowflake and optimized data accessibility, reducing reporting and fulfillment delays from days to hours.',
      'Inventory allocation lacked predictive intelligence. Partnered with data science to implement AI-based demand forecasting, cutting stockouts 25% and improving product availability.',
      'Online fulfillment logic was too centralized. Launched store-based shipping from the nearest retail location, cutting shipping from weeks to days and lifting direct-to-consumer sales 5% quarterly.'
    ],
    gm: [
      'Data silos and reporting inefficiencies inflated operating costs. Led consolidation of third-party systems into a centralized data warehouse and single source of truth, delivering $26M in savings.',
      'Executives relied on slow manual reporting. Built an AI-powered BI dashboard that automated executive reporting, saving 30+ hours per week.'
    ]
  }
};

function extractCompany(text: string) {
  const known = ['Foley', 'SeatGeek', 'Nike', 'Google', 'Amazon', 'Meta', 'OpenAI', 'Datadog', 'Stripe', 'Coinbase', 'Motive', 'Toast', 'Gusto'];
  const found = known.find(k => text.toLowerCase().includes(k.toLowerCase()));
  return found || 'Company';
}

function extractRole(text: string) {
  const m = text.match(/(Senior|Staff|Principal|Lead)?\s*(Technical\s*)?(Product Manager|Product Owner|Program Manager)[^\n,.]*/i);
  return m ? m[0].trim() : 'Product Manager';
}

function pickKeywords(jd: string) {
  const map: Record<string, string[]> = {
    'self-service': ['self-service data platform', 'distributed access', 'paved paths'],
    platform: ['platform capabilities', 'platform roadmap', 'scalability'],
    data: ['enterprise data platform', 'data quality', 'governance'],
    api: ['API access', 'service layer', 'integrations'],
    cloud: ['GCP', 'AWS', 'Snowflake', 'cloud migration'],
    sql: ['SQL', 'query performance', 'reporting performance'],
    ai: ['Generative AI', 'AI-driven root-cause analysis', 'automation'],
    governance: ['data governance', 'ownership model', 'compliance'],
    backlog: ['prioritized backlog', 'acceptance criteria', 'engineering execution'],
    analytics: ['analytics foundation', 'decision speed', 'semantic data'],
    fintech: ['fintech data platform', 'trading events', 'client-facing data services']
  };
  const lower = jd.toLowerCase();
  const out = new Set<string>();
  Object.keys(map).forEach(k => { if (lower.includes(k)) map[k].forEach(v => out.add(v)); });
  if (!out.size) ['product strategy', 'roadmap', 'enterprise data platform', 'self-service', 'SQL', 'cloud'].forEach(v => out.add(v));
  return Array.from(out).slice(0, 14);
}

function analyze(jd: string, link: string): Analysis {
  const text = `${jd} ${link}`;
  const company = extractCompany(text);
  const role = extractRole(text);
  const keywords = pickKeywords(text);
  const lower = text.toLowerCase();
  const score = Math.min(97, 72 + ['data','platform','self-service','api','cloud','sql','ai','governance','backlog','roadmap'].filter(k => lower.includes(k)).length * 3);
  const resume = `${profile.name}\n${profile.headline}\n${profile.contact}\n\nPROFESSIONAL SUMMARY\n${profile.summary}\n\nCORE SKILLS\n${profile.skills.join('\n')}\n\nPROFESSIONAL EXPERIENCE\n\nApex Fintech Solutions — Senior Product Manager, Enterprise Data Platform\n${profile.bullets.apex.map(b => '• ' + b).join('\n')}\n\nFive Below — Senior Technical Product Manager, Supply Chain, Data Ingestion, AI/ML\n${profile.bullets.five.map(b => '• ' + b).join('\n')}\n\nNike — Technical Product Owner, AI-Powered Analytics & Cloud Migration\n${profile.bullets.nike.map(b => '• ' + b).join('\n')}\n\nGeneral Motors — BI & Data Product Lead\n${profile.bullets.gm.map(b => '• ' + b).join('\n')}\n\nAI PROJECTS\n• Apple a Day AI — AI-powered stock-recommendation platform that delivers one curated stock pick per day.\n• Find My Fixer — AI-driven service-provider search tool that lets users compare and export results.\n• HR AI Chatbot — Conversational-AI assistant that automates employee inquiries and improves response times.`;
  const cover = `Application for - ${role}\n\nDear Hiring Manager,\n\nData platforms are at their best when business teams barely notice the plumbing — they just get trusted data, fast. That is exactly why the ${role} opportunity at ${company} stood out to me. My background combines data engineering depth with senior product leadership, which has allowed me to translate executive strategy into platform roadmaps, clear technical requirements, and reliable engineering outcomes.\n\nAt Apex Fintech, I help define and deliver enterprise data platform capabilities across GCP, governance, data quality, disaster recovery, and AI-driven monitoring. At Five Below, I built a centralized inventory visibility platform and integrated APIs across logistics, fleet, and store-traffic data, eliminating 50+ hours of manual work per week. At Nike, I supported global analytics modernization across 100+ countries, reducing reporting and fulfillment delays from days to hours. I would bring that same hands-on platform mindset to ${company}: build reusable capabilities, improve self-service access, and make the data foundation easier for teams to trust and use.\n\nThank you for your consideration. I would welcome the opportunity to discuss how my background can add value to the team.\n\nBest regards,\nRohit Gondkar`;
  const qa = `Tell me about yourself\nI started as a data engineer, building ETL pipelines, data warehouses, and reporting systems. Over time, I moved into product because I enjoyed the bigger problem: turning business strategy into scalable platform capabilities. Today, I work across executive strategy, engineering execution, and self-service data platforms.\n\nWhy this role?\nThis role sits exactly at the intersection of my engineering background and product experience. I enjoy defining product strategy, translating executive vision into platform capabilities, and building reliable self-service data foundations that help teams move faster.\n\nHow do you prioritize the backlog?\nI prioritize capabilities that help multiple teams, reduce future manual work, improve reliability, and create repeatable paved paths. I try not to build one-off reports when the real need is a reusable platform capability.\n\nHow do you work with engineers?\nI bring engineers in early, explain the business outcome, and make trade-offs visible. My technical background helps me discuss architecture, data quality, APIs, cloud, and scalability without turning product into process theater.`;
  const questions = `1. If this platform is successful 18 months from now, what will teams be able to self-serve that they cannot easily do today?\n\n2. Where is the biggest constraint right now: data quality, access patterns, platform reliability, or adoption by business teams?\n\n3. If I joined tomorrow, what is the first platform decision you would want me to help clarify in the first 90 days?`;
  return { company, role, score, keywords, resume, cover, qa, questions };
}

function docFromText(title: string, text: string) {
  const children: Paragraph[] = [];
  text.split('\n').forEach(line => {
    if (!line.trim()) { children.push(new Paragraph({ text: '' })); return; }
    const isHeader = /^[A-Z][A-Z\s&/]+$/.test(line.trim()) || line.includes(' — ');
    children.push(new Paragraph({
      text: line.replace(/^•\s*/, ''),
      bullet: line.startsWith('•') ? { level: 0 } : undefined,
      heading: isHeader && !line.startsWith('Rohit') ? HeadingLevel.HEADING_2 : undefined,
      spacing: { after: 120 }
    }));
  });
  return new Document({ sections: [{ children: [new Paragraph({ children: [new TextRun({ text: title, bold: true, size: 32 })], alignment: AlignmentType.CENTER, spacing: { after: 220 } }), ...children] }] });
}

export default function Home() {
  const [jd, setJd] = useState('');
  const [link, setLink] = useState('');
  const [tab, setTab] = useState<'resume'|'cover'|'qa'|'questions'>('resume');
  const result = useMemo(() => analyze(jd, link), [jd, link]);
  const activeText = tab === 'resume' ? result.resume : tab === 'cover' ? result.cover : tab === 'qa' ? result.qa : result.questions;

  async function downloadDoc(kind: 'resume'|'cover') {
    const text = kind === 'resume' ? result.resume : result.cover;
    const doc = docFromText(kind === 'resume' ? `${profile.name} - Curated Resume` : `${profile.name} - Cover Letter`, text);
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${profile.name.replaceAll(' ', '-')}-${result.company}-${kind === 'resume' ? 'Resume' : 'Cover-Letter'}.docx`);
  }

  function copyText() { navigator.clipboard.writeText(activeText); }

  return <main className="container">
    <section className="hero">
      <div>
        <h1>Rohit Career Agent</h1>
        <p>Paste a job description or job link. Get a curated resume, cover letter, interview prep, smart questions, and DOCX downloads in Rohit's style.</p>
      </div>
      <div className="badge">Built for Senior / Staff Data Platform PM roles</div>
    </section>

    <div className="grid">
      <section className="card">
        <label>Job link</label>
        <input value={link} onChange={e => setLink(e.target.value)} placeholder="Paste LinkedIn, Greenhouse, Lever, Workday, etc." />
        <label>Job description</label>
        <textarea value={jd} onChange={e => setJd(e.target.value)} placeholder="Paste the JD here..." />
        <button onClick={() => setTab('resume')}>Generate Package</button>
        <button className="secondary" onClick={() => { setJd(''); setLink(''); }}>Clear</button>
      </section>

      <section className="card">
        <p>Fit Score</p>
        <div className="score">{result.score}%</div>
        <p><b>Detected:</b> {result.role} at {result.company}</p>
        <p><b>Keywords to emphasize:</b></p>
        <div className="output">{result.keywords.map(k => '• ' + k).join('\n')}</div>
      </section>
    </div>

    <section className="card" style={{ marginTop: 16 }}>
      <div className="tabs">
        {(['resume','cover','qa','questions'] as const).map(t => <button key={t} className={`tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t === 'qa' ? 'Interview Q&A' : t[0].toUpperCase()+t.slice(1)}</button>)}
      </div>
      <button onClick={() => downloadDoc('resume')}>Download Curated Resume</button>
      <button onClick={() => downloadDoc('cover')}>Download Cover Letter</button>
      <button className="secondary" onClick={copyText}>Copy Current Tab</button>
      <div className="output" style={{ marginTop: 14 }}>{activeText}</div>
    </section>
  </main>;
}
