(() => {
  'use strict';
  const p = window.PROFILE;
  const pages = ['index', 'about', 'publications', 'research', 'teaching', 'cv', 'research-methods', 'courses', 'contact'];
  const leaf = location.pathname.split('/').pop().replace('.html', '') || 'index';
  const page = pages.includes(leaf) ? leaf : 'index';
  const home = page === 'index' || page === 'about';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Chinese is always first. Missing translations are omitted rather than invented.
  const bi = (en, zh, cls = '') => `<span class="bi ${cls}">${zh ? `<span class="zh" lang="zh-CN">${esc(zh)}</span>` : ''}${en ? `<span class="en" lang="en">${esc(en)}</span>` : ''}</span>`;
  const nameGlyph = () => `<span class="name-glyphs" role="img" aria-label="程程"><img src="assets/cheng-reference-glyph-deep-blue.png" alt=""><img src="assets/cheng-reference-glyph-deep-blue.png" alt=""></span>`;
  const field = (obj, key, cls = '') => obj===p&&key==='name'&&obj.nameZh==='程程' ? `<span class="bi ${cls}"><span class="zh" lang="zh-CN">${nameGlyph()}</span><span class="en" lang="en">${esc(obj.name)}</span></span>` : bi(obj[key], obj[key+'Zh'], cls);
  const safeUrl = value => /^(https?:\/\/|mailto:)/i.test(value) || (/^(?!\/|.*:|.*\\)[\w./% -]+$/.test(value) && !value.split('/').includes('..')) ? value : '';
  const link = (value, en, zh = '', cls = '') => safeUrl(value) ? `<a class="${cls}" href="${esc(safeUrl(value))}"${/^https?:/i.test(value) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${bi(en,zh)}</a>` : '';
  const nav = [['index','About Me','关于我'],['research','Research','研究'],['publications','Publications','论文'],['teaching','Teaching','教学'],['cv','Curriculum Vitae','简历'],['courses','Course Design','课程设计'],['contact','Contact','联系']];
  const notice = (en,zh) => `<div class="notice">${bi(en,zh,'body-pair')}</div>`;
  const independentResearch = () => `<section id="independent-research" class="notice research-independence" aria-label="独立研究 / Independent research"><strong>${bi('Independent Research Without Bursary Funding','无 bursary 资助的独立研究')}</strong><p>${field(p,'independentResearch','body-pair')}</p></section>`;
  const heading = (level,en,zh,id='',cls='') => `<h${level}${id?` id="${id}"`:''} class="${cls}">${bi(en,zh)}</h${level}>`;
  const authorNames = names => p.name ? esc(names).split(esc(p.name)).join(`<strong>${esc(p.name)}</strong>`) : esc(names);
  // Number accepted/published first-author work consistently across both views.
  const publicationNumbers=new Map(
    [...p.publications].filter(item=>item.authorRole==='first'&&!item.placeholder).sort((a,b)=>b.year-a.year)
      .map((item,index)=>[item.id,index+1])
  );
  function paperCard(item) {
    const labels={Paper:'论文',Code:'代码',Data:'数据',Project:'项目',PDF:'全文',Slides:'幻灯片','First submission (arXiv)':'初稿（arXiv）'};
    const resources=Object.entries(item.links||{}).map(([label,href])=>link(href,label,labels[label]||'')).join('');
    const soleAuthor=item.authors.trim().replace(/\.$/,'')===p.name;
    const metadata=(soleAuthor?bi('Sole author','独立作者'):'')+(item.placeholder?'<span class="placeholder">'+bi('Placeholder','待替换示例')+'</span>':'');
    return `<article class="paper" id="${esc(item.id)}">${metadata?`<div class="paper-meta">${metadata}</div>`:''}<h3${publicationNumbers.has(item.id)?' style="display:flex;align-items:baseline;gap:.4em"':''}>${publicationNumbers.has(item.id)?`<span class="publication-number" style="flex:none;font-size:.72em">[${publicationNumbers.get(item.id)}]</span>`:''}${field(item,'title')}</h3><div class="authors">${authorNames(item.authors)}</div><div class="venue">${field(item,'venue')}</div>${item.summary?`<p class="summary">${field(item,'summary','body-pair')}</p>`:''}${resources?`<div class="resources">${resources}</div>`:''}</article>`;
  }
  const papers = [...p.publications, ...p.manuscripts];
  function years(role){return [...new Set(papers.filter(x=>x.authorRole===role&&Number.isInteger(x.year)).map(x=>x.year))].sort((a,b)=>b-a);}
  function groups(role,query=''){
    const list=papers.filter(x=>x.authorRole===role&&[x.title,x.titleZh,x.authors,x.venue,x.venueZh,x.year].join(' ').toLowerCase().includes(query.toLowerCase()));
    const dated=years(role).filter(y=>list.some(x=>x.year===y)).map(y=>`<section id="${role}-${y}">${heading(3,String(y),`${y} 年`,'','year-heading')}${list.filter(x=>x.year===y).map(paperCard).join('')}</section>`).join('');
    const undated=list.filter(x=>!Number.isInteger(x.year));
    return dated+(undated.length?`<section id="${role}-undated">${heading(3,'Undated manuscripts','未注明年份的稿件','','year-heading')}${undated.map(paperCard).join('')}</section>`:'')||`<p class="empty">${bi('No publications to display.','暂无符合条件的论文。')}</p>`;
  }
  function toc(){
    if(page==='research-methods') return `<aside class="toc" aria-label="学术入门目录 / Academic foundations contents"><p class="toc-label">${bi('Research workflow','研究流程')}</p>${(window.RESEARCH_METHODS||[]).map(item=>`<a href="#${esc(item.id)}">${bi(item.title,item.titleZh)}</a>`).join('')}<a class="toc-main" href="#external-resources">${bi('External learning resources','外部学习资源')}</a></aside>`;
    if(page==='courses') return `<aside class="toc" aria-label="课程目录 / Course contents"><p class="toc-label">${bi('Course categories','课程分类')}</p><a class="toc-main" href="research-methods.html">${bi('Academic Foundations ↗','学术入门 ↗')}</a>${[['foundations','Foundational Courses','基础课程'],['research-courses','Research Courses','科研课程'],['original-courses','Original Courses','自研课程']].map(([id,en,zh])=>`<a href="#${id}">${bi(en,zh)}</a>`).join('')}</aside>`;
    if(page==='publications') return `<aside class="toc" aria-label="目录 / Table of contents"><p class="toc-label">${bi('On this page','本页目录')}</p><a class="toc-main" href="#first-author">${bi('First-author papers','一作论文')}</a>${years('first').map(y=>`<a class="toc-year" href="#first-${y}">${y}</a>`).join('')}<a class="toc-main" href="#co-author">${bi('Co-authored papers','非一作论文')}</a>${years('other').map(y=>`<a class="toc-year" href="#other-${y}">${y}</a>`).join('')}<hr><label class="toc-label" for="paper-search">${bi('Find a paper','查找论文')}</label><div class="filter"><input id="paper-search" type="search" placeholder="标题 / Title / 作者 / Author / 年份 / Year" aria-label="搜索论文 / Search publications"></div><p class="toc-note">${bi('First and co-first authors are listed together. * denotes equal contribution.','第一作者与共同第一作者归入中栏。* 表示同等贡献。')}</p><a class="small-link" href="cv.html">${bi('View curriculum vitae ↗','查看完整简历 ↗')}</a></aside>`;
    const entries=home?[['about-me','About Me','关于我'],['interests','Research Interests','研究兴趣'],['education','Education & Experience','教育与经历'],['experience','Research Experience','研究经历']]:[];
    return `<aside class="toc" aria-label="目录 / Table of contents"><p class="toc-label">${bi(home?'On this page':'Explore',home?'本页目录':'浏览')}</p>${entries.length?entries.map(([id,en,zh])=>`<a href="#${id}">${bi(en,zh)}</a>`).join(''):nav.map(([id,en,zh])=>`<a class="${page===id?'toc-main':''}" href="${id}.html">${bi(en,zh)}</a>`).join('')}</aside>`;
  }
  function publications(){return `<div class="publication-layout">${toc()}<section class="first" id="first-author"><header class="column-head"><div>${heading(1,'First-author papers and manuscripts','一作论文与稿件')}<p>${bi('First-author work, newest first; manuscript status shown for each entry.','第一作者成果按年份从新到旧排列，稿件状态逐项标明。')}</p></div><span class="section-no">01</span></header><div id="first-results">${groups('first')}</div><p class="design-note">${bi('Publication details updated in December 2026.','论文信息更新于 2026 年 12 月。')}</p></section><section class="collab" id="co-author"><header class="column-head"><div>${heading(2,'Co-authored papers','非一作论文')}<p>${bi('Research through collaboration','以合作拓展研究边界')}</p></div><span class="section-no">02</span></header><div id="other-results">${groups('other')}</div></section></div>`;}
  function directions(){return p.interests.map((x,i)=>`<section class="direction"><span class="number">0${i+1}</span><div>${heading(3,x.en,x.zh)}<p>${bi(x.detail,x.detailZh,'body-pair')}</p></div></section>`).join('');}
  function interestList(){return `<ul class="interest-list">${p.interests.map(x=>`<li>${bi(x.en,x.zh,'body-pair')}</li>`).join('')}</ul>`;}
  function cvPublications(){
    const byYear=(a,b)=>(b.year||0)-(a.year||0);
    return `${heading(2,'Publications','论文成果','cv-publications')}${heading(3,'First-Author Papers and Manuscripts','第一作者论文与稿件')}${papers.filter(x=>x.authorRole==='first').sort(byYear).map(paperCard).join('')}${heading(3,'Co-Authored Publications','合作论文（非一作）')}${papers.filter(x=>x.authorRole==='other').sort(byYear).map(paperCard).join('')}`;
  }
  function experience(items){return items.map(e=>`<div class="direction"><span>${esc(e.period)}</span><div><h3>${field(e,'title')}</h3><p>${field(e,'institution','body-pair')}</p>${e.description?`<p>${field(e,'description','body-pair')}</p>`:''}</div></div>`).join('');}
  function education(){return p.education.length?p.education.map(e=>`<div class="direction"><span>${esc(e.period)}</span><div><h3>${field(e,'title')}</h3><p>${field(e,'institution','body-pair')}</p></div></div>`).join(''):notice('Add your degrees, institutions and academic appointments in profile.js.','在 profile.js 中补充学位、院校与学术任职经历。');}
  function researchResources(){
    return `${heading(2,'External Learning Resources','外部学习资源','external-resources')}<p class="lead">${bi('A selection of university guides, original-author talks, and research tools for learning to read, study, and write papers.','精选高校指南、原作者讲座与科研工具，帮助学习论文阅读、研究方法和学术写作。','body-pair')}</p><p class="resource-note">${bi('Links open in a new tab. Access requirements are set by each website.','链接将在新标签页打开，访问要求以各网站说明为准。','body-pair')}</p>${(window.RESEARCH_RESOURCES||[]).map(group=>`<section class="resource-group">${heading(3,group.title,group.titleZh)}<div class="resource-grid">${group.items.map(item=>`<article class="resource-card"><p class="resource-provider">${esc(item.provider)}</p><h4>${safeUrl(item.url)?`<a href="${esc(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">${esc(item.name)} <span aria-hidden="true">↗</span></a>`:esc(item.name)}</h4><p class="resource-description">${bi(item.description,item.descriptionZh,'body-pair')}</p></article>`).join('')}</div></section>`).join('')}`;
  }
  function content(){
    let body='';
    if(page==='research-methods'){
      const methods=window.RESEARCH_METHODS||[];
      body=`<div class="eyebrow">${bi('From questions to evidence','从问题出发，用证据回答')}</div>${heading(1,'Academic Foundations','学术入门','research-methods','page-title')}<p class="lead">${bi('A practical guide to turning an idea into a clear research question, a study design, and a traceable body of evidence. These steps can be revisited as the research develops.','这里整理从选题、文献阅读到研究设计、实验分析和论文写作的方法，帮助把想法推进为有证据支持、可检查、可复现的研究。研究过程中，可以根据新的发现反复回到前面的步骤。','body-pair')}</p><div class="methods-overview">${methods.map((item,i)=>`<a href="#${esc(item.id)}"><span class="method-number">0${i+1}</span>${bi(item.title,item.titleZh)}</a>`).join('')}</div>${methods.map((item,i)=>`${heading(2,item.title,item.titleZh,item.id)}<p class="method-stage">${bi('Step '+(i+1),'第 '+(i+1)+' 步')}</p><p class="lead">${bi(item.intro,item.introZh,'body-pair')}</p><ul class="method-steps">${item.steps.map(step=>`<li>${bi(step.en,step.zh,'body-pair')}</li>`).join('')}</ul><div class="method-output"><strong>${bi('Suggested output','建议产出')}</strong><p>${bi(item.output,item.outputZh,'body-pair')}</p></div>`).join('')}`;
    }
    if(page==='courses') body=`<div class="eyebrow">${bi('From foundations to research and practice','从基础理解，到科研探索，再到实践创新')}</div>${heading(1,'Courses I Design','我设计的课程','courses','page-title')}<p class="lead">${bi('I design courses in three categories: foundational courses, research courses, and original courses that connect industry practice with research. Together, they support systematic learning, an understanding of research directions, and the application of knowledge to real problems.','我设计的课程分为基础课程、科研课程和自研课程三类，希望帮助学习者建立系统的知识框架，理解科研方向的发展，并将所学应用于真实问题。','body-pair')}</p><div class="course-overview">${[['foundations','01','Foundations','基础课程'],['research-courses','02','Research','科研课程'],['original-courses','03','Original','自研课程']].map(([id,no,en,zh])=>`<a href="#${id}"><span class="course-number">${no}</span>${bi(en,zh)}</a>`).join('')}</div>${heading(2,'Foundational Courses','基础课程','foundations')}<p class="lead">${bi('Build a solid foundation in computer science and research.','建立计算机科学与科研的基础知识体系。','body-pair')}</p><p>${bi('These courses introduce core computer science concepts alongside the fundamentals of research. They connect an understanding of principles with problem solving, and introduce skills such as reading literature, formulating questions, designing experiments, and communicating results. The aim is to prepare learners for more advanced study and research.','基础课程介绍计算机科学的核心概念与科研入门知识，将原理理解与问题求解相结合，并涵盖文献阅读、问题提出、实验设计和学术表达等基础能力，为后续的专业学习与科研探索打下基础。','body-pair')}</p><p class="course-keywords">${bi('Computer science fundamentals · Research literacy · Learning methods','计算机科学基础 · 科研基础 · 学习方法')}</p>${heading(2,'Research Courses','科研课程','research-courses')}<p class="lead">${bi('Understand a research direction, from its foundations to its evolution.','围绕具体科研方向，理解基础知识与发展脉络。','body-pair')}</p><p>${bi('Each research course focuses on a particular direction, introducing its essential concepts, key questions, and development over time. Foundational knowledge is connected with representative methods and research literature, helping learners understand how ideas evolved, why approaches changed, and which questions remain open.','科研课程围绕各个科研方向展开，系统梳理基础概念、核心问题与发展历程。课程将基础知识、代表性方法和相关文献联系起来，帮助学习者理解研究思路如何演进、方法为何变化，以及还有哪些值得探索的问题。','body-pair')}</p><p class="course-keywords">${bi('Essential concepts · Development of ideas · Methods and literature','基础概念 · 发展脉络 · 方法与文献')}</p>${heading(2,'Original Courses','自研课程','original-courses')}<p class="lead">${bi('Connect industry practice with research, and keep learning materials current.','融合工业实践与科研，持续迭代课程内容。','body-pair')}</p><p>${bi('These original courses bring real problems from industry into conversation with research methods and findings. Principles, cases, and practical work are combined to connect understanding with implementation and evaluation. Course content is updated as technologies, research findings, and practical needs evolve.','自研课程将工业界的真实问题与科研方法、研究成果相结合，通过原理讲解、案例分析与实践任务，打通理解、实现和评估的过程。课程随技术发展、科研进展和实际需求及时更新，使学习内容与实践保持联系。','body-pair')}</p><p class="course-keywords">${bi('Industry problems · Research into practice · Continuous updates','工业问题 · 科研与实践融合 · 持续更新')}</p>`;
    if(home) body=`<div class="eyebrow">${bi('Welcome to my academic profile','欢迎来到我的学术主页')}</div>${heading(1,'About Me','关于我','about-me','page-title')}<p class="lead">${field(p,'bio','body-pair')}</p>${independentResearch()}<div class="home-actions"><a class="button" href="publications.html">${bi('Explore publications ↗','查看论文成果 ↗')}</a><a class="secondary-button" href="cv.html">${bi('View curriculum vitae ↗','查看学术简历 ↗')}</a></div>${heading(2,'Research Interests','研究兴趣','interests')}${interestList()}${heading(2,'Education & Experience','教育与学术经历','education')}${education()}${heading(2,'Research Experience','研究经历','experience')}${experience(p.experience)}`;
    if(page==='research') body=`<div class="eyebrow">${bi('Research agenda','研究主线')}</div>${heading(1,'Research','研究','research','page-title')}<p class="lead">${field(p,'researchIntro','body-pair')}</p>${independentResearch()}${directions()}<a class="button" href="publications.html">${bi('Explore publications ↗','查看论文成果 ↗')}</a>`;
    if(page==='teaching') body=`<div class="eyebrow">${bi('Teaching & mentoring','教学与指导')}</div>${heading(1,'Teaching','教学','teaching','page-title')}<p class="lead">${field(p,'teachingIntro','body-pair')}</p>${heading(2,'Teaching Experience','授课与助教经历')}${p.teaching.length?p.teaching.map(x=>`<section class="direction"><span>${esc(x.period)}</span><div><h3>${field(x,'title')}</h3><p>${field(x,'role','body-pair')}</p>${x.description?`<p>${field(x,'description','body-pair')}</p>`:''}${x.duties?`<ul class="teaching-duties">${x.duties.map(d=>`<li>${bi(d.en,d.zh,'body-pair')}</li>`).join('')}</ul>`:''}</div></section>`).join(''):notice('Add courses, roles, dates and descriptions in profile.js.','在 profile.js 中添加课程名称、角色、时间与简短介绍。')}`;
    if(page==='cv') body=`<div class="eyebrow">${bi('Curriculum vitae','学术简历')}</div>${heading(1,'Curriculum Vitae','简历','cv','page-title')}<p class="lead">${bi('Education, research, publications, teaching and academic service.','教育背景、研究经历、论文成果、教学与学术服务。','body-pair')}</p><p class="design-note">${bi('Web CV updated in December 2026, including AAAI 2027 acceptance, sole authorship, and teaching courses and responsibilities.','网页简历更新于 2026 年 12 月，包含 AAAI 2027 接收情况、独立作者标记，以及助教课程和职责。')}</p>${p.cv&&safeUrl(p.cv)?link(p.cv,'Download CV · PDF','下载简历 · PDF','button'):notice('Put cv.pdf in assets/ and set cv to "assets/cv.pdf" in profile.js.','将 cv.pdf 放入 assets 文件夹，并在 profile.js 中将 cv 设为 "assets/cv.pdf"。')}${p.homepage?`<p class="cv-homepage">${link(p.homepage,'Academic homepage ↗','个人学术主页 ↗')}</p>`:''}<h2>${field(p,'name')}</h2><p>${field(p,'role','body-pair')}</p>${independentResearch()}${heading(2,'Education & Experience','教育与学术经历')}${education()}${heading(2,'Research Interests','研究兴趣','cv-interests')}${interestList()}${cvPublications()}${heading(2,'Research Experience','研究经历')}${experience(p.experience)}${heading(2,'Teaching Assistant Experience','助教经历','cv-teaching')}${p.teaching.map(x=>`<section class="direction"><span>${esc(x.period)}</span><div><h3>${field(x,'title')}</h3><p>${field(x,'role','body-pair')}</p><ul class="teaching-duties">${(x.duties||[]).map(d=>`<li>${bi(d.en,d.zh,'body-pair')}</li>`).join('')}</ul></div></section>`).join('')}${heading(2,'Industry Experience','行业经历')}${experience(p.industry)}${heading(2,'Technical Skills','技术技能')}${p.skills.map(x=>`<section class="direction"><span></span><div>${heading(3,x.en,x.zh)}<p>${bi(x.detail,x.detailZh,'body-pair')}</p></div></section>`).join('')}${heading(2,'Languages','语言') }<p>${bi(p.languages.en,p.languages.zh,'body-pair')}</p><a href="publications.html">${bi('Browse publications ↗','浏览论文成果 ↗')}</a>`;
    if(page==='contact') body=`<div class="eyebrow">${bi('Get in touch','欢迎联系')}</div>${heading(1,'Contact','联系','contact','page-title')}<p class="lead">${bi('Have a question or an idea for collaboration? Leave me a message.','如果你有问题或合作想法，欢迎给我留言。','body-pair')}</p><form class="contact-form" id="contact-form"><div class="contact-form-grid"><label for="contact-name">${bi('Name','姓名')}<input id="contact-name" name="name" autocomplete="name" maxlength="120" required></label><label for="contact-email">${bi('Email','邮箱')}<input id="contact-email" name="email" type="email" autocomplete="email" maxlength="254" required></label></div><label for="contact-subject">${bi('Subject','主题')}<input id="contact-subject" name="subject" maxlength="180" required></label><label for="contact-message">${bi('Message','留言')}<textarea id="contact-message" name="message" rows="7" maxlength="10000" required></textarea></label><p class="contact-form-note" id="contact-help">${bi('This form opens your email app with a draft. Review it and send it there. If no email app opens, email me directly using the address below.','提交后会打开你的邮件应用并生成草稿，请在邮件应用中确认发送。如未打开，请使用下方邮箱直接联系。','body-pair')}</p><button class="button" type="submit" aria-describedby="contact-help">${bi('Send via email app ↗','用邮件应用发送 ↗')}</button><p class="contact-form-status" id="contact-status" role="status" aria-live="polite"></p></form>${heading(2,'Find me online','其他联系方式')}${[['Email','电子邮箱',p.email?'mailto:'+p.email:'',p.email],['Google Scholar','谷歌学术',p.scholar,'Google Scholar ↗'],['University email','学校邮箱','mailto:'+p.universityEmail,p.universityEmail],['ORCID','学者标识',p.orcid,'0000-0001-6962-6923'],['GitHub','GitHub 个人主页',p.github,'Hahappyppy2024 ↗'],['Location','所在地','',p.location]].filter(([en,,href])=>en!=='GitHub'||href).map(([en,zh,href,display])=>`<div class="contact-row"><span>${bi(en,zh)}</span>${href&&safeUrl(href)?link(href,display):`<span>${bi(display,p.locationZh)}</span>`}</div>`).join('')}`;
    if(page==='research-methods') body+=researchResources();
    if(page==='courses') body=body.replace('<div class="course-overview">',`<a class="academic-entry" href="research-methods.html"><span class="academic-entry-title">${bi('Academic Foundations ↗','学术入门 ↗')}</span><span class="academic-entry-description">${bi('Research questions, reading, study design, academic writing, and external learning resources.','从选题与文献阅读到研究设计、论文写作，并附外部学习资源。','body-pair')}</span></a><div class="course-overview">`);
    return `<div class="content-layout">${toc()}<article class="prose">${body}</article></div>`;
  }
  function render(){
    document.documentElement.lang='zh-CN';
    const activePage=home?'index':page==='research-methods'?'courses':page;
    const current=page==='research-methods'?['research-methods','Academic Foundations','学术入门']:nav.find(x=>x[0]===activePage);
    document.title=`${p.nameZh||p.name} ${p.name||''} · ${current[2]} / ${current[1]}`;
    document.getElementById('app').innerHTML=`<header class="topbar"><div class="nav-wrap"><a href="index.html" class="brand">${field(p,'name')}</a><nav id="nav" aria-label="主导航 / Main navigation">${nav.map(([id,en,zh])=>`<a href="${id}.html"${(id===activePage)?' aria-current="page"':''}>${bi(en,zh)}</a>`).join('')}</nav><button class="menu-toggle" id="menu" aria-controls="nav" aria-expanded="false">${bi('Menu','菜单')}</button></div></header><section class="header-scene"><div class="distant-dragonflies" aria-hidden="true"><span></span><span></span></div><div class="header-painting" aria-hidden="true"></div><svg class="water-filter" aria-hidden="true" focusable="false"><defs><filter id="lotus-water-flow" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".008 .06" numOctaves="1" seed="8" result="noise"><animate attributeName="baseFrequency" values=".008 .06;.012 .045;.008 .06" dur="14s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg><div class="header-water" aria-hidden="true"></div><div class="water-rings" aria-hidden="true"><i></i><i></i><i></i></div><div class="masthead"><div class="avatar">${p.portrait&&safeUrl(p.portrait)?`<img src="${esc(safeUrl(p.portrait))}" alt="${esc(p.nameZh||p.name)} / ${esc(p.name)}">`:(p.initials==='程程'?nameGlyph():esc(p.initials))}</div><div class="identity"><div class="eyebrow">${bi('Academic profile','个人学术主页')}</div><div class="identity-name">${field(p,'name')}</div><p>${field(p,'role','body-pair')}<span class="institution">${field(p,'institution','body-pair')}</span></p></div><div class="mast-note">${field(p,'tagline')}</div></div></section><main class="page ${home?'home-page':''}" id="main">${page==='publications'?publications():content()}</main><footer><div class="footer-cats"><div class="cat-portrait"><img src="assets/footer-six-cats-selected.png" alt="六只卡通猫咪，最右侧金渐层朝向猫群 / Six cartoon cats with the rightmost golden cat mirrored inward" loading="lazy" decoding="async"><div class="cat-hitareas"></div></div><span class="cat-response" role="status" aria-live="polite"></span></div><span>© ${new Date().getFullYear()} ${esc(p.nameZh||'')} · ${esc(p.name)}</span><span>${bi('Curiosity. Clarity. Sharing.','探索 · 理解 · 分享')}</span></footer>`;
    if(home){
      const note=document.createElement('span');
      note.className='personal-motto';
      note.style.cssText='display:block;margin-top:6px;font-size:10px;line-height:1.8;font-weight:400;color:inherit';
      note.textContent='爱国如严父，爱党如慈母，爱生如子女，爱岗如珍珠。——叶连平';
      document.querySelector('footer > span').append(note);
    }
    // Give each main heading and its content a distinct, navigable visual section.
    const prose=document.querySelector('.prose');
    if(prose){
      let block;
      for(const element of Array.from(prose.children)){
        if(!block||element.matches('h2')){
          block=document.createElement('section');
          block.className='content-section';
          prose.appendChild(block);
        }
        block.appendChild(element);
      }
      for(const section of prose.querySelectorAll(':scope > .content-section')){
        const title=section.querySelector('h1,h2');
        if(title){if(!title.id)title.id='section-'+Array.from(prose.children).indexOf(section);section.setAttribute('aria-labelledby',title.id);}
      }
    }
    if(page==='courses'){
      for(const [sectionId,key] of [['foundations','foundations'],['research-courses','research'],['original-courses','original']]){
        const section=document.getElementById(sectionId).closest('.content-section');
        const items=window.COURSE_CATALOG?.[key]||[];
        const cards=document.createElement('div');
        cards.className='course-cards';
        cards.innerHTML=items.map(item=>`<article class="course-card" id="${esc(item.id)}">${heading(3,item.title,item.titleZh)}<p>${bi(item.summary,item.summaryZh,'body-pair')}</p><div class="course-materials">${item.pptUrl&&safeUrl(item.pptUrl)?link(item.pptUrl,'View PPT ↗','查看 PPT ↗','course-ppt-link'):`<span class="course-ppt-pending">${bi('Slides coming soon','PPT 待添加')}</span>`}</div></article>`).join('');
        section.append(cards);
      }
    }
    if(page==='contact'){
      const layout=document.querySelector('.content-layout');
      const details=prose.querySelectorAll(':scope > .content-section')[1];
      const sidebar=document.createElement('aside');
      sidebar.className='contact-details prose';
      sidebar.setAttribute('aria-labelledby',details.querySelector('h2').id);
      sidebar.append(details);
      layout.classList.add('contact-layout');
      layout.append(sidebar);
    }
    document.getElementById('contact-form')?.addEventListener('submit',event=>{
      event.preventDefault();
      const form=event.currentTarget;
      if(!form.reportValidity()) return;
      const data=new FormData(form);
      const subject=String(data.get('subject')).trim().replace(/[\r\n]+/g,' ');
      const body=`Name: ${String(data.get('name')).trim()}\nEmail: ${String(data.get('email')).trim()}\n\n${String(data.get('message')).trim()}`;
      location.href=`mailto:${p.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      document.getElementById('contact-status').textContent='请在邮件应用中完成发送。/ Please finish sending in your email app.';
    });
    document.getElementById('menu').addEventListener('click',e=>{const open=document.getElementById('nav').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',String(open));});
    document.getElementById('paper-search')?.addEventListener('input',e=>{document.getElementById('first-results').innerHTML=groups('first',e.target.value);document.getElementById('other-results').innerHTML=groups('other',e.target.value);});
  }
  render();
})();
