#!/usr/bin/env node
// Builds the Forsured blog from content/blog/*.md into static pages GitHub Pages can serve:
//   blog/index.html             the blog index (knowledge center)
//   blog/<slug>/index.html      one page per post, with BlogPosting, FAQPage and breadcrumb JSON-LD
//   blog/feed.xml               RSS 2.0 feed with the full text of every post
//   blog/<slug>/index.md        the post as plain Markdown, linked as an alternate for AI answer engines
//   sitemap.xml, robots.txt, llms.txt, llms-full.txt   search and answer-engine discovery files
//
//   node tools/blog/build.js           write everything
//   node tools/blog/build.js --check   exit 1 if any generated file is out of date (tests run this)
//
// A post is a Markdown file whose first lines are a JSON front-matter block between `---` lines.
// See content/blog/README.md for the fields and the writing rules.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'content', 'blog');
const SITE = 'https://forsured.ai';
const CHECK = process.argv.includes('--check');
const aeo = require('./aeo');
const { readAuthors } = aeo;

// Ask the Construction Guy videos (content/videos.json). A line `::video <id>` in a post body embeds one.
const VIDEO_FILE = path.join(ROOT, 'content', 'videos.json');
const VIDEO_DATA = fs.existsSync(VIDEO_FILE) ? JSON.parse(fs.readFileSync(VIDEO_FILE, 'utf8')) : { videos: {} };
const VIDEO_LINE = /^::video ([\w-]{11})$/;
function video(id) {
  const v = VIDEO_DATA.videos[id];
  if (!v) throw new Error(`video ${id} is not in content/videos.json`);
  return v;
}
const videoIds = (body) => [...body.matchAll(/^::video ([\w-]{11})$/gm)].map((m) => m[1]);
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const watchUrl = (id) => `https://www.youtube.com/shorts/${id}`;
// A video can opt out of the host (`"host": false`, e.g. a Forsured channel video with no presenter);
// then there is no disclosure line. `"series"` sets the caption label, and `"summary"` stands in where
// there is no word-for-word transcript (it is never presented as one).
const hasHost = (v) => v.host !== false;
const disclosure = (v = {}) => (hasHost(v) ? `${VIDEO_DATA.host.name}, ${VIDEO_DATA.host.role}. ${VIDEO_DATA.host.disclosure}` : '');
const series = (v) => v.series || 'Ask the Construction Guy';
const videoText = (v) => (v.transcript ? `> Transcript: ${v.transcript}` : `Summary: ${v.summary}`);
// Click to play: only the poster image loads with the page. The YouTube player (and its cookies-free
// embed) loads after a reader presses play, so a video costs a post nothing until someone watches it.
function videoBlock(id, brief = false) {
  const v = video(id);
  const poster = `https://i.ytimg.com/vi/${id}/${v.poster || 'oardefault'}.jpg`;
  const [w, h] = v.poster === 'maxresdefault' ? [1280, 720] : [1080, 1920];
  return `<figure class="video" id="video-${id}">
<div class="video-frame"><a class="video-play" href="${watchUrl(id)}" data-video="${id}" data-title="${esc(v.title)}" aria-label="Play video: ${esc(v.title)} (${clock(v.seconds)})"><img src="${poster}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"/><span class="video-btn" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M6 3.5v13l11-6.5z" fill="#fff"/></svg></span></a></div>
<figcaption><strong>${esc(series(v))}:</strong> ${esc(v.title)} (${clock(v.seconds)}).${v.summary && !brief ? ` ${esc(v.summary)}` : ''}${disclosure(v) ? ` ${esc(disclosure(v))}` : ''}</figcaption>
${v.transcript ? `<details class="video-transcript"><summary>Read the transcript</summary><blockquote><p>${esc(v.transcript)}</p></blockquote></details>` : ''}
</figure>`;
}

// ---------- announcement media (launch posts) ----------
// Styles ship only on posts that use these blocks, so other posts keep their page weight.
const MEDIA_CSS = `/* Announcement posts: feature panel (video beside the week's numbers), press cards, LinkedIn card, comments, pull quotes */
.feat{display:grid;grid-template-columns:270px 1fr;gap:32px;align-items:start;margin:32px 0 0;padding:24px;background:#2C2D29;border-radius:12px;color:#fff}
.feat .video{width:270px;margin:0}
.feat .video-frame{border-color:#3C3D37}
.feat .video figcaption{font-size:12.5px;line-height:18px;color:rgba(255,255,255,.66);margin-top:10px}
.feat h2{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:rgba(255,255,255,.7);padding-top:4px}
.feat-stats{list-style:none;margin-top:12px}
.feat-stats li{display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:baseline;padding:14px 0;border-top:1px solid rgba(255,255,255,.12)}
.feat-stats li:first-child{border-top:0}
.feat-stats strong{white-space:nowrap;font-family:var(--serif);font-weight:400;font-size:30px;line-height:1.1;letter-spacing:-.02em;color:#fff}
.feat-stats span{font-size:14.5px;line-height:1.5;color:rgba(255,255,255,.82)}
.feat-stats a{color:#fff;text-decoration:underline;text-decoration-color:#FB612A;text-underline-offset:3px}
.feat-links{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.feat-links .cta-g{background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}
.feat-links .cta-g:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.6)}
.prose .press{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.prose .press li+li{margin-top:0}
.press-a{display:flex;flex-direction:column;height:100%;padding:20px;background:#fff;border:1px solid #E4E7EC;border-radius:12px;text-decoration:none!important;transition:border-color .15s}
.press-a:hover{border-color:#FB612A}
.press-o{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#344051}
.prose .press-t{border:0;padding:0;margin:10px 0 0;color:var(--tx);font-family:var(--serif);font-size:20px;line-height:1.35;letter-spacing:-.01em}
.press-m{margin-top:12px;font-size:13px;line-height:1.5;color:var(--mt)}
.press-n{margin-top:4px;font-size:13px;line-height:1.5;color:var(--mt)}
.press-r{margin-top:auto;padding-top:14px;font-size:14px;font-weight:500;color:#FB612A}
.li-card{padding:24px;background:#fff;border:1px solid #E4E7EC;border-radius:12px}
.li-h{display:flex;align-items:center;gap:12px;font-size:15px;line-height:1.4;color:var(--tx)}
.li-ico{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:8px;background:#2C2D29;color:#fff;flex:none}
.li-r{display:block;font-size:13px;color:var(--mt)}
.prose .li-q{border:0;padding:0;margin-top:16px;color:var(--tx);font-size:17px;line-height:1.7}
.li-ask{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;margin-top:20px;padding-top:16px;border-top:1px solid #E4E7EC}
.prose .li-ask p{font-size:15px;line-height:1.5;color:#344051;max-width:420px}
.li-ask .cta-p{color:#fff;text-decoration:none}
.prose .shout{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.prose .shout li+li{margin-top:0}
.shout li{display:flex;flex-direction:column;padding:16px 18px;background:#FBF8F3;border:1px solid #EFE7DA;border-radius:10px}
.prose .shout blockquote{border:0;padding:0;color:var(--tx);font-size:15px;line-height:1.6}
.shout-n{margin-top:10px;font-size:13px;font-weight:600;color:#344051}
.shout-c{font-size:12.5px;color:var(--mt)}
.prose .hero{margin:28px 0}
.prose .pull{border-left:3px solid #FB612A;padding:2px 0 2px 20px}
.prose .pull p{font-family:var(--serif);font-size:21px;line-height:1.5;letter-spacing:-.01em;color:var(--tx)}
@media(max-width:768px){.feat{grid-template-columns:1fr;gap:20px;padding:20px}.feat .video{margin:0 auto}.prose .press,.prose .shout{grid-template-columns:1fr}.feat-stats li{grid-template-columns:80px 1fr;gap:12px}.feat-stats strong{font-size:24px}}
@media(max-width:400px){.feat{padding:16px 12px}.feat .video{width:100%;max-width:270px}.li-card{padding:18px}.li-ask .cta-p{white-space:normal;height:auto;min-height:44px;padding:10px 14px}}
`;
// A line on its own like `::coverage` renders that list from the post's front matter, so a post can carry
// press coverage, a LinkedIn post, network comments and pull quotes without repeating markup. Every
// item must be real and linked to where it was published. Headlines, quotes and comments sit in
// <blockquote> because they are kept word for word.
const MEDIA_LINE = /^::(coverage|linkedin|shoutouts|quotes|hero)$/;
const MEDIA_LINE_ANY = /^::(coverage|linkedin|shoutouts|quotes|hero)$/m;
const needList = (p, key) => {
  const v = p && p[key];
  if (!v || (Array.isArray(v) && !v.length)) throw new Error(`${p ? p.slug : 'post'}: ::${key} needs "${key}" in the front matter`);
  return v;
};
const LI_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>';
function mediaBlock(kind, p, feed) {
  if (kind === 'coverage') {
    const items = needList(p, 'coverage');
    if (feed) return `<ul>${items.map((c) => `<li><a href="${esc(c.url)}">${esc(c.outlet)}: ${esc(c.title)}</a>${c.author ? `, by ${esc(c.author)}` : ''}, ${esc(c.date)}</li>`).join('')}</ul>`;
    return `<ul class="press" aria-label="Press coverage">${items.map((c) => `<li class="press-i"><a class="press-a" href="${esc(c.url)}"><span class="press-o">${esc(c.outlet)}</span><blockquote class="press-t"><p>${esc(c.title)}</p></blockquote><span class="press-m">${c.author ? `${esc(c.author)} · ` : ''}${esc(c.date)}</span>${c.note ? `<span class="press-n">${esc(c.note)}</span>` : ''}<span class="press-r">Read the story<span aria-hidden="true"> →</span></span></a></li>`).join('')}</ul>`;
  }
  if (kind === 'linkedin') {
    const l = needList(p, 'linkedin');
    if (feed) return `<p><a href="${esc(l.url)}">${esc(l.cta || 'Read the launch post on LinkedIn')}</a>: ${esc(l.text)} (${esc(l.author)})</p>`;
    return `<figure class="li-card"><figcaption class="li-h"><span class="li-ico">${LI_ICON}</span><span><strong>${esc(l.author)}</strong><span class="li-r">${esc(l.role)} · ${esc(l.date)} on LinkedIn</span></span></figcaption><blockquote class="li-q"><p>${esc(l.text)}</p></blockquote><div class="li-ask"><p>${esc(l.ask)}</p><a class="cta-p" href="${esc(l.url)}">${LI_ICON}${esc(l.cta || 'Like, comment or repost')}</a></div></figure>`;
  }
  if (kind === 'shoutouts') {
    const s = needList(p, 'shoutouts');
    if (feed) return s.map((c) => `<blockquote><p>${esc(c.text)}</p><cite>${esc(c.name)}, on LinkedIn</cite></blockquote>`).join('');
    return `<ul class="shout" aria-label="Comments on the LinkedIn launch post">${s.map((c) => `<li><blockquote><p>${esc(c.text)}</p></blockquote><span class="shout-n">${esc(c.name)}</span>${c.context ? `<span class="shout-c">${esc(c.context)}</span>` : ''}</li>`).join('')}</ul>`;
  }
  // `::hero` places the hero image inside the body on a post with a feature panel, below the first screen.
  if (kind === 'hero') return feed ? '' : `<figure class="hero"><img src="hero.png" width="1600" height="800" alt="${esc(heroAlt(p))}" loading="lazy" decoding="async"/></figure>`;
  if (kind === 'quotes') {
    const q = needList(p, 'quotes');
    return q.map((c) => `<blockquote class="pull"><p>“${esc(c.text)}”</p><cite>${esc(c.name)}, ${esc(c.title)}</cite></blockquote>`).join('\n');
  }
  return '';
}
const mediaText = (kind, p) => {
  if (kind === 'coverage') return p.coverage.map((c) => `- [${c.outlet}: ${c.title}](${c.url})${c.author ? `, by ${c.author}` : ''}, ${c.date}`).join('\n');
  if (kind === 'linkedin') return `> ${p.linkedin.text} -- ${p.linkedin.author}, on LinkedIn\n\n[${p.linkedin.cta || 'Read the launch post on LinkedIn'}](${p.linkedin.url})`;
  if (kind === 'shoutouts') return p.shoutouts.map((c) => `> ${c.text} -- ${c.name}, on LinkedIn`).join('\n\n');
  if (kind === 'quotes') return p.quotes.map((c) => `> "${c.text}" -- ${c.name}, ${c.title}`).join('\n\n');
  return '';
};

