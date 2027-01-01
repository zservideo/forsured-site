// Builds forsured.ai/partners/: the partner hub, plus one page per partner in content/partners/*.json.
// Read content/partners/README.md before adding one. Run through node tools/blog/build.js, which writes
// these files and checks them with --check. To look at unreleased pages without adding them to this
// public repo: node tools/partners/pages.js --preview <drafts folder> <output folder>
const fs = require('fs');
const path = require('path');
const { esc, head, nav, FOOTER, BAND, ORG, WEBSITE, SITE, ROOT } = require('../blog/build');

const URL = '/partners/';
const DIR = path.join(ROOT, 'content', 'partners');
const TITLE = 'Forsured Partners';
const DESC = 'The software companies and insurance brokers that work with Forsured to check contractor COIs against each project\'s requirements, and how to partner with us.';
const CHECKER = 'https://app.forsured.com/check?utm_source=partners&utm_medium=site&utm_campaign=coi_checker';
const JOIN = 'mailto:hello@forsured.ai?subject=Partnering%20with%20Forsured';

// On the hub before the partner has its own page. The claim matches the home page.
const EARLY = [
  { slug: 'procore', name: 'Procore', status: 'Early access', card: 'Keeps project and contractor data aligned with your insurance compliance work. Available to Forsured early access customers.', href: '/blog/procore-coi-tracking/', link: 'How COI tracking works in Procore' },
];

const KINDS = ['integration', 'joint'];
const NEED = ['name', 'kind', 'card', 'metaTitle', 'description', 'h1', 'dek', 'steps', 'fit', 'faq', 'ask'];

function read(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const p = { slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) };
    for (const k of NEED) if (!p[k]) throw new Error(`partners/${f} needs "${k}"`);
    if (!KINDS.includes(p.kind)) throw new Error(`partners/${f}: "kind" is one of ${KINDS.join(', ')}`);
    return { ...p, url: `${URL}${p.slug}/` };
  });
}

const CSS = `
.p-btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.p-sec{padding-top:56px}
.p-sec h2{font-family:var(--serif);font-weight:400;font-size:28px;letter-spacing:-.015em;line-height:1.25}
.p-sec>p{font-size:16px;line-height:1.7;color:var(--mt);margin-top:8px;max-width:700px}
.p-sec a:not(.cta-p):not(.cta-g){text-decoration:underline;text-decoration-color:#FB612A;text-underline-offset:3px}
.p-list{list-style:none;margin-top:20px;border-top:1px solid #E4E7EC}
.p-list li{display:grid;grid-template-columns:220px 1fr;gap:8px 32px;padding:24px 0;border-bottom:1px solid #E4E7EC}
.p-list h3{font-family:var(--serif);font-weight:400;font-size:22px;letter-spacing:-.01em;line-height:1.3;margin-bottom:8px}
.p-list p{font-size:16px;line-height:1.65;color:#344051;max-width:640px}
.p-list p+p{margin-top:8px;font-size:15px}
.p-steps{list-style:none;margin-top:20px;background:#fff;border:1px solid #E4E7EC;border-radius:12px}
.p-steps li{display:grid;grid-template-columns:150px 1fr;gap:4px 24px;padding:22px 24px}
.p-steps li+li{border-top:1px solid #E4E7EC}
.p-steps .who{font-size:14px;font-weight:600;line-height:26px;color:#344051}
.p-steps .us{color:#B03B15}
.p-steps h3{font-size:17px;font-weight:600;line-height:1.5}
.p-steps p{font-size:15px;line-height:1.65;color:var(--mt);margin-top:4px;max-width:640px}
.p-faq h3{font-size:17px;font-weight:600;line-height:1.45;margin-top:24px}
.p-faq h3+p{font-size:16px;line-height:1.7;color:var(--mt);margin-top:6px;max-width:700px}
.p-ask{margin:56px 0 72px;padding:28px;background:#fff;border:1px solid #E4E7EC;border-left:3px solid #FB612A;border-radius:12px}
.p-ask h2{font-family:var(--serif);font-weight:400;font-size:26px;letter-spacing:-.015em;line-height:1.25}
.p-ask p{font-size:16px;line-height:1.7;color:var(--mt);margin-top:8px;max-width:680px}
.p-ask .p-btns{margin-top:20px}
@media(max-width:768px){.p-sec{padding-top:44px}.p-sec h2,.p-ask h2{font-size:24px}.p-list li,.p-steps li{grid-template-columns:1fr;padding:18px 0}.p-steps li{padding:18px}.p-ask{margin:44px 0 56px;padding:18px}.p-btns a{flex:1 1 100%}}
`.trim();

