/* Small, dependency-free UI layer. Portfolio content lives in content/portfolio.js. */
(() => {
    'use strict';
    const data = {...window.PORTFOLIO, projects: window.PORTFOLIO.projects.filter(p => !p.draft)};
    const $ = (s, root = document) => root.querySelector(s);
    const $$ = (s, root = document) => [...root.querySelectorAll(s)];
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    // Reject dangerous URL schemes. Relative paths work on both GitHub Pages and local files.
    const safeUrl = value => { const v = String(value || '').trim(); return v && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(v) ? esc(v) : /^(https?:\/\/|mailto:)/i.test(v) ? esc(v) : ''; };
    const paths = {
        home: '<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>', education: '<path d="m2 9 10-5 10 5-10 5-10-5ZM6 11v6q6 5 12 0v-6M22 9v7"/>', research: '<path d="M9 3h6M10 3v7L4 20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1l-6-10V3M8 15h8"/><circle cx="11" cy="18" r=".5"/>', folder: '<path d="M3 7V5h7l2 3h9v12H3V7ZM3 11h18"/>', award: '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>', code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>', book: '<path d="M3 5h6q3 0 3 3 0-3 3-3h6v14h-6q-3 0-3 2-1-2-4-2H3ZM12 8v13"/>', personal: '<path d="M20 8c0-5-6-6-8-1-2-5-8-4-8 1 0 5 8 11 8 11s8-6 8-11Z"/>', document: '<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h8"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>', chart: '<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>', wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8h18M21 12h-6v5h6"/><circle cx="17" cy="14.5" r=".5"/>', database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>', globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>', cube: '<path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10"/>', game: '<path d="M7 7h10c3 0 5 7 4 10-1 2-4 1-6-2H9c-2 3-5 4-6 2-1-3 1-10 4-10Z M7 10v4m-2-2h4m7-1h.01m2 2h.01"/>', shield: '<path d="M12 3 3 7v5c0 5 5 8 9 10 4-2 9-5 9-10V7ZM8 12l3 3 5-6"/>', search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>', layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M8 8v12"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3-1-1 4 3 2v2l-2 2 2 4 3-1 2 1 1 3h4l1-3 2-1 3 1 2-4-2-2v-2l2-2-2-4-3 1-2-1-1-3z" transform="translate(1 0) scale(.91)"/>', left: '<path d="m14 6-6 6 6 6"/>', right: '<path d="m10 6 6 6-6 6"/>', external: '<path d="M13 3h8v8m0-8L10 14M10 5H4v15h15v-6"/>', download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', print: '<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6z"/>'
    };
    const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.document}</svg>`;
    const sections = [['home', 'Welcome', 'home'], ['about', 'About me', 'user'], ['education', 'Education', 'education'], ['projects', 'Projects', 'folder'], ['achievements', 'Credentials', 'award'], ['skills', 'Skills', 'code'], ['library', 'Academic library', 'book'], ['personal', 'Personal', 'personal'], ['resume', 'Résumé', 'document'], ['contact', 'Contact', 'mail']].map(([id, title, icon]) => ({ id, title, icon }));
    const sectionFor = id => sections.find(s => s.id === id) || sections[0];
    const tags = values => `<div class="tags">${(values || []).map(v => `<span class="tag">${esc(v)}</span>`).join('')}</div>`;
    const heading = (label, title, desc = '') => `<div class="section-heading"><div class="eyebrow">${esc(label)}</div><h1>${esc(title)}</h1>${desc ? `<p class="lead">${esc(desc)}</p>` : ''}</div>`;
    const link = (label, url, ic = 'external', secondary = true) => safeUrl(url) ? `<a class="button ${secondary ? 'secondary' : ''}" href="${safeUrl(url)}" ${/^https?:/i.test(url) ? 'target="_blank" rel="noopener noreferrer"' : ''}>${icon(ic)}${esc(label)}</a>` : '';
    const explorerState = {projects:{query:'',category:'All',top:0,view:'gallery'},library:{query:'',category:'All',top:0},research:{top:0}};
    const matches = (query,text) => query.trim().toLowerCase().split(/\s+/).every(word=>text.toLowerCase().includes(word));
    const demoLabel = p => p.demo?.includes('grc/') ? 'Read full paper' : p.id==='cic-iot' ? 'Explore results' : p.id==='malware-database' ? 'Explore SQL examples' : p.id==='cesium' ? 'Compare imagery' : p.id==='flight-tracker' ? 'Launch 3D flight tracker' : p.id==='tic-tac-toe' ? 'Play local game' : 'Launch demo';
    const projectLink = p => `#projects/${encodeURIComponent(p.id)}`;
    const preview = p => `<div class="project-preview"><img src="${safeUrl(p.thumbnail)}" alt="" loading="lazy" decoding="async" width="800" height="500"></div>`;
    const feature = p => `<a class="feature-card visual-feature" href="${projectLink(p)}">${preview(p)}<div class="feature-copy"><div class="project-meta">${esc(p.category)}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="feature-more">Explore project →</span></div></a>`;
    const projectCard = p => `<a class="project-card" href="${projectLink(p)}">${preview(p)}<div class="project-body"><div class="project-meta">${esc(p.category)}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="project-tech">${esc(p.technologies.slice(0,3).join(' · '))}</div></div><span class="card-arrow" aria-hidden="true">›</span></a>`;
    const projectList = items => items.length ? items.map(p => `<article class="project-entry">${projectCard(p)}${p.demo ? `<a class="quick-demo" href="${safeUrl(p.demo)}" data-workspace="${esc(p.title)}">${icon('external')} ${demoLabel(p)}</a>` : ''}</article>`).join('') : '<p class="empty">No projects match your search. Try another term or choose All.</p>';
    function renderHome() { const p = data.profile; return `<section class="home-page"><div class="hero profile-hero"><div><div class="eyebrow">${esc(p.pageCopy.homeEyebrow)}</div><h1>${esc(p.name)}</h1><div class="subtitle">${esc(p.headline)}</div><p class="lead">${esc(p.intro)}</p><div class="hero-actions"><a href="#about" class="button">${icon('user')} Get to know me</a><a href="#resume" class="button secondary">${icon('document')} View résumé</a><a href="#projects" class="button secondary">${icon('folder')} Explore my work</a></div><div class="home-social"><a href="${safeUrl(p.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="${safeUrl(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="mailto:${esc(p.email)}">${icon('mail')} Email</a></div></div><figure class="portrait" style="margin:0"><div class="portrait-inner">${safeUrl(p.portrait) ? `<img src="${safeUrl(p.portrait)}" alt="Portrait of ${esc(p.name)}" width="200" height="200" decoding="async">` : '<div class="portrait-placeholder" aria-label="EG monogram"><strong>EG</strong></div>'}</div><figcaption class="portrait-caption">${esc(p.name)}<small>${esc(p.pageCopy.portraitCaption)}</small></figcaption></figure></div><div class="section-subhead"><h2>Selected academic work</h2><a href="#projects">View all projects →</a></div><div class="featured-grid">${['cic-iot','cyber-capstone'].map(id=>data.projects.find(x=>x.id===id)).filter(Boolean).map(feature).join('')}</div><div class="home-personal"><div><div class="eyebrow">Beyond the work</div><h2>${esc(p.pageCopy.personalHeading)}</h2><p>${esc(p.personalLine)}</p><a href="#personal">My personal perspectives →</a></div></div><div class="home-note">${esc(p.pageCopy.homeNote)}</div></section>`; }
    function renderAbout() { const p=data.profile; return `<section class="about-page">${heading('The person behind the work', 'About me', p.biography)}<div class="about-purpose"><div class="eyebrow">Why GRC?</div><h2>${esc(p.pageCopy.purposeHeading)}</h2><p>${esc(p.motivation)}</p><a href="#projects/cyber-capstone" class="button secondary">${icon('shield')} Explore my security work</a></div><div class="section-subhead"><h2>My journey</h2></div><div class="journey-grid">${p.aboutSections.map((a,i)=>`<article class="info-card journey-card"><div class="journey-heading"><div class="card-icon achievement-icon">${icon(a.icon)}</div><div><div class="eyebrow">Chapter ${String(i+1).padStart(2,'0')}</div><h3>${esc(a.title)}</h3></div></div><p>${esc(a.text)}</p></article>`).join('')}</div><div class="section-subhead work-heading"><h2>How I work</h2></div><div class="work-grid">${p.workingStyle.map(a=>`<article class="info-card work-card"><span class="card-icon">${icon(a.icon)}</span><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p><a href="#${esc(a.route)}">${esc(a.label)} →</a></article>`).join('')}</div><div class="hero-actions"><a class="button" href="#education">Academic journey</a><a class="button secondary" href="#personal">Personal perspectives</a><a class="button secondary" href="#projects?category=research">Research & data</a></div></section>`; }
    function renderEducation() { return `<section>${heading('Academic journey', 'Education', data.profile.pageCopy.educationIntro)}<div class="timeline">${data.education.map(e => `<article class="info-card timeline-item"><div class="period">${esc(e.period)}</div><h2>${esc(e.title)}</h2><div class="subtitle">${esc(e.subtitle)}</div><p>${esc(e.description)}</p>${tags(e.tags)}</article>`).join('')}</div><div class="hero-actions"><a href="#achievements" class="button secondary">${icon('award')} Academic achievements</a></div></section>`; }
    function renderResearch() { return `<section class="explorer-pane">${heading('Investigation & discovery', 'Data & Research', 'Research experience, data analysis and the technical questions that motivate my work.')}<div class="project-list scroll-list" tabindex="0" role="region" aria-label="Research projects">${projectList(data.projects.filter(p => p.category === 'Data & Research'))}</div><div class="notice">Research results are reported from academic experiments; case studies distinguish individual contributions and project limitations.</div></section>`; }
    function renderProjects() { return `<section class="explorer-pane">${heading('Project explorer', 'Projects', 'Research, software and academic work in one collection. The GRC papers are academic simulations; they do not represent real organizational audits or deployed controls.')}<div class="project-controls"><label class="sr-only" for="project-search">Search projects</label><input id="project-search" type="search" placeholder="Find a project…" autocomplete="off"><div class="filters" id="project-filters" role="group" aria-label="Filter projects">${['All', ...new Set(data.projects.map(p => p.category))].map((v, i) => `<button class="filter" type="button" data-category="${esc(v)}" aria-pressed="${i === 0}">${esc(v)}</button>`).join('')}</div></div><div class="result-bar"><span id="project-count" role="status"></span><div class="view-controls"><button id="project-clear" type="button">Clear filters</button><div class="view-choice" role="group" aria-label="Project layout"><button data-view="gallery" type="button">Gallery</button><button data-view="list" type="button">List</button></div></div></div><div class="project-list scroll-list" id="project-list" tabindex="0" role="region" aria-label="Scrollable project results">${projectList(data.projects)}</div></section>`; }
    function renderProject(p) {
        const c = p.caseStudy || {};
        const section = (title, text) => text ? `<section class="case-section"><h2>${esc(title)}</h2><p>${esc(text)}</p></section>` : '';
        const materials = p.links.filter(l => safeUrl(l.url));
        return `<section class="case-study">
          <a href="#${returnSection}" class="button secondary detail-back">${icon('left')} Back to ${returnSection==='research'?'research':'projects'}</a>
          <header class="case-hero"><div class="case-heading"><div class="eyebrow">${esc(p.category)} · Case study</div><h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p><div class="case-actions">${p.demo ? `<a class="button" data-workspace="${esc(p.title)}" href="${safeUrl(p.demo)}">${icon('external')} ${demoLabel(p)}</a>` : ''}${materials.length ? '<a class="button secondary case-material-jump" href="#case-materials" data-case-jump="case-materials">'+icon('folder')+' Project materials</a>' : ''}<button class="button secondary" type="button" data-copy="project">Share link</button></div></div>${p.thumbnail ? `<figure class="case-preview"><img src="${safeUrl(p.thumbnail)}" alt="${esc(p.thumbnailAlt || p.title)}"><figcaption>${esc(p.thumbnailAlt || 'Project preview')}</figcaption></figure>` : ''}</header>
          ${c.facts?.length ? `<dl class="case-facts">${c.facts.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : ''}
          <div class="case-columns"><div class="case-main">
            ${section('Project objective',c.objective || p.description)}
            <section class="case-section"><h2>My contribution</h2><ul class="case-contributions">${p.contributions.map(v=>`<li>${esc(v)}</li>`).join('')}</ul></section>
            ${section('Technical approach',c.implementation)}
            ${section('Results & deliverables',c.outcome)}
            ${section(c.learningTitle || 'What I learned',c.learning)}
          </div><aside class="case-side" aria-label="Project information">
            <section class="case-panel"><h2>Tools & concepts</h2>${tags(p.technologies)}</section>
            ${c.scope && p.id!=='technical-writing' ? `<section class="case-panel case-scope"><h2>Scope & limitations</h2><p>${esc(c.scope)}</p></section>` : ''}
            <section class="case-panel" id="case-materials"><h2>Project materials</h2>${materials.length ? `<div class="case-resource-list">${materials.map(l=>`<a href="${safeUrl(l.url)}" ${/^https?:/i.test(l.url)?'target="_blank" rel="noopener noreferrer"':''}>${icon(/\.pdf$/i.test(l.url)?'document':/\.(sql|js|ts|py)$/i.test(l.url)?'code':'external')}<span>${esc(l.label)}</span><span aria-hidden="true">›</span></a>`).join('')}</div>` : '<p class="muted">No additional materials published yet.</p>'}</section>
          </aside></div>
          ${p.images.length ? `<section class="case-section case-gallery"><h2>Supporting visuals</h2><div class="gallery">${p.images.filter(i=>safeUrl(i.src)).map(i=>`<figure><a href="${safeUrl(i.src)}" target="_blank" rel="noopener"><img loading="lazy" src="${safeUrl(i.src)}" alt="${esc(i.alt)}"></a><figcaption>${esc(i.alt)}</figcaption></figure>`).join('')}</div></section>` : ''}
        </section>`;
    }
    function renderAchievements() { return `<section>${heading('Milestones & recognition', 'Credentials & accomplishments', 'Professional certifications, academic honors and meaningful milestones.')}<div class="card-grid">${data.achievements.map(a => `<article class="info-card"><div class="card-icon achievement-icon">${icon('award')}</div><h3>${esc(a.title)}</h3><div class="sub">${esc(a.subtitle)}</div><p>${esc(a.description)}</p>${safeUrl(a.image) ? `<img loading="lazy" src="${safeUrl(a.image)}" alt="${esc(a.title)}">` : ''}${safeUrl(a.link) ? `<a href="${safeUrl(a.link)}" target="_blank" rel="noopener noreferrer">View credential ↗</a>` : ''}</article>`).join('')}</div></section>`; }
    function renderSkills() { return `<section>${heading('Experience & capabilities', 'Technical skills', 'Programming, cybersecurity, research and communication.')}${data.skillsTraining ? `<p class="muted">${esc(data.skillsTraining)}</p>` : ''}<div class="card-grid skills-grid">${data.skills.map(g => `<article class="info-card skills-group"><h2>${icon(g.icon)}${esc(g.title)}</h2><ul class="skill-names">${g.items.map(([n]) => `<li>${esc(n)}</li>`).join('')}</ul></article>`).join('')}</div></section>`; }
    const libraryKind = w => /presentation/i.test(w.type) ? 'Presentations' : 'Academic papers';
    const libraryItems = items => items.length ? items.map(w => `<article class="info-card library-card"><div class="book-cover">${w.thumbnail ? `<img src="${safeUrl(w.thumbnail)}" alt="" loading="lazy">` : icon('book')}</div><div class="library-copy"><span class="type">${esc(w.type)}${w.pdf ? ` · ${esc(w.pages)} pages` : ''}</span><h3>${esc(w.title)}</h3><p>${esc(w.description)}</p></div><div class="library-actions">${safeUrl(w.file) ? `<a class="button secondary" href="${safeUrl(w.file)}" data-workspace="${esc(w.title)}">${icon('book')} ${w.pdf ? 'Read full document' : 'Open resource'}</a>` : `<a href="#projects/${encodeURIComponent(w.project)}">Related project →</a>`}${safeUrl(w.pdf) ? `<a class="pdf-link" href="${safeUrl(w.pdf)}" download>${icon('download')} PDF</a>` : ''}</div></article>`).join('') : '<p class="empty">No documents match your search.</p>';
    function renderLibrary() { return `<section class="explorer-pane">${heading('Writing & scholarship', 'Academic library', 'Read or download complete academic papers and research presentations. Technical case studies and demonstrations are in Projects.')}<div class="project-controls"><label class="sr-only" for="library-search">Search library</label><input type="search" id="library-search" placeholder="Find a paper or topic…" autocomplete="off"><div class="filters" id="library-filters" role="group" aria-label="Filter library">${['All','Academic papers','Presentations'].map(v=>`<button class="filter" type="button" data-category="${esc(v)}" aria-pressed="${v==='All'}">${esc(v)}</button>`).join('')}</div></div><div class="result-bar"><span id="library-count" role="status"></span><button id="library-clear" type="button">Clear filters</button></div><div class="project-list scroll-list" id="library-list" tabindex="0" role="region" aria-label="Library documents">${libraryItems(data.library.filter(w=>w.file))}</div></section>`; }
    function renderPersonal() { return `<section>${heading('Beyond the technical', 'Personal perspectives', data.profile.pageCopy.personalIntro)}${data.beliefs.map(b => `<article class="belief"><span class="number">${esc(b.number)}</span><div><h2>${esc(b.title)}</h2><p>${esc(b.description)}</p></div></article>`).join('')}<div class="detail-section"><h2>Interests & inspirations</h2>${tags(data.interests)}</div></section>`; }
    function renderResume() { return `<section class="resume-page"><div class="resume-header"><div><div class="eyebrow">Professional overview</div><h1>${esc(data.profile.name)}</h1><p class="muted">${esc(data.profile.headline)}</p><div class="resume-contact">${contactLinks().map(([i,t,u,label])=>`<a href="${safeUrl(u)}" ${/^https?:/i.test(u)?'target="_blank" rel="noopener noreferrer"':''}>${esc(label)}</a>`).join('')}</div></div><div class="project-links">${data.profile.resume ? `<a class="button" href="${safeUrl(data.profile.resume)}" download>${icon('download')} Download résumé (PDF)</a>` : ''}<button type="button" class="button secondary" id="print-resume">${icon('print')} Print / save PDF</button></div></div><div class="resume-section"><h2>Profile</h2><p>${esc(data.profile.intro)}</p></div><div class="resume-section"><h2>Education</h2>${data.education.map(e => `<p style="margin:9px 0"><strong>${esc(e.title)}</strong>: ${esc(e.subtitle)}<br>${esc(e.period)}</p>`).join('')}</div><div class="resume-section"><h2>Certifications & honors</h2><ul>${data.achievements.map(a => `<li>${esc(a.title)}: ${esc(a.subtitle)}</li>`).join('')}</ul></div><div class="resume-section"><h2>Selected technical work</h2>${data.projects.filter(p => p.featured).map(p => `<p style="margin:9px 0"><strong>${esc(p.title)}</strong><br>${esc(p.summary)}</p>`).join('')}</div><div class="resume-section"><h2>Professional experience</h2>${(data.experience || []).map(e => `<p><strong>${esc(e.title)}</strong>: ${esc(e.subtitle)}<br>${esc(e.period)}<br>${esc(e.description)}</p>`).join('')}</div><div class="resume-section"><h2>Skills</h2>${data.skillsTraining ? `<p>${esc(data.skillsTraining)}</p>` : ''}${data.skills.map(g => `<p style="margin:8px 0"><strong>${esc(g.title)}:</strong> ${g.items.map(s => esc(s[0])).join(', ')}</p>`).join('')}</div>${!data.profile.resume ? '<div class="notice">This page is a professional overview of my education and work.</div>' : ''}</section>`; }
    function contactLinks() { const p=data.profile; return [['mail','Email',p.email ? `mailto:${p.email}` : '',p.email],['code','GitHub',p.github,p.github ? p.github.replace(/^https?:\/\/(?:www\.)?/i,'').replace(/\/$/,'') : ''],['user','LinkedIn',p.linkedin,p.linkedin ? p.linkedin.replace(/^https?:\/\/(?:www\.)?/i,'').replace(/\/$/,'') : '']].filter(([, ,u])=>safeUrl(u)); }
    function renderContact() { return `<section>${heading('Get in touch', 'Contact', data.profile.pageCopy.contactIntro)}<div class="contact-grid">${contactLinks().map(([i,t,u,label])=>`<div class="contact-row">${icon(i)}<strong>${t}</strong><span>${link(label,u,i)}${t==='Email' ? '<button class="button secondary copy-contact" type="button" data-copy="email">Copy email</button>' : ''}</span></div>`).join('')}</div></section>`; }
    const renderers = { home: renderHome, about: renderAbout, education: renderEducation, research: renderResearch, projects: renderProjects, achievements: renderAchievements, skills: renderSkills, library: renderLibrary, personal: renderPersonal, resume: renderResume, contact: renderContact };
    let returnSection = 'projects';
    let route = 'home', history = ['home'], historyIndex = 0, restoringHistory = false;
    const content = $('#window-content');
    function readRoute() { let raw = location.hash.slice(1) || 'home'; try {
        raw = decodeURIComponent(raw);
    }
    catch { } if(raw==='research'||raw==='projects?category=research'){explorerState.projects.category='Data & Research';return 'projects';} const [section, id] = raw.split('/'); if (section === 'projects' && id && data.projects.some(p => p.id === id))
        return `projects/${id}`; return sections.some(s => s.id === section) ? section : 'home'; }
    function restore() { $('#main-window').classList.remove('minimized'); $('#restore-window').hidden = true; }
    function render() { route = readRoute(); const [section, id] = route.split('/'); const info = sectionFor(section); const p = id ? data.projects.find(p => p.id === id) : null; const title = p ? p.title : info.title; $('#window-title').textContent = title; $('#task-title').textContent = title; $('#window-icon').innerHTML = icon(p ? p.icon : info.icon); document.title = `${title} · Ethan Garaizar`; $('#breadcrumbs').innerHTML = route === 'home' ? '<span>Portfolio</span><span aria-hidden="true">›</span><span>Welcome</span>' : `<a href="#home">Portfolio</a><span aria-hidden="true">›</span>${p ? `<a href="#${returnSection}">${returnSection==='research'?'Data & Research':'Projects'}</a><span aria-hidden="true">›</span>` : ''}<span>${esc(title)}</span>`; content.innerHTML = p ? renderProject(p) : renderers[section](); content.classList.toggle("has-inner-scroll", !!content.querySelector(".explorer-pane")); content.scrollTop = 0; $('#status-text').textContent = p ? 'Project record' : section === 'projects' ? `${data.projects.length} project entries` : `${info.title} · Portfolio`; $$('.desktop-link').forEach(a => a.dataset.section === section ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $('#back').disabled = historyIndex === 0; $('#forward').disabled = historyIndex === history.length - 1; restore(); if (section === 'projects' && !id)
        wireExplorer('projects'); if(section==='library') wireExplorer('library'); if(section==='research') content.querySelector('.scroll-list').scrollTop=explorerState.research.top; $('#print-resume')?.addEventListener('click', () => window.print()); }
    function navigate() { const next = readRoute(); const list=content.querySelector('.scroll-list'); if(explorerState[route] && list) explorerState[route].top=list.scrollTop; if(next.startsWith('projects/')) returnSection=route==='research'?'research':route==='projects'?'projects':returnSection; if (!restoringHistory && next !== history[historyIndex]) {
        history = history.slice(0, historyIndex + 1);
        history.push(next);
        historyIndex = history.length - 1;
    } restoringHistory = false; render(); closeStart(); if (matchMedia('(max-width:760px)').matches || document.body.classList.contains('classic')) {
        $('#main-content').scrollIntoView({ block: 'start', behavior: 'instant' });
    } content.focus({ preventScroll: true }); }
    function goHistory(delta) { const index = historyIndex + delta; if (index < 0 || index >= history.length)
        return; historyIndex = index; restoringHistory = true; location.hash = history[index]; }
    function wireExplorer(kind) {
        const prefix=kind==='projects'?'project':'library', state=explorerState[kind];
        const search=$(`#${prefix}-search`), list=$(`#${prefix}-list`), filters=$$(`#${prefix}-filters .filter`);
        const all=kind==='projects'?data.projects:data.library.filter(w=>w.file);
        search.value=state.query;
        const update=(reset=true)=>{
            state.query=search.value;
            const items=all.filter(p=>(state.category==='All'||(kind==='projects'?p.category:libraryKind(p))===state.category)&&matches(state.query,kind==='projects'?[p.title,p.summary,p.category,...p.technologies].join(' '):[p.title,p.type,p.description,p.author].join(' ')));
            list.innerHTML=kind==='projects'?projectList(items):libraryItems(items);
            if(kind==='projects'){list.classList.toggle('gallery-layout',state.view==='gallery');$$('[data-view]',content).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===state.view)));}
            filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===state.category)));
            const count=`${items.length} of ${all.length} ${kind==='projects'?'projects':'resources'}`;
            $(`#${prefix}-count`).textContent=count; $('#status-text').textContent=count;
            $(`#${prefix}-clear`).hidden=state.category==='All'&&!state.query;
            list.scrollTop=reset?0:state.top;
        };
        if(kind==='projects') $$('[data-view]',content).forEach(b=>b.addEventListener('click',()=>{state.view=b.dataset.view;update()})); search.addEventListener('input',()=>update()); filters.forEach(b=>b.addEventListener('click',()=>{state.category=b.dataset.category;update()}));
        $(`#${prefix}-clear`).addEventListener('click',()=>{state.category='All';search.value='';update();search.focus()}); update(false);
    }
    const navHtml = s => `<a class="desktop-link" data-section="${s.id}" href="#${s.id}"><span class="desktop-symbol">${icon(s.icon)}</span><span>${esc(s.title)}</span></a>`;
    // Primary desktop shortcuts; the remaining sections are in Explore and Classic view.
    const primary = ['home', 'about', 'projects', 'library', 'education', 'skills', 'personal'];
    const nav = () => { $('#desktop-nav').innerHTML = document.body.classList.contains('classic') ? [['Profile',['home','about','education','achievements','skills']],['Portfolio',['projects','library']],['Connect',['personal','resume','contact']]].map(([label,ids])=>`<div class="nav-group">${label}</div>${ids.map(id=>navHtml(sectionFor(id))).join('')}`).join('') : primary.map(sectionFor).map(navHtml).join(''); $$('.desktop-link').forEach(a => { if (a.dataset.section === route.split('/')[0])
        a.setAttribute('aria-current', 'page'); }); };
    $('#start-nav').innerHTML = sections.map(s => `<a href="#${s.id}">${icon(s.icon)}${esc(s.title)}</a>`).join('');
    $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
    const start = $('#start-menu');
    function closeStart() { start.hidden = true; $('#start-toggle').setAttribute('aria-expanded', 'false'); }
    $('#start-toggle').addEventListener('click', () => { start.hidden = !start.hidden; $('#start-toggle').setAttribute('aria-expanded', String(!start.hidden)); if (!start.hidden)
        $('#start-nav a')?.focus(); });
    document.addEventListener('click', e => { if (!start.hidden && !start.contains(e.target) && !$('#start-toggle').contains(e.target))
        closeStart(); if (e.target.closest('#start-menu a'))
        closeStart(); if (e.target.closest('a[href^="#"]')?.getAttribute('href') === `#${route}`)
        restore(); });
    $('#back').addEventListener('click', () => goHistory(-1));
    $('#forward').addEventListener('click', () => goHistory(1));
    function minimize() { if (document.body.classList.contains('classic'))
        return; $('#main-window').classList.add('minimized'); $('#restore-window').hidden = false; $('#restore-window').focus(); }
    $('#minimize').addEventListener('click', minimize);
    $('#restore-window').addEventListener('click', restore);
    $('#task-window').addEventListener('click', () => $('#main-window').classList.contains('minimized') ? restore() : minimize());
    $('#close-window').addEventListener('click', () => { if (route === 'home')
        minimize();
    else
        location.hash = 'home'; });
    $('#maximize').addEventListener('click', () => { const max = $('.workspace').classList.toggle('maximized'); $('#maximize').textContent = max ? '❐' : '□'; $('#maximize').setAttribute('aria-label', max ? 'Restore window size' : 'Maximize window'); $('#maximize').title = max ? 'Restore window size' : 'Maximize window'; });
    const defaults = { palette: 'Royal', theme: 'light', glass: 65, wallpaper: 'landscape', motion: false, classic: true, layoutVersion: 2 };
    const palettes = { Royal: '70,87,145', Sapphire: '43,102,164', Aurora: '41,112,115', Platinum: '111,128,151', Obsidian: '39,48,71', Amethyst: '114,74,145' };
    let prefs = { ...defaults };
    try {
        const old = JSON.parse(localStorage.getItem('eg-portfolio-preferences') || '{}');
        if (old && typeof old === 'object')
            prefs = { ...defaults, ...old, classic: old.layoutVersion === 2 && typeof old.classic === 'boolean' ? old.classic : true, layoutVersion: 2 };
    }
    catch { }
    function save() { try {
        localStorage.setItem('eg-portfolio-preferences', JSON.stringify(prefs));
    }
    catch { } }
    function applySettings() { if (!palettes[prefs.palette])
        prefs.palette = 'Royal'; if (!['light', 'dark'].includes(prefs.theme))
        prefs.theme = 'light'; if (!['landscape', 'aurora', 'plain'].includes(prefs.wallpaper))
        prefs.wallpaper = 'landscape'; prefs.glass = Math.max(30, Math.min(95, Number(prefs.glass) || 65)); document.documentElement.style.setProperty('--glass-rgb', palettes[prefs.palette]); document.documentElement.style.setProperty('--glass-alpha', prefs.glass / 100); document.body.dataset.theme = prefs.theme; document.body.dataset.wallpaper = prefs.wallpaper; document.body.classList.toggle('reduce-motion', !!prefs.motion); document.body.classList.toggle('classic', !!prefs.classic); $('#view-label').textContent = prefs.classic ? 'Fun mode: Aero' : 'Back to classic'; $('#view-toggle').setAttribute('aria-label', prefs.classic ? 'Try the optional nostalgic Aero desktop' : 'Switch to classic website'); $('#view-toggle').setAttribute('title', prefs.classic ? 'Try the optional nostalgic Aero desktop' : 'Return to classic website'); $$('[data-layout]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === (prefs.classic ? 'classic' : 'desktop')))); $('#glass-range').value = prefs.glass; $('#glass-value').textContent = `${prefs.glass}%`; $('#motion-toggle').checked = !!prefs.motion; $$('[data-palette]').forEach(b => { const active = b.dataset.palette === prefs.palette; b.setAttribute('aria-pressed', String(active)); b.textContent = active ? '✓' : ''; }); $$('[data-theme]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === prefs.theme))); $$('[data-wallpaper]').filter(b => b.tagName === 'BUTTON').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.wallpaper === prefs.wallpaper))); nav(); restore(); save(); }
    $('#swatches').innerHTML = Object.entries(palettes).map(([n, c]) => `<button type="button" class="swatch" data-palette="${n}" style="background:linear-gradient(#ffffff55,transparent),rgb(${c})" aria-label="${n}" title="${n}"></button>`).join('');
    $$('[data-palette]').forEach(b => b.addEventListener('click', () => { prefs.palette = b.dataset.palette; applySettings(); }));
    $$('#theme-options button').forEach(b => b.addEventListener('click', () => { prefs.theme = b.dataset.theme; applySettings(); }));
    $$('#wallpaper-options button').forEach(b => b.addEventListener('click', () => { prefs.wallpaper = b.dataset.wallpaper; applySettings(); }));
    $('#glass-range').addEventListener('input', e => { prefs.glass = Number(e.target.value); applySettings(); });
    $('#motion-toggle').addEventListener('change', e => { prefs.motion = e.target.checked; applySettings(); });
    $('#reset-settings').addEventListener('click', () => { prefs = { ...defaults }; applySettings(); });
    function setLayout(classic) { prefs.classic = classic; applySettings(); closeStart(); window.scrollTo(0,0); }
    $('#view-toggle').addEventListener('click', () => setLayout(!prefs.classic));
    $$('[data-layout]').forEach(b => b.addEventListener('click', () => setLayout(b.dataset.layout === 'classic')));
    function openSettings() { closeStart(); $('#settings-dialog').showModal(); }
    $('#settings-toggle').addEventListener('click', openSettings);
    $('#classic-settings-toggle').addEventListener('click', openSettings);

    $$('[data-close-dialog]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
    $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            d.close();
    } }));
    const searchEntries = [...sections.map(s => ({ title: s.title, subtitle: 'Portfolio section', text: s.title, icon: s.icon, url: `#${s.id}` })), ...data.projects.map(p => ({ title: p.title, subtitle: p.category, text: [p.title, p.summary, p.description, ...p.technologies].join(' '), icon: p.icon, url: projectLink(p) })), ...data.skills.flatMap(g => g.items.map(([n, d]) => ({ title: n, subtitle: g.title, text: `${n} ${d}`, icon: g.icon, url: '#skills' }))), ...data.library.filter(w=>w.file).map(w => ({ title: w.title, subtitle: w.type, text: `${w.title} ${w.description}`, icon: 'book', url: '#library' })), ...data.beliefs.map(b=>({title:b.title,subtitle:'Personal perspective',text:b.title+' '+b.description,icon:'personal',url:'#personal'})), ...data.profile.aboutSections.map(a=>({title:a.title,subtitle:'About me',text:a.title+' '+a.text,icon:a.icon,url:'#about'}))];
    function updateSearch() { const q = $('#site-search').value.trim().toLowerCase(); const matches = q ? searchEntries.filter(s => q.split(/\s+/).every(word => s.text.toLowerCase().includes(word))).slice(0, 20) : searchEntries.slice(0, 11); $('#search-results').innerHTML = matches.length ? matches.map(s => `<a class="search-result" href="${s.url}">${icon(s.icon)}<span><strong>${esc(s.title)}</strong><small>${esc(s.subtitle)}</small></span></a>`).join('') : '<p class="empty">No matching entries.</p>'; }
    function openSearch() { $('#search-dialog').showModal(); $('#site-search').value = ''; updateSearch(); $('#site-search').focus(); }
    $('#search-toggle').addEventListener('click', openSearch);
    $('#site-search').addEventListener('input', updateSearch);
    $('#search-results').addEventListener('click', e => { if (e.target.closest('a'))
        $('#search-dialog').close(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && $('dialog[open]')) { e.preventDefault(); $('dialog[open]').close(); return; } if (e.key === 'Escape' && !start.hidden) {
        closeStart();
        $('#start-toggle').focus();
    } if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable && !$('dialog[open]')) {
        e.preventDefault();
        openSearch();
    } });
    function tick() { const d = new Date(); $('#clock').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); $('#date-day').textContent = d.getDate(); $('#date-month').textContent = d.toLocaleDateString([], { weekday: 'short' }) + '\n' + d.toLocaleDateString([], { month: 'long' }); }
    tick();
    setInterval(tick, 15000);
    history = [readRoute()];
    applySettings();
    render();
    window.addEventListener('hashchange', navigate);
    // Open local project examples and full readings without losing archive navigation.
    document.addEventListener('click', e => {
        const a = e.target.closest('[data-case-jump]');
        if (!a) return;
        e.preventDefault();
        const target = document.getElementById(a.dataset.caseJump);
        if (target) { target.setAttribute('tabindex','-1'); target.focus({preventScroll:true}); target.scrollIntoView({block:'nearest'}); }
    });
    // Preserve the current route when using the keyboard skip link.
    $('.skip-link').addEventListener('click', e => { e.preventDefault(); $('#main-content').focus(); $('#main-content').scrollIntoView({block:'start'}); });
    let statusTimer;
    function announce(message) { const el=$('#action-status'); el.textContent=message; clearTimeout(statusTimer); statusTimer=setTimeout(()=>{el.textContent='';},4500); }
    async function copyValue(value) {
        try { if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(value);return true;} } catch {}
        const t=document.createElement('textarea');t.value=value;t.setAttribute('readonly','');t.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(t);const focused=document.activeElement;t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();focused?.focus();return ok;
    }
    document.addEventListener('click', async e => { const b=e.target.closest('[data-copy]'); if(!b)return; if(b.dataset.copy==='project' && location.protocol==='file:'){announce('Open the hosted portfolio to copy a public project link.');return;} const value=b.dataset.copy==='email'?data.profile.email:location.href;const ok=await copyValue(value);announce(ok?(b.dataset.copy==='email'?'Email address copied.':'Project link copied.'):'Could not copy automatically. Use the visible email address or browser address bar.'); });
    const demoDialog = $('#workspace-dialog');
    const demoFrame = $('#workspace-frame');
    const expand=$('#workspace-expand');
    function setExpanded(value){demoDialog.classList.toggle('expanded-viewer',value);expand.setAttribute('aria-pressed',String(value));expand.textContent=value?'Restore':'Expand';expand.title=value?'Restore viewer size':'Expand viewer';}
    expand.addEventListener('click',()=>setExpanded(!demoDialog.classList.contains('expanded-viewer')));
    function openWorkspace(url, title) {
        $('#workspace-title').textContent = title || 'Project material';
        $('#workspace-external').href = url;
        $('#workspace-loading').hidden=false; demoFrame.src = url;
        if (!demoDialog.open) {setExpanded(false);demoDialog.showModal();} $('#workspace-close').focus();
    }
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hasAttribute('download')) return;
        const url = a.getAttribute('href');
        if (!url || !/^(?:projects\/|assets\/documents\/(?:grc|research)\/)[^?#]+\.html(?:[?#].*)?$/.test(url)) return;
        if (!a.closest('#window-content')) return;
        e.preventDefault(); openWorkspace(url, a.dataset.workspace || a.textContent.trim());
    });
    demoFrame.addEventListener('load',()=>{$('#workspace-loading').hidden=true});
    $('#workspace-close').addEventListener('click', () => demoDialog.close());
    demoDialog.addEventListener('close', () => { demoFrame.src = 'about:blank'; setExpanded(false); });
})();