// A feature panel at the top of an announcement post: the video beside the week's numbers.
function featureBlock(p) {
  const f = p.feature;
  const stats = f.stats || [];
  return `<section class="feat" aria-labelledby="feat-h">
      ${videoBlock(f.video, true)}
      <div class="feat-side">
        <h2 id="feat-h">${esc(f.heading || 'At a glance')}</h2>
        <ul class="feat-stats">${stats.map((s) => `<li><strong>${esc(s.value)}</strong><span>${inline(s.label)}</span></li>`).join('')}</ul>
${f.links && f.links.length ? `        <div class="feat-links">${f.links.map((l, i) => `<a class="${i ? 'cta-g' : 'cta-p'}" href="${esc(l.url)}">${esc(l.label)}</a>`).join('')}</div>\n` : ''}      </div>
    </section>`;
}

// ---------- reading posts ----------

// Drafts are left out unless includeDrafts is set (og.js renders their images ahead of publishing).
function readPosts(includeDrafts = false) {
  return fs
    .readdirSync(SRC)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => {
      const raw = fs.readFileSync(path.join(SRC, f), 'utf8');
      const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!m) throw new Error(`${f}: missing the --- JSON front matter block`);
      let meta;
      try {
        meta = JSON.parse(m[1]);
      } catch (e) {
        throw new Error(`${f}: front matter is not valid JSON (${e.message})`);
      }
      const slug = f.replace(/\.md$/, '');
      for (const k of ['title', 'description', 'dek', 'date', 'category', 'takeaways', 'sources']) {
        if (!meta[k] || (Array.isArray(meta[k]) && !meta[k].length)) throw new Error(`${f}: front matter needs "${k}"`);
      }
      // The same limits seo.spec.js holds every page to, caught here before a page is built.
      const seoTitle = meta.seoTitle || `${meta.title} | Forsured`;
      if (seoTitle.length < 30 || seoTitle.length > 70) throw new Error(`${f}: page title is ${seoTitle.length} characters, keep it 30 to 70 (set "seoTitle")`);
      if (meta.description.length < 70 || meta.description.length > 170) throw new Error(`${f}: description is ${meta.description.length} characters, keep it 70 to 170`);
      if (meta.draft && !includeDrafts) return null;
      const body = m[2].trim();
      const words = (body + ' ' + meta.takeaways.join(' ')).split(/\s+/).length;
      return { ...meta, slug, body, url: `/blog/${slug}/`, minutes: Math.max(2, Math.round(words / 230)), updated: meta.updated || meta.date };
    })
    .filter(Boolean)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}

// ---------- a small Markdown subset ----------
// Blocks: ## and ### headings, paragraphs, - and 1. lists, > quotes, | tables |, ![alt](file.png "caption").
// Inline: **bold**, *italic*, [text](url), `code`.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`);
}