const crumbs = (last) => ({ '@type': 'BreadcrumbList', itemListElement: [['Forsured', '/'], ['Partners', URL], ...(last ? [last] : [])].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${u}` })) });

const row = (p) => `<li><h3>${esc(p.name)}</h3><div>${p.status ? `<span class="label" style="margin-bottom:10px">${esc(p.status)}</span>` : ''}<p>${esc(p.card)}</p><p><a href="${p.href || p.url}">${esc(p.link || `Forsured and ${p.name}`)}</a></p></div></li>`;

const list = (partners) => {
  const has = new Set(partners.map((p) => p.slug));
  return {
    integrations: [...partners.filter((p) => p.kind === 'integration'), ...EARLY.filter((p) => !has.has(p.slug))],
    joint: partners.filter((p) => p.kind === 'joint'),
  };
};

const INTRO = 'Insurance requirements start in a contract, follow the job through your project software, and get fixed by a broker. We partner with the companies that do that work, so checking a contractor COI fits the way you already run a job.';
const BROKERS = "With the general contractor's approval, a broker joins all of its projects or just one, sees each gap with the reason, and works it out with the contractor. Brokers don't pay.";

function hub(partners) {
  const { integrations, joint } = list(partners);
  const graph = [
    { '@type': 'CollectionPage', '@id': `${SITE}${URL}#collection`, name: TITLE, url: `${SITE}${URL}`, description: DESC, publisher: ORG, isPartOf: { '@id': WEBSITE['@id'] }, inLanguage: 'en-US' },
    crumbs(),
    WEBSITE,
  ];
  return `${head({ title: 'Partners: integrations, joint offers and brokers | Forsured', description: DESC, url: URL, image: '/og-image.png', imageAlt: TITLE, type: 'website', md: true, css: CSS, jsonld: { '@context': 'https://schema.org', '@graph': graph } })}
${nav('partners')}

<main id="main" class="edge">
  <header class="index-head">
    <span class="label">Partners</span>
    <h1 style="margin-top:16px">Partners that help close insurance gaps.</h1>
    <p class="dek" style="max-width:700px">${INTRO}</p>
    <div class="p-btns"><a class="cta-p" href="${JOIN}">Partner with us</a><a class="cta-g" href="${esc(CHECKER)}">Check a contractor COI</a></div>
  </header>
  <section class="p-sec" id="integrations" aria-labelledby="p-int">
    <h2 id="p-int">Integrations</h2>
    <p>Software that connects to Forsured, so project and contractor data stays aligned.</p>
    <ul class="p-list">${integrations.map(row).join('')}</ul>
    <p style="margin-top:20px">More integrations are in development. <a href="mailto:hello@forsured.ai?subject=Integration%20request">Tell us what you run</a> and it helps us pick the next one.</p>
  </section>
${joint.length ? `  <section class="p-sec" id="joint" aria-labelledby="p-joint">
    <h2 id="p-joint">Joint offers</h2>
    <p>Separate products that solve neighboring problems, offered together.</p>
    <ul class="p-list">${joint.map(row).join('')}</ul>
  </section>
` : ''}  <section class="p-sec" id="brokers" aria-labelledby="p-brk">
    <h2 id="p-brk">Insurance brokers</h2>
    <p>${BROKERS}</p>
    <p><a href="/#brokers">How Forsured works for brokers</a></p>
  </section>
  <section class="p-ask" aria-labelledby="p-ask">
    <h2 id="p-ask">Want to work together?</h2>
    <p>If you make software contractors, owners or property managers rely on, or you advise them on insurance, email us. Tell us who your customers are and where contractor insurance slows them down.</p>
    <div class="p-btns"><a class="cta-p" href="${JOIN}">Email hello@forsured.ai</a></div>
  </section>
</main>

${BAND}

${FOOTER({ commentary: !partners.length })}`;
}

