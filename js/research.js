/* ==========================================================================
   Research Publications — Unified Year-Grouped List, Thumbnails, Filters & Search
   ========================================================================== */

(function () {
  const PAPERS = [
    {
      year: 2026,
      thumb: 'assets/papers/bb6.webp',
      thumbAlt: 'Busy Beaver BB(6) autonomous discovery pipeline',
      title: 'At the Limits of Computability: Steps Towards Autonomous AI Discovery on the Busy Beaver Frontier',
      summary: 'A Gemini-based agentic pipeline that autonomously discovers and formally verifies Collatz-like accelerations in Lean for eleven unresolved BB(6) Turing machines.',
      authors: 'Marco Dos Santos, Vivek Veeriah, Alex Havrilla, Andrew Bolt, Goran Zuzic, Satinder Singh, Tom Zahavy',
      venue: 'arXiv preprint',
      category: 'Reasoning',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2610.22603',
      demoUrl: '/?mode=bb6',
      keywords: 'busy beaver bb6 lean formal verification cryptids',
    },
    {
      year: 2026,
      thumb: 'assets/papers/corigami.webp',
      thumbAlt: 'COrigami Golden Eagle 3D folded sculpture',
      title: 'COrigami: An AI Pipeline for Co-Designing Flat-Foldable Visually Recognisable Origami',
      summary: 'An end-to-end AI pipeline that generates flat-foldable, visually recognisable origami crease patterns and 3D sculpted forms from natural language.',
      authors: 'Tom Zahavy, Shaobo Hou, Thomas Tumiel, James Doran, Francesco Faccio, Xidong Feng, Alex Havrilla, Igor Khytryi, Chenglei Li, Lisa Schut, Vivek Veeriah, Arijan Abrashi, Michał Kosmulski, Robert J. Lang, Nick Robinson, Brandon Wong, Marcus Chiam, Gloria Fang, Satinder Singh',
      venue: 'arXiv preprint',
      category: 'Creative AI',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2606.26299',
      extraLink: { label: 'web', url: 'https://www.tomzahavy.com/origami-design/' },
      demoUrl: '/?mode=origami',
      keywords: 'origami design crease patterns flat foldable',
    },
    {
      year: 2025,
      thumb: 'assets/papers/alphaproof.webp',
      thumbAlt: 'AlphaProof IMO 2024 silver-medal score distribution',
      title: 'Olympiad-level formal mathematical reasoning with reinforcement learning',
      summary: 'Introduces AlphaProof, an AlphaZero-inspired RL prover with Test-Time RL in Lean that achieved silver-medal performance at IMO 2024.',
      authors: 'Thomas Hubert, Rishi Mehta, Laurent Sartran, Miklós Z. Horváth, Goran Žužić, Eric Wieser, Aja Huang, Julian Schrittwieser, Yannick Schroecker, Hussain Masoom, Ottavia Bertolli, Tom Zahavy, Amol Mandhane, Jessica Yung, Iuliya Beloshapka, Borja Ibarz, Vivek Veeriah, Lei Yu, Oliver Nash, Paul Lezeau, Salvatore Mercuri, Calle Sönne, Bhavik Mehta, Alex Davies, Daniel Zheng, Fabian Pedregosa, Yin Li, Ingrid von Glehn, Mark Rowland, Samuel Albanie, Ameya Velingker, Simon Schmitt, Edward Lockhart, Henryk Michalewski, Nicolas Sonnerat, Demis Hassabis, Pushmeet Kohli, David Silver',
      venue: 'Nature',
      note: 'Silver-medal standard at IMO 2024',
      category: 'Reasoning',
      selected: true,
      linkLabel: 'paper',
      url: 'https://research.google/pubs/olympiad-level-formal-mathematical-reasoning-with-reinforcement-learning/',
      extraLink: { label: 'blog', url: 'https://deepmind.google/blog/ai-solves-imo-problems-at-silver-medal-level/' },
      demoUrl: '/?mode=lean',
      keywords: 'alphaproof imo 2024 lean formal math',
    },
    {
      year: 2025,
      thumb: 'assets/papers/chess_puzzles.webp',
      thumbAlt: 'RL framework for generating creative chess puzzles',
      title: 'Generating Creative Chess Puzzles',
      summary: 'An RL framework driven by chess engine search statistics to generate unique, aesthetic, and counter-intuitive puzzles rated above book compositions.',
      authors: 'Xidong Feng, Vivek Veeriah, Marcus Chiam, Michael Dennis, Ryan Pachauri, Thomas Tumiel, Federico Barbero, Johan Obando-Ceron, Jiaxin Shi, Satinder Singh, Shaobo Hou, Nenad Tomašev, Tom Zahavy',
      venue: 'NeurIPS 2025',
      category: 'Creative AI',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2510.23881',
      demoUrl: '/?mode=chess',
      keywords: 'chess puzzles creative reinforcement learning',
    },
    {
      year: 2025,
      thumb: 'assets/papers/chess_review.webp',
      thumbAlt: 'AI-composed chess puzzle from Expert Review',
      title: 'Evaluating In Silico Creativity: An Expert Review of AI Chess Compositions',
      summary: 'An expert review of curated AI-generated chess compositions evaluated by IM Amatzia Avni, GM Jonathan Levitt, and GM Matthew Sadler.',
      authors: 'Vivek Veeriah, Federico Barbero, Marcus Chiam, Xidong Feng, Michael Dennis, Ryan Pachauri, Thomas Tumiel, Johan Obando-Ceron, Jiaxin Shi, Shaobo Hou, Satinder Singh, Nenad Tomašev, Tom Zahavy',
      venue: 'NeurIPS 2025 Creative AI Track',
      category: 'Creative AI',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2510.23772',
      demoUrl: '/?mode=chess',
      keywords: 'chess grandmasters compositions creativity',
    },
    {
      year: 2025,
      thumb: 'assets/papers/auginsert.webp',
      thumbAlt: 'AugInsert multisensory visual-force assembly pipeline',
      title: 'AugInsert: Learning Robust Visual-Force Policies via Data Augmentation for Object Assembly Tasks',
      summary: 'A factor-based robustness benchmark and multisensory visual-force data augmentation method for contact-rich robotic peg-in-hole assembly.',
      authors: 'Ryan Diaz, Adam Imdieke, Vivek Veeriah, Karthik Desingh',
      venue: 'ICRA 2025 Workshop',
      category: 'Robotics & Vision',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2410.14968',
      extraLink: { label: 'code', url: 'https://github.com/RPM-lab-UMN/auginsert' },
      keywords: 'robotics visual force assembly peg in hole',
    },
    {
      year: 2023,
      thumb: 'assets/papers/diversifying_ai.webp',
      thumbAlt: 'Diversifying AI diverse AlphaZero agents in chess',
      title: 'Diversifying AI: Towards Creative Chess with AlphaZero',
      summary: 'Extends AlphaZero into a behaviorally diverse latent-conditioned league with sub-additive planning, solving twice as many challenging chess puzzles.',
      authors: 'Tom Zahavy, Vivek Veeriah, Shaobo Hou, Kevin Waugh, Matthew Lai, Edouard Leurent, Nenad Tomašev, Lisa Schut, Demis Hassabis, Satinder Singh',
      venue: 'arXiv preprint',
      category: 'Creative AI',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2308.09175',
      keywords: 'alphazero creative chess behavioral diversity',
    },
    {
      year: 2023,
      thumb: 'assets/papers/reload.webp',
      thumbAlt: 'ReLOAD last-iterate convergence in constrained MDPs',
      title: 'ReLOAD: Reinforcement Learning with Optimistic Ascent-Descent for Last-Iterate Convergence in Constrained MDPs',
      summary: 'Introduces optimistic ascent-descent for constrained reinforcement learning with guaranteed last-iterate convergence in discrete and continuous MDPs.',
      authors: 'Ted Moskovitz, Brendan O’Donoghue, Vivek Veeriah, Sebastian Flennerhag, Satinder Singh, Tom Zahavy',
      venue: 'ICML 2023',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2302.01275',
      keywords: 'constrained mdp reinforcement learning',
    },
    {
      year: 2022,
      thumb: 'assets/papers/dissertation.webp',
      thumbAlt: 'Discovery in Reinforcement Learning Ph.D. Dissertation overview',
      title: 'Discovery in Reinforcement Learning',
      summary: 'Doctoral dissertation on meta-gradient algorithms for discovering useful auxiliary GVF questions, temporally extended options, and self-tuning objectives.',
      authors: 'Vivek Veeriah',
      venue: 'Ph.D. Dissertation, University of Michigan',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'thesis',
      url: 'https://doi.org/10.7302/6337',
      keywords: 'dissertation thesis discovery reinforcement learning meta-gradient options gvf stac modac',
    },
    {
      year: 2021,
      thumb: 'assets/papers/modac.webp',
      thumbAlt: 'MODAC hierarchical manager-worker option discovery architecture',
      title: 'Discovery of Options via Meta-Learned Subgoals (MODAC)',
      summary: 'A meta-gradient manager-worker approach that discovers reusable, temporally extended options and their subgoal rewards directly from multi-task RL experience.',
      authors: 'Vivek Veeriah, Tom Zahavy, Matteo Hessel, Zhongwen Xu, Junhyuk Oh, Iurii Kemaev, Hado van Hasselt, David Silver, Satinder Singh',
      venue: 'NeurIPS 2021',
      category: 'RL & Meta-Learning',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2102.06741',
      keywords: 'modac options temporal abstraction meta-gradient',
    },
    {
      year: 2021,
      thumb: 'assets/papers/grasp.webp',
      thumbAlt: 'GrASP gradient-based affordance selection for tree search',
      title: 'GrASP: Gradient-Based Affordance Selection for Planning',
      summary: 'Computes gradients through tree-search planning to learn which continuous actions and options to consider when planning with learned models.',
      authors: 'Vivek Veeriah, Zeyu Zheng, Richard Lewis, Satinder Singh',
      venue: 'NeurIPS 2021 Deep RL Workshop',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2202.04772',
      keywords: 'affordance planning mcts options',
    },
    {
      year: 2020,
      thumb: 'assets/papers/stac.webp',
      thumbAlt: 'STAC Self-Tuning Actor-Critic empirical comparison',
      title: 'A Self-Tuning Actor-Critic Algorithm (STAC)',
      summary: 'Uses online meta-gradient descent to automatically self-tune differentiable actor-critic hyperparameters, discover auxiliary tasks, and improve off-policy learning.',
      authors: 'Tom Zahavy, Zhongwen Xu, Vivek Veeriah, Matteo Hessel, Junhyuk Oh, Hado van Hasselt, David Silver, Satinder Singh',
      venue: 'NeurIPS 2020',
      category: 'RL & Meta-Learning',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/2002.12928',
      keywords: 'stac self-tuning meta-gradients actor-critic',
    },
    {
      year: 2020,
      thumb: 'assets/papers/practice.webp',
      thumbAlt: 'Practice-match intrinsic reward meta-learning architecture',
      title: 'How Should an Agent Practice?',
      summary: 'Meta-learns intrinsic rewards during extrinsic-reward-free practice periods so agents acquire skills that transfer to evaluation matches.',
      authors: 'Janarthanan Rajendran, Richard Lewis, Vivek Veeriah, Honglak Lee, Satinder Singh',
      venue: 'AAAI 2020',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1912.07045',
      keywords: 'intrinsic reward practice match meta-gradient',
    },
    {
      year: 2019,
      thumb: 'assets/papers/useful_questions.webp',
      thumbAlt: 'Discovery of useful GVF questions as auxiliary tasks',
      title: 'Discovery of Useful Questions as Auxiliary Tasks',
      summary: 'Uses non-myopic meta-gradients to discover General Value Function (GVF) questions whose auxiliary predictions induce stronger RL representations.',
      authors: 'Vivek Veeriah, Matteo Hessel, Zhongwen Xu, Richard Lewis, Janarthanan Rajendran, Junhyuk Oh, Hado van Hasselt, David Silver, Satinder Singh',
      venue: 'NeurIPS 2019',
      category: 'RL & Meta-Learning',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1909.04607',
      keywords: 'gvf general value functions auxiliary tasks discovery',
    },
    {
      year: 2018,
      thumb: 'assets/papers/many_goals.webp',
      thumbAlt: 'Many-Goals RL visual two-room mastery domain',
      title: 'Many-Goals Reinforcement Learning',
      summary: 'Extends all-goals off-policy updating to deep RL for visual goal mastery, unsupervised pre-training, and auxiliary representation learning.',
      authors: 'Vivek Veeriah, Junhyuk Oh, Satinder Singh',
      venue: 'NeurIPS 2018 Deep RL Workshop',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1806.09605',
      keywords: 'many goals off-policy auxiliary tasks',
    },
    {
      year: 2018,
      thumb: 'assets/papers/tidbd.webp',
      thumbAlt: 'TIDBD adaptive temporal-difference step-size error curves',
      title: 'TIDBD: Adapting Temporal-difference Step-sizes Through Stochastic Meta-descent',
      summary: 'Generalizes Incremental Delta-Bar-Delta to temporal-difference learning, adapting per-feature step sizes online via stochastic meta-descent.',
      authors: 'Alex Kearney, Vivek Veeriah, Jaden B. Travnik, Richard S. Sutton, Patrick M. Pilarski',
      venue: 'arXiv preprint',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1804.03334',
      keywords: 'tidbd step size adaptation temporal difference',
    },
    {
      year: 2017,
      thumb: 'assets/papers/crossprop.webp',
      thumbAlt: 'Crossprop continual representation learning curves',
      title: 'Crossprop: Learning Representations by Stochastic Meta-Gradient Descent in Neural Networks',
      summary: 'An online meta-gradient algorithm that learns and reuses generalizable hidden-unit representations across continual learning tasks.',
      authors: 'Vivek Veeriah, Shangtong Zhang, Richard S. Sutton',
      venue: 'ECML PKDD 2017',
      category: 'RL & Meta-Learning',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1612.02879',
      keywords: 'crossprop representation learning continual meta-gradient',
    },
    {
      year: 2016,
      thumb: 'assets/papers/face_valuing.webp',
      thumbAlt: 'Face Valuing interactive RL facial expression system diagram',
      title: 'Face Valuing: Training User Interfaces with Facial Expressions and Reinforcement Learning',
      summary: 'Learns a value function from a user’s facial expressions so interactive interfaces rapidly adapt to changing preferences with minimal explicit feedback.',
      authors: 'Vivek Veeriah, Patrick M. Pilarski, Richard S. Sutton',
      venue: 'IJCAI 2016 Interactive ML Workshop',
      category: 'Robotics & Vision',
      selected: false,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1606.02807',
      keywords: 'face valuing interactive rl prosthetics facial expressions',
    },
    {
      year: 2015,
      thumb: 'assets/papers/drnn.webp',
      thumbAlt: 'Differential Recurrent Neural Network (dRNN) cell architecture',
      title: 'Differential Recurrent Neural Networks for Action Recognition (dRNN)',
      summary: 'Introduces Derivative of States (DoS) differential gating for LSTMs to capture salient spatio-temporal motion dynamics in 2D and 3D action recognition.',
      authors: 'Vivek Veeriah, Naifan Zhuang, Guo-Jun Qi',
      venue: 'ICCV 2015',
      category: 'Robotics & Vision',
      selected: true,
      linkLabel: 'arXiv',
      url: 'https://arxiv.org/abs/1504.06678',
      keywords: 'drnn lstm action recognition computer vision',
    },
  ];

  const listEl = document.getElementById('papersContainer');
  const searchEl = document.getElementById('paperSearch');
  const countEl = document.getElementById('paperCount');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));

  if (!listEl) return;

  const VALID_FILTERS = new Set(filterButtons.map((b) => b.dataset.filter));
  let activeFilter = 'Selected';
  let searchQuery = '';
  let lastTriggerEl = null;
  const expandedAuthors = new Set();
  const openBibtex = new Set();

  // Populate subtle monospace counts beside each category filter button
  (function populateFilterCounts() {
    for (const b of filterButtons) {
      const f = b.dataset.filter;
      let n = 0;
      if (f === 'All') n = PAPERS.length;
      else if (f === 'Selected') n = PAPERS.filter((p) => p.selected).length;
      else n = PAPERS.filter((p) => p.category === f).length;
      const span = document.createElement('span');
      span.className = 'filter-count';
      span.textContent = String(n);
      b.appendChild(span);
    }
  })();

  // Hydrate initial filter & search query from URL (?topic=...&q=...)
  (function initFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const topic = params.get('topic');
      const q = params.get('q');
      if (topic && VALID_FILTERS.has(topic)) {
        activeFilter = topic;
      }
      if (q) {
        searchQuery = q;
        if (searchEl) searchEl.value = q;
      }
      for (const b of filterButtons) {
        const isAct = b.dataset.filter === activeFilter;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      }
    } catch (_) {}
  })();

  function syncUrl() {
    try {
      const params = new URLSearchParams();
      if (activeFilter !== 'Selected') params.set('topic', activeFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      const qs = params.toString();
      const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, '', nextUrl);
    } catch (_) {}
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightSelf(name) {
    return name === 'Vivek Veeriah'
      ? '<span class="author-self">Vivek Veeriah</span>'
      : escapeHtml(name);
  }

  function formatAuthors(authors, paperIdx) {
    const list = authors.split(/,\s*/);
    if (list.length <= 10) {
      return list.map(highlightSelf).join(', ');
    }
    if (expandedAuthors.has(paperIdx)) {
      return (
        list.map(highlightSelf).join(', ') +
        `<button type="button" class="authors-toggle" data-paper-idx="${paperIdx}" aria-expanded="true">show less</button>`
      );
    }
    const selfIdx = list.indexOf('Vivek Veeriah');
    const head = list.slice(0, 3).map(highlightSelf).join(', ');
    const tail = highlightSelf(list[list.length - 1]);
    let preview;
    let hiddenCount;
    if (selfIdx > 2 && selfIdx < list.length - 1) {
      preview = `${head}, …, ${highlightSelf('Vivek Veeriah')}, …, ${tail}`;
      hiddenCount = list.length - 5;
    } else {
      preview = `${head}, …, ${tail}`;
      hiddenCount = list.length - 4;
    }
    return (
      preview +
      `<button type="button" class="authors-toggle" data-paper-idx="${paperIdx}" aria-expanded="false">+${hiddenCount} more</button>`
    );
  }

  function slugAscii(str) {
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  function buildBibtex(p) {
    const authorsList = p.authors.split(/,\s*/);
    const firstParts = authorsList[0].trim().split(/\s+/);
    const firstLast = slugAscii(firstParts[firstParts.length - 1] || 'author');
    const stop = new Set(['a', 'an', 'the', 'at', 'on', 'in', 'of', 'for', 'to', 'with', 'how', 'should']);
    const titleWords = p.title
      .replace(/[^A-Za-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w && !stop.has(w.toLowerCase()));
    const kw = slugAscii(titleWords[0] || 'paper');
    const key = `${firstLast}${p.year}${kw}`;
    const bibAuthors = authorsList.join(' and ');
    const arxivMatch = p.url && p.url.match(/arxiv\.org\/abs\/([0-9]+\.[0-9]+)/);
    const arxivId = arxivMatch ? arxivMatch[1] : null;
    const doiMatch = p.url && p.url.match(/doi\.org\/(.+)$/);
    const doi = doiMatch ? doiMatch[1] : null;

    if (p.venue.includes('Ph.D. Dissertation')) {
      const lines = [
        `@phdthesis{${key},`,
        `  title={${p.title}},`,
        `  author={${bibAuthors}},`,
        `  school={University of Michigan},`,
        `  year={${p.year}},`,
      ];
      if (doi) lines.push(`  doi={${doi}},`);
      lines.push(`  url={${p.url}}`);
      lines.push('}');
      return lines.join('\n');
    }

    if (p.venue === 'Nature') {
      return [
        `@article{${key},`,
        `  title={${p.title}},`,
        `  author={${bibAuthors}},`,
        `  journal={Nature},`,
        `  year={${p.year}},`,
        `  url={${p.url}}`,
        '}',
      ].join('\n');
    }

    if (p.venue === 'arXiv preprint') {
      const lines = [
        `@article{${key},`,
        `  title={${p.title}},`,
        `  author={${bibAuthors}},`,
        `  journal={arXiv preprint${arxivId ? ' arXiv:' + arxivId : ''}},`,
        `  year={${p.year}},`,
        `  url={${p.url}}`,
        '}',
      ];
      return lines.join('\n');
    }

    const lines = [
      `@inproceedings{${key},`,
      `  title={${p.title}},`,
      `  author={${bibAuthors}},`,
      `  booktitle={${p.venue}},`,
      `  year={${p.year}},`,
    ];
    if (arxivId) {
      lines.push(`  eprint={${arxivId}},`);
      lines.push(`  archivePrefix={arXiv},`);
    }
    lines.push(`  url={${p.url}}`);
    lines.push('}');
    return lines.join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => {});
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (_) {}
    return Promise.resolve();
  }

  function flashButtonLabel(btn, tempText, restoreText) {
    if (!btn) return;
    btn.textContent = tempText;
    clearTimeout(btn._flashTimer);
    btn._flashTimer = setTimeout(() => {
      if (btn.isConnected) btn.textContent = restoreText;
    }, 1600);
  }

  function matchesFilter(paper) {
    const q = searchQuery.trim().toLowerCase();
    // When searching on default 'Selected' tab, search across all papers for smooth discovery
    if (q) {
      const hay = `${paper.title} ${paper.summary} ${paper.authors} ${paper.venue} ${paper.note || ''} ${paper.year} ${paper.category} ${paper.keywords}`.toLowerCase();
      if (!hay.includes(q)) return false;
      if (activeFilter !== 'Selected' && activeFilter !== 'All') {
        return paper.category === activeFilter;
      }
      return true;
    }

    if (activeFilter === 'Selected') return paper.selected;
    if (activeFilter === 'All') return true;
    return paper.category === activeFilter;
  }

  // Minimal figure lightbox dialog (created lazily once)
  let lightboxEl = null;
  function ensureLightbox() {
    if (lightboxEl) return lightboxEl;
    lightboxEl = document.createElement('div');
    lightboxEl.id = 'figureLightbox';
    lightboxEl.className = 'lightbox-backdrop';
    lightboxEl.setAttribute('role', 'dialog');
    lightboxEl.setAttribute('aria-modal', 'true');
    lightboxEl.setAttribute('aria-hidden', 'true');
    lightboxEl.innerHTML =
      '<div class="lightbox-dialog">' +
      '<button type="button" class="lightbox-close" aria-label="Close figure preview">×</button>' +
      '<div class="lightbox-img-wrap"><img id="lightboxImg" src="" alt=""></div>' +
      '<div class="lightbox-caption">' +
      '<div id="lightboxTitle" class="lightbox-title"></div>' +
      '<div id="lightboxLinks" class="lightbox-links"></div>' +
      '</div>' +
      '</div>';
    document.body.appendChild(lightboxEl);

    lightboxEl.addEventListener('click', function (e) {
      if (e.target === lightboxEl) closeLightbox();
    });
    lightboxEl.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    return lightboxEl;
  }

  function openLightbox(paper, trigger) {
    const lb = ensureLightbox();
    lastTriggerEl = trigger || null;
    const img = lb.querySelector('#lightboxImg');
    img.src = `${paper.thumb}?v=12`;
    img.alt = paper.thumbAlt;
    lb.querySelector('#lightboxTitle').textContent = `${paper.title} (${paper.venue}, ${paper.year})`;
    let linksHtml = `<a class="paper-link" href="${paper.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(paper.linkLabel)} ↗</a>`;
    if (paper.extraLink) {
      linksHtml += '<span class="paper-sep" aria-hidden="true">·</span>';
      linksHtml += `<a class="paper-link" href="${paper.extraLink.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(paper.extraLink.label)} ↗</a>`;
    }
    if (paper.demoUrl) {
      linksHtml += '<span class="paper-sep" aria-hidden="true">·</span>';
      linksHtml += `<a class="paper-link" href="${paper.demoUrl}">demo</a>`;
    }
    lb.querySelector('#lightboxLinks').innerHTML = linksHtml;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    lb.querySelector('.lightbox-close').focus();
  }

  function closeLightbox() {
    if (!lightboxEl || !lightboxEl.classList.contains('open')) return;
    lightboxEl.classList.remove('open');
    lightboxEl.setAttribute('aria-hidden', 'true');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function render() {
    const filtered = PAPERS.filter(matchesFilter);

    if (countEl) {
      const suffix = filtered.length === 1 ? 'paper' : 'papers';
      countEl.textContent = `${filtered.length} ${suffix}`;
    }

    if (filtered.length === 0) {
      listEl.innerHTML = '<p class="empty-state">No matching papers.</p>';
      return;
    }

    // Group by year descending
    const byYear = new Map();
    for (const p of filtered) {
      if (!byYear.has(p.year)) byYear.set(p.year, []);
      byYear.get(p.year).push(p);
    }

    const years = Array.from(byYear.keys()).sort((a, b) => b - a);
    let html = '';

    if (activeFilter === 'All' && !searchQuery.trim() && years.length > 3) {
      html += '<nav class="year-jump" aria-label="Jump to year">';
      html += years
        .map(
          (yr) =>
            `<a href="#year-${yr}" class="year-jump-link" data-jump-year="${yr}">${yr}</a>`
        )
        .join('<span class="paper-sep" aria-hidden="true">·</span>');
      html += '</nav>';
    }

    for (const year of years) {
      const group = byYear.get(year);
      html += `<section id="year-${year}" class="year-group" aria-label="Publications from ${year}">`;
      html += `<h2 class="year-heading">${year}</h2>`;
      html += '<ol class="paper-list">';
      for (const p of group) {
        const paperIdx = PAPERS.indexOf(p);
        const bibOpen = openBibtex.has(paperIdx);
        html += '<li class="paper-item">';
        html += `<button type="button" class="paper-thumb" data-paper-idx="${paperIdx}" aria-label="Enlarge figure for ${escapeHtml(p.title)}">`;
        html += `<img src="${p.thumb}?v=12" alt="${escapeHtml(p.thumbAlt)}" width="900" height="600" decoding="async">`;
        html += '</button>';
        html += '<div class="paper-body">';
        html += `<div class="paper-title">${escapeHtml(p.title)}</div>`;
        html += `<div class="paper-summary">${escapeHtml(p.summary)}</div>`;
        html += `<div class="paper-authors">${formatAuthors(p.authors, paperIdx)}</div>`;
        html += '<div class="paper-meta">';
        html += `<span class="paper-venue">${escapeHtml(p.venue)}</span>`;
        if (p.note) {
          html += '<span class="paper-sep" aria-hidden="true">·</span>';
          html += `<span class="paper-note">${escapeHtml(p.note)}</span>`;
        }
        html += '<span class="paper-sep" aria-hidden="true">·</span>';
        html += `<a class="paper-link" href="${p.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.linkLabel)}</a>`;
        if (p.extraLink) {
          html += '<span class="paper-sep" aria-hidden="true">·</span>';
          html += `<a class="paper-link" href="${p.extraLink.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.extraLink.label)}</a>`;
        }
        if (p.demoUrl) {
          html += '<span class="paper-sep" aria-hidden="true">·</span>';
          html += `<a class="paper-link" href="${p.demoUrl}">demo</a>`;
        }
        html += '<span class="paper-sep" aria-hidden="true">·</span>';
        html += `<button type="button" class="paper-link paper-bibtex-btn" data-paper-idx="${paperIdx}" aria-expanded="${bibOpen ? 'true' : 'false'}">bibtex</button>`;
        html += '</div>';
        if (bibOpen) {
          html += `<div class="bibtex-drawer" data-paper-idx="${paperIdx}">`;
          html += `<button type="button" class="bibtex-copy-btn" data-paper-idx="${paperIdx}">copy</button>`;
          html += `<pre>${escapeHtml(buildBibtex(p))}</pre>`;
          html += '</div>';
        }
        html += '</div>';
        html += '</li>';
      }
      html += '</ol></section>';
    }

    listEl.innerHTML = html;
  }

  listEl.addEventListener('click', function (e) {
    const jump = e.target.closest('.year-jump-link');
    if (jump) {
      e.preventDefault();
      const target = document.getElementById('year-' + jump.dataset.jumpYear);
      if (target) {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
      return;
    }

    const authBtn = e.target.closest('.authors-toggle');
    if (authBtn) {
      const idx = Number(authBtn.dataset.paperIdx);
      if (!Number.isNaN(idx) && PAPERS[idx]) {
        if (expandedAuthors.has(idx)) expandedAuthors.delete(idx);
        else expandedAuthors.add(idx);
        render();
      }
      return;
    }

    const bibBtn = e.target.closest('.paper-bibtex-btn');
    if (bibBtn) {
      const idx = Number(bibBtn.dataset.paperIdx);
      if (!Number.isNaN(idx) && PAPERS[idx]) {
        const opening = !openBibtex.has(idx);
        if (opening) {
          openBibtex.add(idx);
          copyText(buildBibtex(PAPERS[idx]));
        } else {
          openBibtex.delete(idx);
        }
        render();
        if (opening) {
          const freshBtn = listEl.querySelector(`.paper-bibtex-btn[data-paper-idx="${idx}"]`);
          flashButtonLabel(freshBtn, 'copied ✓', 'bibtex');
        }
      }
      return;
    }

    const copyBtn = e.target.closest('.bibtex-copy-btn');
    if (copyBtn) {
      const idx = Number(copyBtn.dataset.paperIdx);
      if (!Number.isNaN(idx) && PAPERS[idx]) {
        copyText(buildBibtex(PAPERS[idx]));
        flashButtonLabel(copyBtn, 'copied ✓', 'copy');
      }
      return;
    }

    const btn = e.target.closest('.paper-thumb');
    if (!btn) return;
    const idx = Number(btn.dataset.paperIdx);
    if (!Number.isNaN(idx) && PAPERS[idx]) {
      openLightbox(PAPERS[idx], btn);
    }
  });

  for (const btn of filterButtons) {
    btn.addEventListener('click', function () {
      activeFilter = btn.dataset.filter;
      for (const b of filterButtons) {
        const isAct = b.dataset.filter === activeFilter;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      }
      syncUrl();
      render();
    });
  }

  if (searchEl) {
    searchEl.addEventListener('input', function () {
      searchQuery = searchEl.value;
      syncUrl();
      render();
    });
  }

  // Quiet keyboard shortcuts: '/' focuses search, 'Escape' closes lightbox or blurs search
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightboxEl && lightboxEl.classList.contains('open')) {
        closeLightbox();
      } else if (document.activeElement === searchEl) {
        searchEl.blur();
      }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '/' && searchEl) {
      e.preventDefault();
      searchEl.focus();
      searchEl.select();
    }
  });

  render();
})();