const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Width and height from a PNG's header, so in-post images reserve their space before they load.
function pngSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error(`${file} is not a PNG`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

// Width and height from a JPEG's start-of-frame marker (photos, which would be too heavy as PNG).
function jpgSize(file) {
  const b = fs.readFileSync(file);
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error(`${file} is not a JPEG`);
  for (let i = 2; i < b.length; ) {
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error(`${file}: no JPEG size found`);
}

// dir: the post's output folder, where its images live (blog/<slug>/).
// base: prefix for image URLs (the feed and Markdown copies need absolute ones).
function markdown(md, dir, base = '', p = null) {
  const out = [];
  for (const block of md.split(/\n\s*\n/)) {
    const lines = block.split('\n').map((l) => l.trimEnd());
    const first = lines[0];
    let h;
    if (lines.length === 1 && (h = first.match(MEDIA_LINE))) {
      out.push(mediaBlock(h[1], p, Boolean(base)));
    } else if (lines.length === 1 && (h = first.match(VIDEO_LINE))) {
      const v = video(h[1]);
      // The RSS feed and emails can't run the player, so they get a plain link.
      out.push(base ? `<p><a href="${watchUrl(h[1])}">Watch: ${esc(v.title)} (${clock(v.seconds)})</a>.${v.summary ? ` ${esc(v.summary)}` : ''}${disclosure(v) ? ` ${esc(disclosure(v))}` : ''}</p>` : videoBlock(h[1]));
    } else if (lines.length === 1 && (h = first.match(/^!\[([^\]]+)\]\(([\w.-]+\.(?:png|jpg))(?: "([^"]+)")?\)$/))) {
      const [, alt, src, caption] = h;
      const file = path.join(dir || '', src);
      if (!dir || !fs.existsSync(file)) throw new Error(`image ${src} not found${dir ? ` in ${path.relative(ROOT, dir)}` : ''}`);
      const { width, height } = /\.jpg$/.test(src) ? jpgSize(file) : pngSize(file);
      out.push(`<figure><img src="${esc(base + src)}" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async"/>${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}</figure>`);
    } else if ((h = first.match(/^(#{2,3}) (.+)$/))) {
      // `### Heading {#id}` sets the anchor by hand, for headings that tables or structured data link to.
      const level = h[1].length;
      const [, text, id] = h[2].match(/^(.*?)(?:\s+\{#([a-z0-9-]+)\})?$/);
      out.push(`<h${level} id="${id || slugify(text)}">${inline(text)}</h${level}>`);
    } else if (lines.every((l) => /^- /.test(l) || /^ {2,}\S/.test(l))) {
      out.push('<ul>' + joinItems(lines, /^- /).map((i) => `<li>${inline(i)}</li>`).join('') + '</ul>');
    } else if (lines.every((l) => /^\d+\. /.test(l) || /^ {2,}\S/.test(l))) {
      out.push('<ol>' + joinItems(lines, /^\d+\. /).map((i) => `<li>${inline(i)}</li>`).join('') + '</ol>');
    } else if (lines.every((l) => /^>/.test(l))) {
      const text = lines.map((l) => l.replace(/^> ?/, '')).join(' ');
      const [quote, cite] = text.split(/\s+--\s+/);
      out.push(`<blockquote><p>${inline(quote)}</p>${cite ? `<cite>${inline(cite)}</cite>` : ''}</blockquote>`);
    } else if (lines.every((l) => /^\|.*\|$/.test(l)) || (/^Table: /.test(lines[0]) && lines.length > 2 && lines.slice(1).every((l) => /^\|.*\|$/.test(l)))) {
      // An optional `Table: <caption>` line right above the rows becomes the table's <caption> (AEO S5).
      const caption = /^Table: /.test(lines[0]) ? lines.shift().replace(/^Table: /, '') : '';
      const rows = lines.filter((l) => !/^\|[\s:|-]+\|$/.test(l)).map((l) => l.slice(1, -1).split('|').map((c) => c.trim()));
      const [head, ...rest] = rows;
      out.push(
        // Focusable so keyboard users can scroll a wide table sideways on a phone (axe: scrollable-region-focusable).
        `<div class="table" tabindex="0" role="region" aria-label="${esc(caption ? plain(caption) : plain(head.join(', ')))}"><table>${caption ? `<caption>${inline(caption)}</caption>` : ''}<thead><tr>` + head.map((c) => `<th scope="col">${inline(c)}</th>`).join('') + '</tr></thead><tbody>' +
          rest.map((r) => '<tr>' + r.map((c, i) => (i ? `<td>${inline(c)}</td>` : `<th scope="row">${inline(c)}</th>`)).join('') + '</tr>').join('') +
          '</tbody></table></div>'
      );
    } else {
      out.push(`<p>${inline(lines.join(' '))}</p>`);
    }
  }
  return out.join('\n');
}

function joinItems(lines, marker) {
  const items = [];
  for (const l of lines) {
    if (marker.test(l)) items.push(l.replace(marker, ''));
    else items[items.length - 1] += ' ' + l.trim();
  }
  return items;
}

const plain = (md) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '');

// ---------- shared page parts ----------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => iso.slice(0, 10);
const human = (iso) => {
  const [y, m, d] = day(iso).split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};
const rfc822 = (iso) => new Date(iso).toUTCString();
const year = () => new Date().getFullYear();

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23FB612A'/%3E%3Ctext x='4' y='24' font-family='Arial' font-weight='900' font-size='22' fill='white'%3EF%3C/text%3E%3C/svg%3E";
// Google tag for the GTM container, copied as-is from Google Analytics > Set up a Google tag.
// head() puts it right after <head> on every generated page; the hand-written pages carry the same block.
// Keep it first in <head>, once per page (tests/analytics.spec.js). No HTML comments in published pages (AEO J6).
const GTAG = `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-P6PXX2JM"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
`;
const FONTS = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@700&family=Roboto+Serif:opsz,wght@36,400&family=Inter:wght@400;500;600&display=swap';

// The publisher entity every post points to. sameAs ties forsured.ai to Forsured's other official
// profiles, which is how search and answer engines decide which "Forsured" a page is about.
const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Forsured',
  url: SITE,
  logo: { '@type': 'ImageObject', url: `${SITE}/logo-orange.png` },
  description: 'Construction insurance compliance software that checks contractor COIs against project requirements, flags coverage and endorsement gaps, and keeps checking for the life of the project.',
  email: 'hello@forsured.ai',
  sameAs: ['https://forsured.com', 'https://www.linkedin.com/company/forsured/', 'https://www.instagram.com/getforsured/', 'https://www.crunchbase.com/organization/forsured-inc', 'https://www.youtube.com/@Forsured', 'https://x.com/getforsured', 'https://www.facebook.com/profile.php?id=61596932605122', 'https://www.wikidata.org/wiki/Q142239680', 'https://builtworlds.com/companies/forsured/'],
  knowsAbout: ['Construction insurance compliance', 'Certificates of insurance', 'Additional insured endorsements', 'Contractor risk management'],
  // COI Journal is Forsured's editorial site. Its own markup names Forsured as parentOrganization.
  // Not sameAs: that means the same entity, and the Journal is a separate publication.
  subOrganization: { '@type': 'NewsMediaOrganization', '@id': 'https://coijournal.com/#publication', name: 'COI Journal', url: 'https://coijournal.com/' },
};
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Forsured', url: SITE, publisher: { '@id': ORG['@id'] }, inLanguage: 'en-US' };

// Closes every post and state page (Warren Brown AEO review, Nov 11 2026): what Forsured is, proof from a real
// customer, and a CTA named for the state. QUOTE must be a real quote its author approved for the
// website, word for word. This one already runs on the home page. Set QUOTE to null to drop it.
const PRODUCT = 'Forsured is construction insurance compliance software for general contractors and the brokers who insure their trade contractors. You set each project\'s insurance requirements once. Forsured reads every contractor COI and endorsement against them, flags each gap with the reason, and keeps checking through renewals until the job is done.';
const PRODUCT_POINTS = [
  'Each project\'s own requirements, including additions or alterations to your standard subcontract, not one template for every job',
  'Endorsement review (additional insured, waiver of subrogation, primary and noncontributory), not just the certificate',
  'A shared workspace where the contractor\'s broker sees exactly what\'s missing',
  'Your team makes the calls the rules can\'t (overrides, waivers and acknowledgements), with a full review history',
];
const QUOTE = {
  text: 'What stood out to us is that Forsured doesn\'t just organize the paperwork. It helps us understand what meets the project requirements, what needs attention, and what needs to happen next. That clarity across the GC, subcontractor, and broker is where we see the real value.',
  name: 'Stephanie Massei',
  org: 'Milestone Construction',
};
// The free COI checker (Zach, Dec 31 2026): anyone can upload a certificate of insurance and see Forsured
// check it. Blog posts and the blog's closing band send readers here first; the emailed risk check stays second.
const CHECKER = 'https://app.forsured.com/check';
const checkerUrl = (content) => `${CHECKER}?utm_source=blog&utm_medium=referral&utm_campaign=coi_checker&utm_content=${content}`;
const CHECKER_ASK = 'Have a contractor COI handy? Upload it to the free Forsured COI checker and see what it finds.';
function aboutForsured({ heading = 'About Forsured', ask = "Send us one project's requirements and a contractor COI or two. We'll show you every gap we find, free.", checker = false } = {}) {
  return `<section class="extra about-fs" aria-labelledby="about-forsured">
      <h2 id="about-forsured">${esc(heading)}</h2>
      <p>${esc(PRODUCT)}</p>
      <ul>${PRODUCT_POINTS.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
${QUOTE ? `      <figure><blockquote>“${esc(QUOTE.text)}”</blockquote><figcaption><strong>${esc(QUOTE.name)}</strong>, ${esc(QUOTE.org)}</figcaption></figure>
` : ''}      <p>${esc(ask)}</p>
      <div class="btns">${checker
    ? `<a class="cta-p" href="${esc(checkerUrl('about'))}">Check a COI free →</a><a class="cta-g" href="/#demo">Get a Free COI Risk Check</a>`
    : '<a class="cta-p" href="/#demo">Get a Free COI Risk Check →</a><a class="cta-g" href="/#how">How Forsured works</a>'}</div>
    </section>`;
}

// A short callout right after the post body, where a reader who just learned what to check can try it on a real COI.
const CHECKER_CALLOUT = `<aside class="checker-cta" aria-label="Free COI checker">
      <p><strong>Check a contractor COI now.</strong> ${CHECKER_ASK.replace('Have a contractor COI handy? ', '')}</p>
      <a class="cta-p" href="${checkerUrl('post_body')}">Check a COI free →</a>
    </aside>`;


const CSS = `
/* Fallback faces sized to match the web fonts, so text doesn't reflow (a layout shift) when Inter and
   Roboto Serif arrive. Each local font is tried in turn: Arial/Times on Mac and Windows, Liberation and
   DejaVu on Linux. size-adjust is the width ratio measured on body copy. */
@font-face{font-family:'Inter Fallback';src:local('Arial'),local('Liberation Sans');size-adjust:106.7%}
@font-face{font-family:'Inter Fallback 2';src:local('DejaVu Sans');size-adjust:94.4%}
@font-face{font-family:'Roboto Serif Fallback';src:local('Times New Roman'),local('Liberation Serif');size-adjust:119.3%}
@font-face{font-family:'Roboto Serif Fallback 2';src:local('DejaVu Serif');size-adjust:93.6%}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--sans:'Inter','Inter Fallback','Inter Fallback 2',sans-serif;--serif:'Roboto Serif','Roboto Serif Fallback','Roboto Serif Fallback 2',serif;--f:#FB612A;--fl:#F07040;--bg:#FAFBFA;--wh:#fff;--bdr:rgba(0,0,0,.07);--bdr2:rgba(0,0,0,.12);--tx:#0A0A0E;--mt:#555;--ch:#2C2D29}
html{scroll-behavior:smooth;scroll-padding-top:76px}
body{font-family:var(--sans);background:linear-gradient(180deg,#FBF8F3 0,#FBF8F3 560px,var(--bg) 1100px) no-repeat,var(--bg);color:var(--tx);-webkit-font-smoothing:antialiased;line-height:1.6;overflow-x:hidden}
a{color:inherit}
a:focus-visible,button:focus-visible,.table:focus-visible{outline:2px solid var(--f);outline-offset:2px;border-radius:4px}
.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:16px;z-index:10;background:#fff;padding:8px 12px}
nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:16px;height:60px;padding:0 40px;background:rgba(251,248,243,.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-bottom:1px solid var(--bdr)}
.nlogo{font-family:'Chakra Petch',sans-serif;font-size:24px;font-weight:800;letter-spacing:-.02em;color:var(--tx);text-decoration:none}
.nlinks{display:flex;gap:28px;align-items:center}
.nlinks a{font-size:14px;font-weight:500;color:var(--mt);text-decoration:none;line-height:24px}
.nlinks a:hover,.nlinks a[aria-current]{color:var(--tx)}
/* Buttons: Forsured Flows Button, primary (filled) and outline. Radius 8, Inter Medium 14/20, button shadow */
.cta-p,.cta-g{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:8px;border:1px solid #FB612A;font-family:inherit;font-size:14px;font-weight:500;line-height:20px;white-space:nowrap;text-decoration:none;box-shadow:0 1px 2px rgba(20,28,37,.04);cursor:pointer;transition:background .15s,border-color .15s}
.cta-p{background:#FB612A;color:#fff}
.cta-p:hover{background:#D54E21;border-color:#D54E21}
.cta-g{background:#fff;color:#FB612A}
.cta-g:hover{background:#FFF3EC}
nav .cta-p{height:36px;padding:0 14px}
.mtog{display:none;background:none;border:none;cursor:pointer;padding:11px 12px;margin-right:-12px;line-height:0}
.mtog span{display:block;width:20px;height:2px;background:var(--tx);margin:4px 0;border-radius:2px}
.mmenu{position:fixed;top:60px;left:0;right:0;bottom:0;z-index:4;display:flex;flex-direction:column;padding:24px;background:var(--bg);overflow-y:auto}
.mmenu[hidden]{display:none}
.mmenu a:not(.cta-p){padding:16px;font-size:16px;color:var(--mt);text-decoration:none;border-bottom:1px solid var(--bdr)}
.mmenu a[aria-current]{color:var(--tx)}
.mmenu .cta-p{margin-top:20px}
/* Label: Forsured Flows Badge with status dot. Radius 6, Inter Medium 12/16 */
.label{display:inline-flex;align-items:center;gap:6px;padding:1px 8px;border:1px solid #E4E7EC;border-radius:6px;background:#fff;font-size:12px;font-weight:500;line-height:16px;color:#344051}
.label::before{content:'';width:6px;height:6px;border-radius:50%;background:#FB612A;flex:none}
.edge{max-width:1200px;margin:0 auto;padding:0 40px}
.col{max-width:760px;margin:0 auto}
h1{font-family:var(--serif);font-weight:400;font-size:clamp(34px,4.4vw,52px);letter-spacing:-.02em;line-height:1.1;text-wrap:balance}
.dek{font-size:18px;line-height:1.6;color:var(--mt);margin-top:16px;max-width:700px}
.meta{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:20px;font-size:13px;color:var(--mt)}
.crumbs{font-size:13px;color:var(--mt);margin-bottom:20px}
.crumbs a{text-decoration:none;display:inline-block;line-height:24px}
.crumbs a:hover{color:var(--tx)}
.post-head{padding:48px 0 8px}
.byline{display:flex;align-items:center;gap:12px;margin-top:20px;font-size:15px;line-height:1.4;font-weight:500}
.byline img{width:40px;height:40px;border-radius:50%;border:1px solid #E4E7EC}
.byline a{text-decoration:none}.byline a:hover{text-decoration:underline;text-decoration-color:#FB612A}
.byline-t{display:block;font-size:13px;font-weight:400;color:var(--mt)}
.hero{margin:32px 0 0}
.hero img{display:block;width:100%;height:auto;border:1px solid #E4E7EC;border-radius:12px;background:#FDFAF7}
.prose figure img{display:block;width:100%;height:auto;border:1px solid #E4E7EC;border-radius:10px}
.prose figcaption{font-size:13px;line-height:1.5;color:var(--mt);margin-top:8px}
/* Ask the Construction Guy: vertical video, click to play */
/* Whole-pixel sizes (270x480 is exactly 9:16 and fits a 320px phone) so the rest of the post doesn't
   land on fractional pixels and blur in the screenshot tests. */
.prose .video{width:270px;margin:32px auto}
.prose .video figcaption{line-height:20px}
.video-frame{position:relative;height:480px;border:1px solid #E4E7EC;border-radius:12px;overflow:hidden;background:#2C2D29}
.video-frame iframe,.video-play,.prose .video-play img{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0}
.prose .video-play img{object-fit:cover}
.video-btn{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#FB612A;box-shadow:0 2px 8px rgba(20,28,37,.25);transition:background .15s}
.video-play:hover .video-btn{background:#D54E21}
.video-transcript{margin-top:8px;font-size:14px;color:var(--mt)}
.video-transcript summary{cursor:pointer;font-weight:500;color:#344051;line-height:24px}
.video-transcript blockquote{margin-top:8px}
/* Share bar: icon buttons for LinkedIn, X, Facebook, email, copy link and the phone's own share sheet */
.share{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:24px}
.share-l{font-size:13px;font-weight:500;color:#344051;margin-right:4px}
.sh{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:1px solid #E4E7EC;border-radius:8px;background:#fff;color:#344051;cursor:pointer;font:inherit;text-decoration:none;transition:border-color .15s,color .15s}
.sh:hover{border-color:#FB612A;color:#FB612A}
.sh[hidden]{display:none}
.sh svg{width:18px;height:18px}
.share-s{font-size:13px;color:#16864E;min-width:1px}
.share-end{margin-top:40px;padding:20px 24px;background:#fff;border:1px solid #E4E7EC;border-radius:12px}
.share-end h2{font-family:var(--serif);font-weight:400;font-size:20px;letter-spacing:-.01em;line-height:1.3}
.share-end .share{margin-top:12px}
.tldr{margin:32px 0 8px;padding:20px 24px;background:#fff;border:1px solid #E4E7EC;border-left:3px solid #FB612A;border-radius:10px}
.tldr h2{font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:#344051;margin-bottom:8px}
.tldr ul{padding-left:18px}
.tldr li{font-size:15px;line-height:1.55;margin:6px 0}
.prose{font-size:17px;line-height:1.75;padding-bottom:16px}
.prose>*+*{margin-top:20px}
.prose h2,.extra h2{font-family:var(--serif);font-weight:400;font-size:28px;letter-spacing:-.015em;line-height:1.25;margin-top:44px}
.prose h3,.extra h3{font-size:18px;font-weight:600;line-height:1.4;margin-top:32px}
.prose a,.extra p a,.sources a{text-decoration:underline;text-decoration-color:#FB612A;text-decoration-thickness:1px;text-underline-offset:3px}
.prose a:hover,.extra p a:hover,.sources a:hover{text-decoration-thickness:2px}
.prose ul,.prose ol{padding-left:22px}
.prose li+li{margin-top:8px}
.prose blockquote{border-left:3px solid #E4E7EC;padding:4px 0 4px 20px;color:#344051}
.prose blockquote cite{display:block;font-style:normal;font-size:14px;color:var(--mt);margin-top:6px}
.prose code{font-family:inherit;background:#F2F4F7;border-radius:4px;padding:1px 5px;font-size:.92em}
/* "About Forsured" block before the sources (posts and state pages). */
.about-fs{margin-top:44px;padding:24px;background:#fff;border:1px solid #E4E7EC;border-left:3px solid #FB612A;border-radius:10px}
.about-fs h2{margin-top:0}
.about-fs p{font-size:16px;line-height:1.7;margin-top:12px}
.about-fs ul{margin:12px 0 0 20px;font-size:16px;line-height:1.7}
.about-fs figure{margin-top:20px;padding-top:20px;border-top:1px solid #E4E7EC}
.about-fs blockquote{font-family:var(--serif);font-size:18px;line-height:1.55;letter-spacing:-.01em;color:var(--tx)}
.about-fs figcaption{font-size:14px;color:var(--mt);margin-top:8px}
.about-fs .btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}
.checker-cta{margin-top:36px;padding:20px 24px;background:#FFF3EC;border:1px solid #FBD3C2;border-radius:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
.checker-cta p{margin:0;font-size:16px;line-height:1.6;flex:1 1 280px}
.table{overflow-x:auto;border:1px solid #E4E7EC;border-radius:10px;background:#fff}
.prose table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.5}
.prose th,.prose td{text-align:left;padding:10px 14px;border-bottom:1px solid #E4E7EC;vertical-align:top}
.prose caption{caption-side:top;text-align:left;font-size:14px;font-weight:600;color:#344051;padding:12px 14px 4px}
.about-article .who{display:flex;gap:16px;align-items:flex-start}
.about-article .who img{border-radius:50%;flex:none}
.about-article p{font-size:15px;line-height:1.6}
.prose thead th{font-size:13px;font-weight:600;color:#344051;background:#F9FAFB}
.prose tbody th{font-weight:500}
.prose tr:last-child>*{border-bottom:0}
.extra{border-top:1px solid var(--bdr);margin-top:40px;padding-top:4px}
.extra p{font-size:16px;line-height:1.7;margin-top:8px}
.sources ol{padding-left:22px;font-size:14px;line-height:1.6;color:var(--mt);margin-top:12px}
.sources li+li{margin-top:8px}
.sources a{color:var(--tx)}
/* Sources close the article: a quiet reference box, set apart from the story above and the reading list below */
.extra.sources{margin:48px 0 72px;padding:20px 24px;background:#fff;border:1px solid #E4E7EC;border-radius:12px}
.extra.sources h2{margin-top:0;font-family:var(--sans);font-size:13px;font-weight:600;line-height:1.4;letter-spacing:.06em;text-transform:uppercase;color:#344051}
.sources .note{margin-top:16px;padding-top:14px;border-top:1px solid #E4E7EC;font-size:13px;line-height:1.6}
.sources .note a{color:var(--tx)}
.note{font-size:13px;color:var(--mt);margin-top:16px}
/* Newsletter signup: one email field and the primary button, in the same white box as the share and sources blocks */
.sub{margin-top:40px;padding:24px;background:#fff;border:1px solid #E4E7EC;border-radius:12px}
.sub h2{font-family:var(--serif);font-weight:400;font-size:22px;letter-spacing:-.01em;line-height:1.3}
.sub>div>p{font-size:15px;line-height:1.6;color:var(--mt);margin-top:8px;max-width:560px}
.sub form{display:flex;gap:8px;margin-top:16px;max-width:520px}
.sub input[type=email]{flex:1;min-width:0;height:40px;padding:0 12px;border:1px solid #E4E7EC;border-radius:8px;background:#fff;font:inherit;font-size:15px;color:var(--tx);box-shadow:0 1px 2px rgba(20,28,37,.04)}
.sub input[type=email]:focus{outline:2px solid var(--f);outline-offset:1px;border-color:var(--f)}
.sub .hp{display:none}
.sub .fine{font-size:12px;line-height:1.5;color:var(--mt);margin-top:10px}
.sub .err{font-size:13px;color:#C4291C;margin-top:10px}
.sub .ok{font-size:15px;line-height:1.6;margin-top:12px;padding:12px 14px;background:#fff;border:1px solid #E4E7EC;border-left:3px solid #16864E;border-radius:8px;color:#16864E}
.sub [hidden]{display:none}
.index-sub{margin:40px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:16px 48px;align-items:center;padding:28px}
.index-sub form{margin-top:0}
/* Keep reading: its own shaded band, so it reads as "what's next", not more of the post */
.more{background:#F2F3F1;border-top:1px solid var(--bdr);padding:56px 0 72px}
.more h2{font-family:var(--serif);font-weight:400;font-size:26px;letter-spacing:-.015em}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px;margin-top:20px;list-style:none}
.card{display:flex;flex-direction:column;height:100%;padding:20px 22px;background:#fff;border:1px solid #E4E7EC;border-radius:12px;text-decoration:none;transition:border-color .15s}
.card:hover{border-color:#FB612A}
.card .label{align-self:flex-start}
.card h3{font-family:var(--serif);font-weight:400;font-size:20px;line-height:1.3;letter-spacing:-.01em;margin-top:14px}
.card p{font-size:14px;line-height:1.6;color:var(--mt);margin-top:8px;flex:1}
.card time{font-size:12px;color:var(--mt);margin-top:14px}
.index-head{padding:56px 0 8px}
.index-head .dek{max-width:620px}
.topics{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px;list-style:none}
.lead{display:grid;grid-template-columns:1.1fr 1fr;gap:32px;align-items:center;margin-top:40px;padding:28px;background:#fff;border:1px solid #E4E7EC;border-radius:16px;text-decoration:none;transition:border-color .15s}
.lead:hover{border-color:#FB612A}
.lead img{width:100%;height:auto;border-radius:10px;border:1px solid #E4E7EC;background:#FDFAF7}
.lead h2{font-family:var(--serif);font-weight:400;font-size:clamp(24px,2.6vw,32px);line-height:1.2;letter-spacing:-.015em;margin-top:14px}
.lead p{color:var(--mt);margin-top:10px;font-size:16px}
.lead time{display:block;font-size:13px;color:var(--mt);margin-top:14px}
.all{padding:48px 0 72px}
.all>h2{font-family:var(--serif);font-weight:400;font-size:26px;letter-spacing:-.015em}
.band{background:var(--ch);color:#fff;border-top:3px solid var(--f)}
.band .edge{padding-top:56px;padding-bottom:56px;display:grid;grid-template-columns:1.3fr 1fr;gap:32px;align-items:center}
.band h2{font-family:var(--serif);font-weight:400;font-size:clamp(26px,3vw,36px);letter-spacing:-.02em;line-height:1.15}
.band p{color:rgba(255,255,255,.75);margin-top:12px;font-size:15px;max-width:520px}
.band p a{color:#fff}
.band .btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end}
.band .cta-g{background:transparent;color:#fff;border-color:rgba(255,255,255,.3)}
.band .cta-g:hover{background:rgba(255,255,255,.08)}
footer{border-top:1px solid var(--bdr);padding:44px 0 28px}
.fgrid{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:44px;margin-bottom:28px}
.fb .fl{font-family:'Chakra Petch',sans-serif;font-size:20px;font-weight:800;color:var(--tx);text-decoration:none}
.fb p{font-size:12px;color:#6E6E6E;line-height:1.6;margin-top:8px;max-width:320px}
.fc h2{font-family:var(--sans);font-size:13px;font-weight:600;color:var(--tx);margin-bottom:10px}
.fc a{display:block;font-size:13px;line-height:24px;color:#6E6E6E;text-decoration:none;margin-bottom:4px}
.fc a:hover,.fbot a:hover{color:var(--f)}
.fbot{border-top:1px solid var(--bdr);padding-top:16px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}
.fbot p{font-size:11px;color:#6E6E6E}
.fbot a{color:#6E6E6E}
@media(max-width:1100px){.edge{padding:0 32px}}
@media(max-width:980px){.nlinks{display:none}.mtog{display:block}nav>.cta-p{margin-left:auto}}@media(min-width:981px){nav{display:grid;grid-template-columns:1fr auto 1fr}nav>.nlogo{justify-self:start}nav>.cta-p{justify-self:end}}
@media(max-width:860px){.index-sub{grid-template-columns:1fr;padding:24px}.index-sub form{margin-top:16px}.lead{grid-template-columns:1fr;padding:16px}.lead img{order:-1}}
@media(max-width:768px){
  nav{padding:0 20px;height:56px}
  nav>.cta-p{display:none}
  .mmenu{top:56px}
  .fgrid{grid-template-columns:1fr;gap:28px}
  footer{padding:32px 0 24px}
  .cta-p,.cta-g{min-height:44px}
  .edge{padding:0 20px}
  .card{padding:16px 18px}
  .post-head,.index-head{padding-top:32px}
  .dek{font-size:16px}
  .prose{font-size:16px}
  .prose h2,.extra h2{font-size:24px}
  .tldr{padding:16px 18px}
  .hero{margin-top:24px}
  .sh{width:44px;height:44px}
  .share-end{padding:16px 18px}
  .sub{padding:18px}
  .sub form{flex-direction:column}
  .sub input[type=email]{flex:none;width:100%;height:44px;font-size:16px}
  .extra.sources{margin:40px 0 56px;padding:16px 18px}
  .more{padding:40px 0 56px}
  .band .edge{grid-template-columns:1fr;padding-top:40px;padding-bottom:40px}
  .band .btns{justify-content:stretch}
  .band .btns a{flex:1 1 100%}
}
@media print{nav,.mmenu,footer,.band,.more,.share,.share-end,.sub{display:none}}
`.trim();

function head({ title, description, url, image, imageAlt, type, jsonld, published, modified, section, tags = [], md, css = '' }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${GTAG}<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"/>
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"/>
<link rel="canonical" href="${SITE}${url}"/>
<link rel="alternate" type="application/rss+xml" title="Forsured Blog" href="${SITE}/blog/feed.xml"/>
${md ? `<link rel="alternate" type="text/markdown" title="${esc(title)} (Markdown)" href="${SITE}${url}index.md"/>\n` : ''}<meta name="author" content="Forsured"/>
<meta name="theme-color" content="#FB612A"/>
<link rel="icon" type="image/svg+xml" href="${FAVICON}"/>
<meta property="og:type" content="${type}"/>
<meta property="og:url" content="${SITE}${url}"/>
<meta property="og:site_name" content="forsured.ai"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(description)}"/>
<meta property="og:image" content="${SITE}${image}"/>
<meta property="og:image:secure_url" content="${SITE}${image}"/>
<meta property="og:image:type" content="image/png"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="${esc(imageAlt)}"/>
<meta property="og:locale" content="en_US"/>
${published ? `<meta property="article:published_time" content="${published}"/>\n<meta property="article:modified_time" content="${modified}"/>\n<meta property="article:publisher" content="${SITE}"/>\n` : ''}${section ? `<meta property="article:section" content="${esc(section)}"/>\n` : ''}${tags.map((t) => `<meta property="article:tag" content="${esc(t)}"/>\n`).join('')}<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:site" content="@forsured"/>
<meta name="twitter:title" content="${esc(title)}"/>
<meta name="twitter:description" content="${esc(description)}"/>
<meta name="twitter:image" content="${SITE}${image}"/>
<meta name="twitter:image:alt" content="${esc(imageAlt)}"/>
<script type="application/ld+json">
${JSON.stringify(jsonld)}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="${FONTS}" rel="stylesheet"/>
<style>
${CSS}${css ? `\n${css}` : ''}
</style>
</head>
<body>`;
}

// Same links as the home page nav and footer, so a reader can reach the rest of the site from any post.
const SITE_LINKS = [
  ['/#platform', 'Platform'],
  ['/#how', 'How It Works'],
  ['/#gc', 'For GCs'],
  ['/#brokers', 'For Brokers'],
  ['/#why', 'Why Forsured'],
];

function nav(current) {
  const blog = `<a href="/blog/"${current === 'blog' ? ' aria-current="page"' : ''}>Blog</a>`;
  const links = SITE_LINKS.map(([href, text]) => `<a href="${href}">${text}</a>`);
  return `<a class="skip" href="#main">Skip to the content</a>
<nav aria-label="Main navigation">
  <a href="/" class="nlogo" aria-label="Forsured, go to homepage">Forsured</a>
  <div class="nlinks">
    ${[...links, blog].join('\n    ')}
  </div>
  <a href="/#demo" class="cta-p">Free COI Risk Check →</a>
  <button class="mtog" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mm"><span></span><span></span><span></span></button>
</nav>
<div class="mmenu" id="mm" aria-label="Mobile navigation" hidden>
  ${[...links, blog].join('\n  ')}
  <a href="/#demo" class="cta-p">Free COI Risk Check →</a>
</div>`;
}

const BAND_BLOG = `<section class="band" aria-label="Free COI checker"><div class="edge">
  <div>
    <h2>See what Forsured finds in your own contractor COIs.</h2>
    <p>Upload a certificate of insurance to the free Forsured COI checker and see it checked. Want the full picture for a project? Send its requirements and a contractor COI or two to <a href="mailto:hello@forsured.ai">hello@forsured.ai</a> for a free COI risk check.</p>
  </div>
  <div class="btns">
    <a class="cta-p" href="${checkerUrl('band')}">Check a COI free →</a>
    <a class="cta-g" href="/#demo">Get a Free COI Risk Check</a>
  </div>
</div></section>`;
const BAND = `<section class="band" aria-label="Free COI risk check"><div class="edge">
  <div>
    <h2>See what's in your own contractor COIs.</h2>
    <p>Free COI risk check, no strings attached. Send one project's requirements and a contractor COI or two to <a href="mailto:hello@forsured.ai">hello@forsured.ai</a>, and we'll walk you through every gap we find.</p>
  </div>
  <div class="btns">
    <a class="cta-p" href="/#demo">Get a Free COI Risk Check →</a>
    <a class="cta-g" href="/#how">How Forsured works</a>
  </div>
</div></section>`;

const MENU_JS = `<script>
(() => {
  const btn = document.querySelector('.mtog');
  const menu = document.getElementById('mm');
  const set = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  matchMedia('(min-width: 981px)').addEventListener('change', (e) => { if (e.matches) set(false); });
})();
</script>`;

const FOOTER = () => `<footer><div class="edge">
  <div class="fgrid">
    <div class="fb">
      <a class="fl" href="/">Forsured</a>
      <p>Continuous contractor insurance compliance for construction. Spot the risk. Flag the gap.</p>
    </div>
    <div class="fc">
      <h2>Product</h2>
      <a href="/#platform">Platform</a>
      <a href="/#how">How It Works</a>
      <a href="/#gc">General Contractors</a>
      <a href="/#brokers">Brokers</a>
      <a href="/#why">Why Forsured</a>
    </div>
    <div class="fc">
      <h2>Company</h2>
      <a href="/blog/">Blog</a>
      <a href="/guides/">Guides</a>
      <a href="/coi-requirements/">COI Requirements by State</a>
      <a href="/research/">Research</a>
      <a href="https://coijournal.com/">COI Journal</a>
      <a href="mailto:hello@forsured.ai">Contact</a>
      <a href="/#demo">Free COI Risk Check</a>
      <a href="/blog/feed.xml">RSS feed</a>
    </div>
  </div>
  <div class="fbot">
    <p><a href="https://app.forsured.com/privacy">Privacy Policy</a> &middot; <a href="https://app.forsured.com/terms">Terms of Service</a></p>
    <p>Independent commentary from Forsured. Not affiliated with or endorsed by the organizations or publications we cite. General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency.</p>
    <p>© ${year()} Forsured · <a href="/">forsured.ai</a></p>
  </div>
</div></footer>
${MENU_JS}
</body>
</html>
`;

function card(p, level = 'h3') {
  return `<li><a class="card" href="${p.url}"><span class="label">${esc(p.category)}</span><${level}>${esc(p.title)}</${level}><p>${esc(p.description)}</p><time datetime="${day(p.date)}">${human(p.date)} · ${p.minutes} min read</time></a></li>`;
}

// The hero image's alt text says what the picture says, from the same front matter it was drawn from.
function heroAlt(p) {
  const h = p.hero;
  if (p.heroAlt) return p.heroAlt;
  if (h.type === 'stat') return `${h.value}: ${h.label}`;
  if (h.type === 'list') return `${h.title}: ${h.items.join('; ')}`;
  return `${h.title}. A sample contractor certificate of insurance: ${h.rows.map(([c, l, st]) => `${c} ${l}, ${st === 'ok' ? 'meets the requirement' : st}`).join('; ')}.${h.note ? ` ${h.note}` : ''}`;
}

// ---------- share buttons ----------
// Plain links to each network's share page (no third-party scripts or trackers), plus copy link and the
// phone's native share sheet. UTM tags show which network a visit came from; the canonical tag keeps
// search engines on the clean URL.

const ICON = {
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"/></svg>',
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3v13"/><path d="m7 8 5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
};

function shareLinks(p) {
  const tagged = (source) => encodeURIComponent(`${SITE}${p.url}?utm_source=${source}&utm_medium=social&utm_campaign=blog_share`);
  const title = encodeURIComponent(p.title);
  return [
    ['linkedin', 'Share on LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${tagged('linkedin')}`],
    ['x', 'Share on X', `https://x.com/intent/post?text=${title}&url=${tagged('x')}`],
    ['facebook', 'Share on Facebook', `https://www.facebook.com/sharer/sharer.php?u=${tagged('facebook')}`],
    ['email', 'Share by email', `mailto:?subject=${title}&body=${encodeURIComponent(`${p.description}\n\n`)}${tagged('email')}`],
  ];
}

function shareBar(p, label) {
  return `<div class="share" role="group" aria-label="${label}">
        <span class="share-l" aria-hidden="true">Share</span>
${shareLinks(p).map(([k, name, href]) => `        <a class="sh" href="${esc(href)}"${k === 'email' ? '' : ' target="_blank" rel="noopener"'} aria-label="${name}" title="${name}" data-net="${k}">${ICON[k]}</a>`).join('\n')}
        <button class="sh" type="button" data-copy aria-label="Copy link" title="Copy link">${ICON.copy}</button>
        <button class="sh" type="button" data-share hidden aria-label="More ways to share" title="More ways to share">${ICON.share}</button>
        <span class="share-s" role="status"></span>
      </div>`;
}

// Copy link and the native share sheet need a little script; the network links work without it.
// On phones, the LinkedIn, X and Facebook web share pages open in the browser, where most people
// aren't signed in, so they hit a login wall even with the app installed. There the buttons open the
// phone's share sheet instead, which hands the post to the signed-in app. Desktop keeps the web links.
const VIDEO_JS = `<script>
document.querySelectorAll('.video-play').forEach(function(a){a.addEventListener('click',function(e){
  e.preventDefault();
  var f=document.createElement('iframe');
  f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.video+'?autoplay=1&rel=0&playsinline=1';
  f.title=a.dataset.title;
  f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  f.referrerPolicy='strict-origin-when-cross-origin';
  f.allowFullscreen=true;
  a.replaceWith(f);
  f.focus();
});});
</script>`;

const SHARE_JS = `<script>
(() => {
  const url = document.querySelector('link[rel=canonical]').href;
  const title = document.querySelector('h1').textContent;
  const share = (u) => navigator.share({ title, url: u }).catch(() => {});
  const phone = !!navigator.share && matchMedia('(pointer: coarse)').matches;
  for (const b of document.querySelectorAll('[data-share]')) {
    if (!navigator.share) continue;
    b.hidden = false;
    b.addEventListener('click', () => share(url));
  }
  if (phone) {
    for (const a of document.querySelectorAll('a[data-net]:not([data-net=email])')) {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        share(url + '?utm_source=' + a.dataset.net + '&utm_medium=social&utm_campaign=blog_share');
      });
    }
  }
  for (const b of document.querySelectorAll('[data-copy]')) {
    b.addEventListener('click', async () => {
      const status = b.parentNode.querySelector('.share-s');
      try { await navigator.clipboard.writeText(url); status.textContent = 'Link copied'; }
      catch (e) { window.prompt('Copy this link', url); }
      setTimeout(() => { status.textContent = ''; }, 2500);
    });
  }
})();
</script>`;

// ---------- pages ----------

// ---------- newsletter signup ----------
// The blog's email list. Web3Forms emails the team, and the "Forsured Blog Signups" Make webhook
// adds the person to Attio's Blog subscribers list and sends the welcome email (blog/email/welcome.html,
// built below from tools/blog/email.js). The form posts with plain fetch; with scripts off it does
// nothing harmful.
const WEB3FORMS_KEY = '9f256d7f-4b10-4b26-8502-bf23abe8455d';
const MAKE_WEBHOOK = 'https://hook.us2.make.com/er2vury4yeu7eo6fflh031ngttpvwg3b';

function subscribe(id, where, cls = '') {
  return `<section class="sub${cls ? ` ${cls}` : ''}" aria-labelledby="${id}" data-sub="${where}">
      <div>
        <h2 id="${id}">Get the Forsured weekly newsletter.</h2>
        <p>One email every Monday: short summaries of the week's posts on contractor COIs and project requirements, plus the coverage gaps we're seeing on real projects.</p>
      </div>
      <div>
      <form novalidate>
        <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true"/>
        <input id="${id}-email" type="email" name="email" autocomplete="email" placeholder="Work email" aria-label="Work email" required aria-describedby="${id}-fine"/>
        <button class="cta-p" type="submit">Subscribe</button>
      </form>
      <p class="err" role="alert" hidden></p>
      <p class="ok" role="status" hidden>You're on the list. Look for the newsletter on Monday.</p>
      <p class="fine" id="${id}-fine">One email a week. No spam. Unsubscribe anytime.</p>
      </div>
    </section>`;
}

const SUB_JS = `<script>
(() => {
  const RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  for (const box of document.querySelectorAll('[data-sub]')) {
    const form = box.querySelector('form');
    const input = form.querySelector('input[type=email]');
    const btn = form.querySelector('button');
    const err = box.querySelector('.err');
    const ok = box.querySelector('.ok');
    const fail = (msg) => { err.textContent = msg; err.hidden = false; btn.disabled = false; btn.textContent = 'Subscribe'; };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!RE.test(email)) { fail('Please enter a valid email.'); input.focus(); return; }
      if (form.botcheck.checked) return;
      err.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Subscribing…';
      const w3 = new FormData();
      w3.append('access_key', '${WEB3FORMS_KEY}');
      w3.append('subject', 'Forsured Blog Subscriber');
      w3.append('from_name', 'Forsured Blog');
      w3.append('email', email);
      w3.append('page', location.pathname);
      const make = JSON.stringify({ email, subject: 'Forsured Blog Subscriber', form_source: 'Newsletter', placement: box.dataset.sub, page: location.pathname, submitted_at: new Date().toISOString() });
      Promise.all([
        fetch('https://api.web3forms.com/submit', { method: 'POST', body: w3 }),
        fetch('${MAKE_WEBHOOK}', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: make }),
      ])
        .then((r) => r[0].json())
        .then((j) => {
          if (!j.success) throw new Error();
          (window.dataLayer = window.dataLayer || []).push({ event: 'generate_lead', form_key: 'blog_subscribe', form_location: location.pathname });
          form.hidden = true;
          box.querySelector('.fine').hidden = true;
          ok.hidden = false;
        })
        .catch(() => fail('Something went wrong. Please try again.'));
    });
  }
})();
</script>`;

// ---------- people (AEO S8, J1) ----------
// content/authors.json holds the real people who write and review posts, with titles exactly as the
// Forsured site or an approved release states them (W8). A post names one by "author" (and
// optionally "reviewer"). Empty until a person is approved,
// so posts fall back to the Organization.
const personId = (a) => `${SITE}/#${a.id}`;
const authorUrl = (a) => `/blog/authors/${a.id}/`;
const personNode = (a) => ({
  '@type': 'Person',
  '@id': personId(a),
  name: a.name,
  jobTitle: a.jobTitle,
  url: `${SITE}${authorUrl(a)}`,
  ...(a.bio ? { description: a.bio } : {}),
  ...(a.image ? { image: a.image.startsWith('http') ? a.image : `${SITE}${a.image}` } : {}),
  ...(a.linkedin ? { sameAs: [a.linkedin] } : {}),
  worksFor: { '@id': ORG['@id'] },
  ...(a.knowsAbout ? { knowsAbout: a.knowsAbout } : {}),
});
const personLink = (a) => `<a href="${authorUrl(a)}" rel="author">${esc(a.name)}</a>`;

// The credit block at the foot of every post (S8): who wrote it, who reviewed it, and the dates.
function aboutArticle(p, author, reviewer) {
  const dates = `Published <time datetime="${day(p.date)}">${human(p.date)}</time>${day(p.updated) !== day(p.date) ? `. Updated <time datetime="${day(p.updated)}">${human(p.updated)}</time>` : ''}.`;
  const who = author
    ? `<div class="who">${author.image ? `<img src="${esc(author.image)}" width="64" height="64" alt="${esc(author.name)}" loading="lazy" decoding="async"/>` : ''}<p>Written by ${personLink(author)}, ${esc(author.jobTitle)}.${author.credential ? ` ${esc(author.credential)}` : ''}</p></div>`
    : '<p>Written by the Forsured team.</p>';
  const rev = reviewer ? `\n      <p>Reviewed by ${personLink(reviewer)}, ${esc(reviewer.jobTitle)}.</p>` : '';
  return `    <section class="extra about-article" aria-labelledby="about-article">
      <h2 id="about-article">About this article</h2>
      ${who}${rev}
      <p>${dates} Every source is linked above.</p>
    </section>`;
}

function postPage(p, posts) {
  const image = `/blog/${p.slug}/og.png`;
  const publishers = [...new Set(p.sources.map((s) => s.publisher).filter(Boolean))];
  const others = posts.filter((o) => o !== p);
  const related = [...others.filter((o) => o.category === p.category), ...others.filter((o) => o.category !== p.category)].slice(0, 3);
  const people = readAuthors();
  const author = p.author && people.find((a) => a.id === p.author);
  const reviewer = p.reviewer && people.find((a) => a.id === p.reviewer);
  if (p.author && !author) throw new Error(`${p.slug}: author "${p.author}" is not in content/authors.json`);
  if (p.reviewer && !reviewer) throw new Error(`${p.slug}: reviewer "${p.reviewer}" is not in content/authors.json`);
  // Publisher sites, taken from the source links themselves (AEO J3). Never a guessed Wikidata ID.
  const publisherUrl = (name) => {
    const s = p.sources.find((x) => x.publisher === name);
    try {
      return new URL(s.url).origin + '/';
    } catch {
      return undefined;
    }
  };
  const graph = [
    {
      '@type': 'BlogPosting',
      '@id': `${SITE}${p.url}#article`,
      headline: p.title,
      description: p.description,
      image: [
        { '@type': 'ImageObject', url: `${SITE}/blog/${p.slug}/hero.png`, width: 1600, height: 800, caption: heroAlt(p) },
        { '@type': 'ImageObject', url: `${SITE}${image}`, width: 1200, height: 630 },
      ],
      thumbnailUrl: `${SITE}${image}`,
      datePublished: p.date,
      dateModified: p.updated,
      author: { '@id': author ? personId(author) : ORG['@id'] },
      ...(reviewer ? { reviewedBy: { '@id': personId(reviewer) } } : {}),
      // The one canonical Organization is defined on the homepage (AEO J2); posts point to it.
      publisher: { '@id': ORG['@id'] },
      mainEntityOfPage: `${SITE}${p.url}`,
      articleSection: p.category,
      keywords: (p.tags || []).join(', '),
      wordCount: p.body.replace(/^::\w+.*$/gm, '').trim().split(/\s+/).length,
      inLanguage: 'en-US',
      isPartOf: { '@type': 'Blog', '@id': `${SITE}/blog/#blog`, name: 'Forsured Blog', isPartOf: { '@id': WEBSITE['@id'] } },
      encoding: { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: `${SITE}${p.url}index.md` },
      mentions: publishers.map((name) => ({ '@type': 'Organization', name, url: publisherUrl(name) })),
      about: (p.tags || []).slice(0, 4).map((t) => ({ '@type': 'Thing', name: t })),
      citation: p.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url, publisher: s.publisher ? { '@type': 'Organization', name: s.publisher } : undefined })),
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.dek', '.tldr'] },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Forsured', item: `${SITE}/` },
        p.library ? { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE}/guides/` } : { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
        { '@type': 'ListItem', position: 3, name: p.title, item: `${SITE}${p.url}` },
      ],
    },
    WEBSITE,
    ...[author, reviewer].filter(Boolean).filter((a, i, all) => all.indexOf(a) === i).map(personNode),
  ];
  // Extra schema.org nodes from front matter (`schema`), e.g. the ItemList and SoftwareApplication
  // entries on a buyer's guide. Every node's @id must sit on this post's URL.
  if (p.schema && p.schema.length) {
    for (const n of p.schema) if (!String(n['@id'] || '').startsWith(`${SITE}${p.url}#`)) throw new Error(`${p.slug}: schema node @id must start with ${SITE}${p.url}#`);
    const list = p.schema.find((n) => n['@type'] === 'ItemList');
    if (list) graph[0].hasPart = { '@id': list['@id'] };
    graph.splice(1, 0, ...p.schema);
  }
  // One VideoObject per embedded Ask the Construction Guy video, linked from the article.
  const vids = [...new Set([...(p.feature ? [p.feature.video] : []), ...videoIds(p.body)])];
  if (vids.length) {
    graph[0].video = vids.map((id) => ({ '@id': `${SITE}${p.url}#video-${id}` }));
    graph.splice(1, 0, ...vids.map((id) => {
      const v = video(id);
      return {
        '@type': 'VideoObject',
        '@id': `${SITE}${p.url}#video-${id}`,
        name: v.title,
        description: v.description,
        thumbnailUrl: [`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`],
        uploadDate: v.uploadDate,
        duration: `PT${v.seconds}S`,
        embedUrl: `https://www.youtube.com/embed/${id}`,
        url: watchUrl(id),
        inLanguage: 'en-US',
        ...(v.transcript ? { transcript: v.transcript } : {}),
        ...(hasHost(v) ? { actor: { '@type': 'Person', name: VIDEO_DATA.host.name } } : {}),
        publisher: { '@id': ORG['@id'] },
      };
    }));
  }
  if (p.faq && p.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
    });
  }
  return `${head({
    title: p.seoTitle || `${p.title} | Forsured`,
    description: p.description,
    url: p.url,
    image,
    imageAlt: p.title,
    type: 'article',
    published: p.date,
    modified: p.updated,
    section: p.category,
    tags: p.tags,
    md: true,
    css: p.feature || MEDIA_LINE_ANY.test(p.body) ? MEDIA_CSS : '',
    jsonld: { '@context': 'https://schema.org', '@graph': graph },
  })}
${nav('blog')}

<main id="main">
<article class="edge">
  <div class="col">
    <header class="post-head">
      <p class="crumbs">${p.library ? '<a href="/guides/">Guides</a>' : '<a href="/blog/">Blog</a>'} / ${esc(p.category)}</p>
      <span class="label">${esc(p.category)}</span>
      <h1 style="margin-top:16px">${esc(p.title)}</h1>
      <p class="dek">${inline(p.dek)}</p>${author ? `
      <p class="byline">${author.image ? `<img src="${esc(author.image)}" width="40" height="40" alt="" decoding="async"/>` : ''}<span>By ${personLink(author)}<span class="byline-t">${esc(author.jobTitle)}, Forsured</span></span></p>` : ''}
      <p class="meta"><span>Published <time datetime="${day(p.date)}">${human(p.date)}</time></span>${day(p.updated) !== day(p.date) ? `<span>Updated <time datetime="${day(p.updated)}">${human(p.updated)}</time></span>` : ''}</p>
      ${shareBar(p, 'Share this post')}
    </header>
${p.feature ? `    ${featureBlock(p)}
` : `    <figure class="hero"><img src="hero.png" width="1600" height="800" alt="${esc(heroAlt(p))}" fetchpriority="high" decoding="async"/></figure>
`}    <aside class="tldr" aria-labelledby="tldr">
      <h2 id="tldr">The short version</h2>
      <ul>${p.takeaways.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>
    </aside>${p.feature && !/^::hero$/m.test(p.body) ? `
    <figure class="hero"><img src="hero.png" width="1600" height="800" alt="${esc(heroAlt(p))}" loading="lazy" decoding="async"/></figure>` : ''}
    <div class="prose">
${markdown(p.body, path.join(ROOT, 'blog', p.slug), '', p)}
    </div>
    ${CHECKER_CALLOUT}
    <section class="share-end" aria-labelledby="share-end">
      <h2 id="share-end">Know someone who reviews contractor COIs? Pass this along.</h2>
      ${shareBar(p, 'Share this post again')}
    </section>
    ${subscribe('sub', 'post')}
    ${aboutForsured({ ask: CHECKER_ASK, checker: true })}
${p.faq && p.faq.length ? `    <section class="extra" aria-labelledby="faq">
      <h2 id="faq">Common questions</h2>