function partnerPage(p) {
  const mail = `mailto:hello@forsured.ai?subject=${encodeURIComponent(`Forsured and ${p.name}`)}`;
  const graph = [
    { '@type': 'WebPage', '@id': `${SITE}${p.url}#page`, name: p.h1, url: `${SITE}${p.url}`, description: p.description, publisher: ORG, isPartOf: { '@id': WEBSITE['@id'] }, inLanguage: 'en-US' },
    { '@type': 'FAQPage', '@id': `${SITE}${p.url}#faq`, mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    crumbs([p.name, p.url]),
    WEBSITE,
  ];
  return `${head({ title: p.metaTitle, description: p.description, url: p.url, image: '/og-image.png', imageAlt: p.h1, type: 'website', md: true, css: CSS, jsonld: { '@context': 'https://schema.org', '@graph': graph } })}
${nav('partners')}

<main id="main" class="edge">
  <header class="index-head">
    <p class="crumbs"><a href="${URL}">Partners</a> / ${esc(p.name)}</p>
    <span class="label">${p.kind === 'joint' ? 'Joint offer' : 'Integration'}</span>
    <h1 style="margin-top:16px;max-width:860px">${esc(p.h1)}</h1>
    <p class="dek" style="max-width:700px">${esc(p.dek)}</p>
    <div class="p-btns"><a class="cta-p" href="${mail}">Talk to us</a>${p.site ? `<a class="cta-g" href="${esc(p.site)}">Visit ${esc(p.name)}</a>` : `<a class="cta-g" href="${esc(CHECKER)}">Check a contractor COI</a>`}</div>
  </header>
  <section class="p-sec" aria-labelledby="p-how">
    <h2 id="p-how">Who does what</h2>
    <ol class="p-steps">${p.steps.map((s) => `<li><span class="who${s.who === 'Forsured' ? ' us' : ''}">${esc(s.who)}</span><div><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p></div></li>`).join('')}</ol>
  </section>
  <section class="p-sec" aria-labelledby="p-fit">
    <h2 id="p-fit">Who it's for</h2>
    <ul class="p-list">${p.fit.map((f) => `<li><h3>${esc(f.h)}</h3><p>${esc(f.p)}</p></li>`).join('')}</ul>
  </section>
  <section class="p-sec p-faq" aria-labelledby="p-faq">
    <h2 id="p-faq">Common questions</h2>
    ${p.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('\n    ')}
  </section>
  <section class="p-ask" aria-labelledby="p-ask">
    <h2 id="p-ask">${esc(p.ask.h)}</h2>
    <p>${esc(p.ask.p)}</p>
    <div class="p-btns"><a class="cta-p" href="${mail}">Email hello@forsured.ai</a><a class="cta-g" href="${esc(CHECKER)}">Check a contractor COI</a></div>
  </section>
</main>

${FOOTER({ commentary: false })}`;
}

const mdRow = (p) => `- [${p.name}](${SITE}${p.href || p.url})${p.status ? ` (${p.status.toLowerCase()})` : ''}: ${p.card}`;
const mdEnd = `\n\n---\nForsured: construction insurance compliance software. ${SITE} · hello@forsured.ai\n`;

function hubMd(partners) {
  const { integrations, joint } = list(partners);
  return `# ${TITLE}\n\n> ${DESC}\n\n${INTRO}\n\n## Integrations\n\n${integrations.map(mdRow).join('\n')}\n\nMore integrations are in development.${joint.length ? `\n\n## Joint offers\n\n${joint.map(mdRow).join('\n')}` : ''}\n\n## Insurance brokers\n\n${BROKERS}${mdEnd}`;
}

function partnerMd(p) {
  return `# ${p.h1}\n\n> ${p.dek}\n\n## Who does what\n\n${p.steps.map((s, i) => `${i + 1}. **${s.who}: ${s.h}.** ${s.p}`).join('\n')}\n\n## Who it's for\n\n${p.fit.map((f) => `- **${f.h}.** ${f.p}`).join('\n')}\n\n## Common questions\n\n${p.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}\n\n## ${p.ask.h}\n\n${p.ask.p}${mdEnd}`;
}

function build(partners = read(DIR)) {
  const files = new Map([['partners/index.html', hub(partners)], ['partners/index.md', hubMd(partners)]]);
  for (const p of partners) {
    files.set(`partners/${p.slug}/index.html`, partnerPage(p));
    files.set(`partners/${p.slug}/index.md`, partnerMd(p));
  }
  const llms = [`- [${TITLE}](${SITE}${URL}): ${DESC} Markdown: ${SITE}${URL}index.md`, ...partners.map((p) => `- [Forsured and ${p.name}](${SITE}${p.url}): ${p.description} Markdown: ${SITE}${p.url}index.md`)].join('\n');
  return { files, urls: [URL, ...partners.map((p) => p.url)], llms };
}

module.exports = { build, URL };

if (require.main === module) {
  const [flag, drafts, out] = process.argv.slice(2);
  if (flag !== '--preview' || !drafts || !out) {
    console.error('usage: node tools/partners/pages.js --preview <drafts folder> <output folder>');
    process.exit(1);
  }
  const live = read(DIR);
  const draft = read(drafts).filter((d) => !live.some((p) => p.slug === d.slug));
  for (const [rel, content] of build([...live, ...draft]).files) {
    const file = path.join(out, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    console.log(`wrote ${file}`);
  }
}