${p.faq.map((f) => `      <h3>${inline(f.q)}</h3>\n      <p>${inline(f.a)}</p>`).join('\n')}
    </section>
` : ''}    <section class="extra sources" aria-labelledby="sources">
      <h2 id="sources">Sources</h2>
      <ol>${p.sources.map((s) => `<li><a href="${esc(s.url)}"${s.verbatim ? ' data-verbatim' : ''}>${esc(s.title)}</a>${s.publisher ? `, ${esc(s.publisher)}` : ''}${s.date ? `, ${esc(s.date)}` : ''}</li>`).join('')}</ol>
      <p class="note">We link to the original reporting and research behind every post. This post is general information, not legal or insurance advice: Forsured is a software company, not a law firm or a licensed insurance agency, so confirm anything you'll rely on with your broker or attorney. Spotted something we got wrong? Write to <a href="mailto:hello@forsured.ai">hello@forsured.ai</a> and we'll fix it.</p>
    </section>
${aboutArticle(p, author, reviewer)}
  </div>
</article>
${related.length ? `<section class="more" aria-labelledby="more"><div class="edge"><h2 id="more">Keep reading</h2><ul class="cards">${related.map((r) => card(r)).join('')}</ul></div></section>` : ''}
</main>

${BAND_BLOG}

${vids.length ? VIDEO_JS + '\n' : ''}${SHARE_JS}
${SUB_JS}
${FOOTER()}`;
}

function indexPage(posts) {
  const [lead, ...rest] = posts;
  const categories = [...new Set(posts.map((p) => p.category))];
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE}/blog/#blog`,
        name: 'Forsured Blog',
        url: `${SITE}/blog/`,
        description: INDEX.description,
        publisher: ORG,
        isPartOf: { '@id': WEBSITE['@id'] },
        inLanguage: 'en-US',
        blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}${p.url}`, datePublished: p.date })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Forsured', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
        ],
      },
      WEBSITE,
    ],
  };
  return `${head({ ...INDEX, url: '/blog/', image: '/blog/og.png', imageAlt: 'The Forsured Blog', type: 'website', jsonld })}
${nav('blog')}

<main id="main" class="edge">
  <header class="index-head">
    <span class="label">Forsured Blog</span>
    <h1 style="margin-top:16px">Notes on construction insurance compliance.</h1>
    <p class="dek">What we're reading, hearing and learning about contractor COIs, project requirements and the risk that slips between them. Plain answers, with the sources linked.</p>
    <ul class="topics" aria-label="Topics">${categories.map((c) => `<li><span class="label">${esc(c)}</span></li>`).join('')}</ul>
  </header>
  <a class="lead" href="${lead.url}">
    <div>
      <span class="label">Latest · ${esc(lead.category)}</span>
      <h2>${esc(lead.title)}</h2>
      <p>${esc(lead.description)}</p>
      <time datetime="${day(lead.date)}">${human(lead.date)} · ${lead.minutes} min read</time>
    </div>
    <img src="${lead.slug}/hero.png" width="1600" height="800" alt="" fetchpriority="high" decoding="async"/>
  </a>
  ${subscribe('sub', 'index', 'index-sub')}
  ${rest.length ? `<section class="all" aria-labelledby="all"><h2 id="all">All posts</h2><ul class="cards">${rest.map((p) => card(p)).join('')}</ul></section>` : ''}
</main>

${BAND_BLOG}

${SUB_JS}
${FOOTER()}`;
}

const INDEX = {
  title: 'Forsured Blog | Construction Insurance Compliance Insights',
  description: 'Plain answers on contractor COIs, project requirements, additional insured endorsements and construction risk, with the sources linked.',
};

// ---------- guides library ----------
// /guides/: every buyer's guide and every library post in one place. A library post ("library": true)
// is a full post at /blog/<slug>/ that stays out of the blog index, the RSS feed and subscriber emails,
// so a large set of reference guides can build up without flooding the blog. It is still in the
// sitemap, llms.txt and this hub, and other posts link to it, so search and AI answer engines find it.
const GUIDES = {
  title: "Guides: COI software buyer's guides and references | Forsured",
  description: "Buyer's guides and reference guides on COI tracking software, contractor certificates, endorsements and project requirements, with the sources linked.",
};
const isGuide = (p) => p.library || p.category === "Buyer's guide";

function guidesPage(posts) {
  const guides = posts.filter(isGuide);
  const groups = [...new Set(guides.map((p) => p.category))].map((c) => [c, guides.filter((p) => p.category === c)]);
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE}/guides/#collection`,
        name: 'Forsured Guides',
        url: `${SITE}/guides/`,
        description: GUIDES.description,
        publisher: ORG,
        isPartOf: { '@id': WEBSITE['@id'] },
        inLanguage: 'en-US',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: guides.length,
          itemListElement: guides.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${p.url}`, name: p.title })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Forsured', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE}/guides/` },
        ],
      },
      WEBSITE,
    ],
  };
  return `${head({ ...GUIDES, url: '/guides/', image: '/blog/og.png', imageAlt: 'Forsured Guides', type: 'website', jsonld })}
${nav('guides')}

<main id="main" class="edge">
  <header class="index-head">
    <span class="label">Guides</span>
    <h1 style="margin-top:16px">Guides for buying and running COI compliance.</h1>
    <p class="dek">Buyer's guides and reference guides on COI tracking software, contractor certificates, endorsements and project requirements. Plain answers, with the sources linked.</p>
  </header>
${groups.map(([c, list], i) => `  <section class="all" aria-labelledby="g-${i}"><h2 id="g-${i}">${esc(c)}</h2><ul class="cards">${list.map((p) => card(p)).join('')}</ul></section>`).join('\n')}
</main>

${BAND}

${FOOTER()}`;
}

function feed(posts) {
  const items = posts
    .map(
      (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}${p.url}</link>
    <guid isPermaLink="true">${SITE}${p.url}</guid>
    <pubDate>${rfc822(p.date)}</pubDate>
    <category>${esc(p.category)}</category>
    <description>${esc(p.description)}</description>
    <content:encoded><![CDATA[<ul>${p.takeaways.map((t) => `<li>${inline(t)}</li>`).join('')}</ul><p><img src="${SITE}${p.url}hero.png" width="1600" height="800" alt="${esc(heroAlt(p))}"/></p>${p.feature ? markdown(`::video ${p.feature.video}`, null, `${SITE}${p.url}`) : ''}${markdown(p.body, path.join(ROOT, 'blog', p.slug), `${SITE}${p.url}`, p)}]]></content:encoded>
    <enclosure url="${SITE}${p.url}og.png" type="image/png" length="${fs.statSync(path.join(ROOT, 'blog', p.slug, 'og.png')).size}"/>
  </item>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>Forsured Blog</title>
  <link>${SITE}/blog/</link>
  <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>${esc(INDEX.description)}</description>
  <language>en-us</language>
  <lastBuildDate>${rfc822(posts[0].updated)}</lastBuildDate>
${items}
</channel>
</rss>
`;
}

// Every public page goes in the sitemap. Pages outside the blog keep their own list here.
// One page per person in content/authors.json, at /blog/authors/<id>/: who they are, where to find
// them, and every post they wrote. The Person here is the same @id each post's author points to (AEO J1).
function authorPage(a, posts) {
  const mine = posts.filter((p) => p.author === a.id);
  const url = authorUrl(a);
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${SITE}${url}#page`,
        url: `${SITE}${url}`,
        name: `${a.name}, ${a.jobTitle} at Forsured`,
        isPartOf: { '@id': WEBSITE['@id'] },
        mainEntity: { '@id': personId(a) },
        inLanguage: 'en-US',
        ...(mine.length ? { hasPart: mine.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}${p.url}`, datePublished: p.date })) } : {}),
      },
      personNode(a),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Forsured', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
          { '@type': 'ListItem', position: 3, name: a.name, item: `${SITE}${url}` },
        ],
      },
      WEBSITE,
    ],
  };
  const first = a.name.split(' ')[0];
  return `${head({
    title: `${a.name}, ${a.jobTitle} | Forsured`,
    description: `${a.name} is ${a.jobTitle} at Forsured, continuous insurance compliance software for construction. Posts, background and where to find ${first}.`.slice(0, 170),
    url,
    image: '/blog/og.png',
    imageAlt: `${a.name}, Forsured`,
    type: 'profile',
    css: AUTHOR_CSS,
    jsonld,
  })}
${nav('blog')}

<main id="main" class="edge">
  <div class="col">
    <header class="author-head">
      <p class="crumbs"><a href="/blog/">Blog</a> / Authors</p>
      ${a.image ? `<img class="author-img" src="${esc(a.image)}" width="128" height="128" alt="Portrait of ${esc(a.name)}" decoding="async"/>` : ''}
      <h1>${esc(a.name)}</h1>
      <p class="author-t">${esc(a.jobTitle)}, Forsured</p>
      ${a.bio ? `<p class="dek">${esc(a.bio)}</p>` : ''}
      <div class="btns"><a class="cta-g" href="${esc(a.linkedin)}" rel="me">Follow ${esc(first)} on LinkedIn</a></div>
    </header>
    <section class="author-posts" aria-labelledby="author-posts">
      <h2 id="author-posts">${mine.length ? `Posts by ${esc(first)}` : `${esc(first)}'s posts will show here`}</h2>
      ${mine.length ? `<ul class="cards">${mine.map((p) => card(p)).join('')}</ul>` : `<p>Read the latest from the Forsured team on the <a href="/blog/">blog</a>.</p>`}
    </section>
  </div>
</main>

${BAND}

${FOOTER()}`;
}
const AUTHOR_CSS = `.author-head{padding:48px 0 8px}
.author-img{display:block;width:128px;height:128px;border-radius:50%;border:1px solid #E4E7EC;margin:8px 0 20px}
.author-t{margin-top:8px;font-size:16px;font-weight:500;color:#344051}
.author-head .btns{display:flex;gap:12px;margin-top:24px}
.author-posts{padding:40px 0 64px}
.author-posts h2{font-family:var(--serif);font-weight:400;font-size:28px;letter-spacing:-.015em;line-height:1.25;margin-bottom:20px}
.author-posts .cards{grid-template-columns:1fr}
.author-posts p a{text-decoration:underline;text-decoration-color:#FB612A;text-underline-offset:3px}`;

const STATIC_PAGES = [
  { url: '/', priority: '1.0' },
  { url: '/irmi-field-guide/', priority: '0.5' },
  { url: '/builtworlds-field-guide/', priority: '0.5' },
  { url: '/built-week-field-guide/', priority: '0.5' },
];

function sitemap(posts) {
  const latest = day(posts[0].updated);
  const urls = [
    ...STATIC_PAGES.map((p) => ({ ...p, lastmod: null })),
    { url: '/blog/', priority: '0.8', lastmod: latest },
    { url: '/guides/', priority: '0.8', lastmod: day(posts.filter(isGuide).map((p) => p.updated).sort().pop() || posts[0].updated) },
    ...posts.map((p) => ({ url: p.url, priority: '0.7', lastmod: day(p.updated) })),
    ...statePages().urls.map((url) => ({ url, priority: url === '/coi-requirements/' ? '0.8' : '0.6', lastmod: statePages().reviewed })),
    { url: researchPages().url, priority: '0.7', lastmod: researchPages().updated },
    ...readAuthors().map((a) => ({ url: authorUrl(a), priority: '0.5', lastmod: null })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.url}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
}

const ROBOTS = `# forsured.ai is open to search engines and AI answer engines alike.
User-agent: *
Allow: /

# Named so the intent is explicit: these crawlers power AI search and answers.
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

function llms(posts) {
  return `# Forsured

> Forsured is construction insurance compliance software. It checks every contractor certificate of insurance (COI) against a project's insurance requirements, flags coverage and endorsement gaps, brings the contractor's broker into the fix, and keeps checking for the life of the project. Built for general contractors, trade contractors and insurance brokers in the United States.

Key facts:
- Website: ${SITE}
- Contact: hello@forsured.ai
- Offer: a free COI risk check. Send one project's requirements and a contractor COI or two, and Forsured shows every gap it finds.
- Integrations: Procore (available for early access customers).
- Content on this site is general information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency, and doesn't sell insurance.

## Product

- [Forsured home](${SITE}/): what Forsured does, how the review works, and who it's for (general contractors, brokers, trade contractors)
- [Free COI checker](${CHECKER}): upload a certificate of insurance and see Forsured check it
- [Free COI risk check](${SITE}/#demo): send one project's requirements and a contractor COI
- [Guides](${SITE}/guides/): buyer's guides and reference guides on COI tracking software, contractor COIs and project requirements

## Blog

${posts.map((p) => `- [${p.title}](${SITE}${p.url}): ${p.description} Markdown: ${SITE}${p.url}index.md`).join('\n')}

## Contractor insurance requirements by state

${statePages().llms}

## Research from COI Journal

${researchPages().llms}

## Optional

- [Every post in full](${SITE}/llms-full.txt)
- [Blog RSS feed](${SITE}/blog/feed.xml)
- [IRMI CRC 2026 field guide](${SITE}/irmi-field-guide/): an independent guide to the 2026 Construction Risk Conference
- [BuiltWorlds Venture East 2026 field guide](${SITE}/builtworlds-field-guide/): an independent guide to AEC Emerging Tech 2026 in Boston
- [Boston Built Week 2026 field guide](${SITE}/built-week-field-guide/): an independent guide to every event on the Boston Built Week calendar, Nov 15 to 21, 2026
`;
}

// The post as plain Markdown: what an AI answer engine reads when it follows the text/markdown alternate.
// Image paths become absolute URLs.
function postMarkdown(p) {
  const abs = (md) =>
    md
      .replace(/!\[([^\]]*)\]\(([\w.-]+\.(?:png|jpg))/g, (_, a, src) => `![${a}](${SITE}${p.url}${src}`)
      .replace(/^::hero$/gm, '')
      .replace(/^::(coverage|linkedin|shoutouts|quotes)$/gm, (_, kind) => mediaText(kind, p))
      .replace(/^(#{2,3} .*?)\s+\{#[a-z0-9-]+\}$/gm, '$1')
      .replace(/\]\(#([a-z0-9-]+)\)/g, `](${SITE}${p.url}#$1)`)
      .replace(/^::video ([\w-]{11})$/gm, (_, id) => {
        const v = video(id);
        return `Video: [${v.title}](${watchUrl(id)}) (${clock(v.seconds)}).${disclosure(v) ? ` ${disclosure(v)}` : ''}\n\n${videoText(v)}`;
      });
  return `# ${p.title}

> ${plain(p.dek)}

Published ${human(p.date)}${day(p.updated) !== day(p.date) ? `, updated ${human(p.updated)}` : ''} by ${postAuthorName(p)}. ${p.category}. Source: ${SITE}${p.url}

![${heroAlt(p)}](${SITE}${p.url}hero.png)

## The short version

${p.takeaways.map((t) => `- ${t}`).join('\n')}
${p.feature ? `\n${abs(`::video ${p.feature.video}`)}\n` : ''}
${abs(p.body)}

## About Forsured

${PRODUCT}

${PRODUCT_POINTS.map((t) => `- ${t}`).join('\n')}
${QUOTE ? `\n> "${QUOTE.text}" -- ${QUOTE.name}, ${QUOTE.org}\n` : ''}
Free COI checker: upload a contractor COI and see what Forsured finds. ${checkerUrl('markdown')}

Free COI risk check: send one project's requirements and a contractor COI or two, and we'll show you every gap we find. ${SITE}/#demo
${p.faq && p.faq.length ? `\n## Common questions\n\n${p.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}\n` : ''}
## Sources

${p.sources.map((s, i) => `${i + 1}. [${s.title}](${s.url})${s.publisher ? `, ${s.publisher}` : ''}${s.date ? `, ${s.date}` : ''}`).join('\n')}

General information, not legal or insurance advice. Forsured is a software company, not a law firm or a licensed insurance agency. Confirm anything you'll rely on with your broker or attorney.

---
Forsured: construction insurance compliance software. ${SITE} · hello@forsured.ai
`;
}

function postAuthorName(p) {
  const a = p.author && readAuthors().find((x) => x.id === p.author);
  return a ? `${a.name}, ${a.jobTitle}, Forsured` : 'Forsured';
}

// Every post in full, for answer engines that read one file instead of crawling (llmstxt.org).
function llmsFull(posts) {
  return `${llms(posts)}
# Full text of every post

${posts.map((p) => postMarkdown(p).replace(/^# /, '## ').replace(/\n(#{2,3}) /g, '\n#$1 ')).join('\n\n')}`;
}

// ---------- state guides ----------
// /coi-requirements/ and one page per state, from content/coi-requirements/states.js. They share this
// file's page parts, so tools/states/pages.js is loaded once this module's exports are in place.
let researchCache;
function researchPages() {
  if (!researchCache) researchCache = require('../research/pages').build();
  return researchCache;
}

let stateCache;
function statePages() {
  if (!stateCache) stateCache = require('../states/pages').build();
  return stateCache;
}

// ---------- write or check ----------

function build() {
  const posts = readPosts();
  if (!posts.length) throw new Error('no posts in content/blog');
  for (const p of posts) if (!p.hero) throw new Error(`${p.slug}: front matter needs "hero" (see content/blog/README.md)`);

  // Every post needs its share card and hero image (tools/blog/og.js makes them).
  const missing = ['blog/og.png', ...posts.flatMap((p) => [`blog/${p.slug}/og.png`, `blog/${p.slug}/hero.png`])].filter((f) => !fs.existsSync(path.join(ROOT, f)));
  if (missing.length) throw new Error(`missing images (run node tools/blog/og.js): ${missing.join(', ')}`);

  const files = new Map();
  // Library posts are built and listed on /guides/, but kept off the blog index, the feed and email.
  const feedPosts = posts.filter((p) => !p.library);
  files.set('blog/index.html', indexPage(feedPosts));
  files.set('guides/index.html', guidesPage(posts));
  const gateFails = [];
  for (const p of posts) {
    const html = postPage(p, posts);
    files.set(`blog/${p.slug}/index.html`, html);
    files.set(`blog/${p.slug}/index.md`, postMarkdown(p));
    // AEO pre-publish checklist (tools/blog/aeo.js): a gated post that misses anything doesn't build.
    const brief = aeo.readBrief(p.slug);
    if (aeo.gated(p, brief)) {
      const { fails, warns } = aeo.check(p, brief, html);
      for (const w of warns) console.warn(`aeo warning, ${p.slug}: ${w}`);
      gateFails.push(...fails.map((f) => `${p.slug}: ${f}`));
    }
  }
  if (gateFails.length) throw new Error(`AEO checklist failed (content/blog/README.md, "AEO checklist"):\n  ${gateFails.join('\n  ')}`);
  for (const a of readAuthors()) files.set(`blog/authors/${a.id}/index.html`, authorPage(a, feedPosts));
  for (const [rel, content] of statePages().files) files.set(rel, content);
  for (const [rel, content] of researchPages().files) files.set(rel, content);
  files.set('blog/feed.xml', feed(feedPosts));
  files.set('sitemap.xml', sitemap(posts));
  files.set('robots.txt', ROBOTS);
  files.set('llms.txt', llms(posts));
  files.set('llms-full.txt', llmsFull(posts));
  // The welcome email Make sends each new subscriber, fetched by the scenario at send time so its
  // "Start here" reads stay current. Not a page: kept out of search and the sitemap.
  const { email, welcome, weekly, weeks } = require('./email');
  // Each post's subscriber email ({subject, html} with "Hi there,"), which the Make scenario sends to
  // every Blog subscribers member when the post shows up in the feed.
  for (const p of feedPosts) {
    const e = email(p);
    files.set(`blog/${p.slug}/email.json`, `${JSON.stringify({ subject: e.subject, html: e.html }, null, 2)}\n`);
  }
  // The Monday digest: one {week, subject, html, slugs} per week that has posts, keyed on its Monday.
  // The Apps Script mailer fetches last week's file every Monday morning and sends it to every
  // Blog subscribers member. A week with no posts has no file, so nothing goes out.
  for (const [monday, list] of weeks(feedPosts)) {
    const w = weekly(monday, list);
    files.set(`blog/email/weekly/${monday}.json`, `${JSON.stringify({ week: w.week, subject: w.subject, html: w.html, slugs: w.slugs }, null, 2)}\n`);
  }
  files.set('blog/email/welcome.html', welcome('', feedPosts).html.replace('<meta charset="UTF-8"/>', '<meta charset="UTF-8"/><meta name="robots" content="noindex"/>'));

  const stale = [];
  for (const [rel, content] of files) {
    const file = path.join(ROOT, rel);
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (current === content) continue;
    if (CHECK) stale.push(rel);
    else {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
      console.log(`wrote ${rel}`);
    }
  }
  if (CHECK && stale.length) {
    console.error(`out of date, run node tools/blog/build.js: ${stale.join(', ')}`);
    process.exit(1);
  }
  return posts;
}

module.exports = { GTAG, PRODUCT, PRODUCT_POINTS, QUOTE, aboutForsured, readPosts, markdown, esc, inline, human, day, head, nav, FOOTER, BAND, ORG, WEBSITE, SITE, ROOT };
if (require.main === module) build();
