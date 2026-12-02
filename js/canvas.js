/* ==========================================================================
   Interactive Full-Bleed Home Canvas
   Modes: Lean 4 (default) · Origami (10 COrigami models) · BB(6) · Atari
   ========================================================================== */

(function () {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const statusEl = document.getElementById('canvasStatus');
  const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));

  let W = 0;
  let H = 0;
  let DPR = 1;
  let activeMode = 'lean';
  let rafId = null;
  let lastTime = performance.now();

  // Pointer tracking (supports click-to-advance + drag-to-orbit for Origami)
  const pointer = {
    x: 0,
    y: 0,
    nx: 0, // -1..1
    ny: 0,
    inside: false,
    down: false,
    dragging: false,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
  };

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function palette() {
    if (isDark()) {
      return {
        bg: '#100F0F',
        ink: '#CECDC3',
        inkRgb: '206, 205, 195',
        inkStrong: '#ECEAE0',
        muted: '#878580',
        mutedRgb: '135, 133, 128',
        faintRgb: '94, 93, 89',
        accent: '#D0A215',
        accentRgb: '208, 162, 21',
        paperFront: [48, 46, 43],
        paperBack: [33, 31, 29],
        paperRim: [208, 162, 21],
      };
    }
    return {
      bg: '#FFFFFF',
      ink: '#242322',
      inkRgb: '36, 35, 34',
      inkStrong: '#100F0F',
      muted: '#6C6964',
      mutedRgb: '108, 105, 100',
      faintRgb: '155, 151, 144',
      accent: '#A64B2A',
      accentRgb: '166, 75, 42',
      paperFront: [246, 243, 237],
      paperBack: [228, 222, 212],
      paperRim: [166, 75, 42],
    };
  }

  const mobileSlotEl = document.getElementById('mobileCanvasSlot');

  // Focal region avoids overlapping editorial prose on wide viewports, and uses dedicated slot on mobile
  function getStageRect() {
    if (W >= 960) {
      const left = Math.min(Math.max(W * 0.49, 640), W * 0.54);
      const right = W - 36;
      const top = 64;
      const bottom = H - 64;
      return {
        x: left,
        y: top,
        w: Math.max(260, right - left),
        h: Math.max(260, bottom - top),
        cx: left + (right - left) * 0.52,
        cy: top + (bottom - top) * 0.5,
        compact: false,
        mobileSlot: false,
      };
    }
    if (W <= 640 && mobileSlotEl) {
      const r = mobileSlotEl.getBoundingClientRect();
      return {
        x: Math.max(8, r.left + 8),
        y: r.top + 8,
        w: Math.max(200, r.width - 16),
        h: Math.max(180, r.height - 16),
        cx: r.left + r.width * 0.5,
        cy: r.top + r.height * 0.5,
        compact: false,
        mobileSlot: true,
        clip: { x: r.left, y: r.top, w: r.width, h: r.height },
      };
    }
    const top = Math.min(H * 0.44, 340);
    const bottom = H - 84;
    return {
      x: 20,
      y: top,
      w: Math.max(220, W - 40),
      h: Math.max(180, bottom - top),
      cx: W * 0.5,
      cy: top + Math.max(180, bottom - top) * 0.52,
      compact: true,
      mobileSlot: false,
    };
  }

  function setStatus(html) {
    if (statusEl && statusEl._lastHtml !== html) {
      statusEl._lastHtml = html;
      statusEl.innerHTML = html;
    }
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (activeMode === 'lean') leanMode.onResize();
  }

  /* ========================================================================
     MODE 1: LEAN 4 — MCTS Formal Proof Tree Search
     ======================================================================== */

  const LEAN_THEOREMS = [
    {
      name: 'imo_2024_p6',
      goal: '⊢ IsLeast {c | ∀ f, Aquaesulian f → |{f x + f (-x)}| ≤ c} 2',
      spine: [
        'intro f hf',
        'have h₀ := hf 0 0',
        'obtain ⟨a, ha⟩ := aquaesulian_bound hf',
        'by_cases h : f 0 = 0',
        'linarith [hf (f a) (-a)]',
        'exact le_antisymm h_ub h_lb',
      ],
      candidates: [
        'simp [add_comm]',
        'ring_nf',
        'rcases hf x y with h | h',
        'omega',
        'push_neg',
        'nlinarith',
        'specialize hf (-x) x',
        'contrapose! h',
        'apply le_of_not_gt',
        'have := hf x (-f x)',
        'use 2',
        'aesop',
        'rw [add_neg_cancel]',
      ],
    },
    {
      name: 'imo_2024_p1',
      goal: '⊢ (∀ n : ℕ+, (n : ℤ) ∣ ∑ k ∈ Icc 1 n, ⌊k * α⌋) ↔ Even ⌊α⌋ ∧ Int.fract α = 0',
      spine: [
        'constructor <;> intro h',
        'have h₂ := h 2; have h₃ := h 3',
        'rw [Finset.sum_Icc_succ_top]',
        'have hfr : Int.fract α = 0 := by linarith',
        'have hev : Even ⌊α⌋ := by omega',
        'exact ⟨hev, hfr⟩',
      ],
      candidates: [
        'norm_num',
        'induction n with',
        'field_simp',
        'ring',
        'simp [Int.floor_add_intCast]',
        'rcases h with ⟨k, hk⟩',
        'nlinarith',
        'use 2 * k',
        'omega',
        'decide',
        'have := Int.floor_le α',
        'linarith',
      ],
    },
    {
      name: 'imo_2024_p2',
      goal: '⊢ (∃ g N, ∀ n ≥ N, Nat.gcd (a^n + b) (b^n + a) = g) ↔ a = 1 ∧ b = 1',
      spine: [
        'refine ⟨?_, by rintro ⟨rfl, rfl⟩; exact ⟨2, 1, by simp⟩⟩',
        'rintro ⟨g, N, hN⟩',
        'obtain ⟨p, hp, hd⟩ := exists_prime_dvd (a * b + 1)',
        'have hφ := Nat.ModEq.pow_totient hp',
        'have hpg : p ∣ g := Nat.dvd_gcd h₁ h₂',
        'omega',
      ],
      candidates: [
        'apply Nat.dvd_trans',
        'zify',
        'ring',
        'simp [Nat.gcd_comm]',
        'nlinarith',
        'rcases hp with ⟨p, hp⟩',
        'exact absurd hpg',
        'have := Nat.gcd_dvd_left',
        'by_contra hne',
        'push_neg at hne',
        'linarith',
        'omega',
      ],
    },
    {
      name: 'cryptid_bb6_step',
      goal: '⊢ ∀ k r, Config.of (3 * k + r) ⊢*[TM₆] Config.of (accel k r)',
      spine: [
        'intro k; induction k using Nat.strong_induction_on',
        'rcases Nat.mod_three_eq k with h₀ | h₁ | h₂',
        'apply TM.steps_trans (shift_R_rule _)',
        'rw [tape_encode_succ]; ring_nf',
        'exact collatz_accel_lemma h₂',
        'simp [TM.step, State.C]',
      ],
      candidates: [
        'unfold TM.eval',
        'cases st',
        'decide',
        'omega',
        'simp [Tape.write]',
        'apply ReflTransGen.trans',
        'rw [← add_assoc]',
        'linarith',
        'have := shift_L_rule',
        'rfl',
        'constructor',
        'aesop',
      ],
    },
  ];

  const leanMode = {
    theoremIdx: 0,
    nodes: [],
    pulses: [],
    spineNodeIds: [],
    verified: false,
    verifyProgress: 0,
    holdTimer: 0,
    expandTimer: 0,
    fadeAlpha: 1,
    nextId: 0,

    init(idx) {
      if (typeof idx === 'number') {
        this.theoremIdx = ((idx % LEAN_THEOREMS.length) + LEAN_THEOREMS.length) % LEAN_THEOREMS.length;
      }
      const thm = LEAN_THEOREMS[this.theoremIdx];
      this.nodes = [];
      this.pulses = [];
      this.spineNodeIds = [];
      this.verified = false;
      this.verifyProgress = 0;
      this.holdTimer = 0;
      this.expandTimer = 0;
      this.fadeAlpha = 1;
      this.nextId = 0;

      // Root node (normalized coordinates u in [0,1], v in [0,1] mapped to stage)
      const root = this.addNode(null, thm.name, 0.5, 0.08, 0, true, 0);
      this.spineNodeIds.push(root.id);
    },

    addNode(parentId, tactic, u, v, depth, isSpine, spineIndex) {
      const id = this.nextId++;
      const node = {
        id,
        parentId,
        tactic,
        u,
        v,
        depth,
        isSpine,
        spineIndex,
        visits: 1,
        qVal: isSpine ? 0.72 + Math.random() * 0.22 : 0.15 + Math.random() * 0.52,
        bornAt: performance.now(),
        pruned: false,
        children: [],
      };
      this.nodes.push(node);
      if (parentId !== null) {
        this.nodes[parentId].children.push(id);
        this.pulses.push({
          fromId: parentId,
          toId: id,
          t: 0,
          isSpine,
        });
      }
      return node;
    },

    nodeXY(node, stage) {
      const padX = stage.compact ? 28 : 42;
      const padY = stage.compact ? 22 : 34;
      const x = stage.x + padX + node.u * (stage.w - padX * 2);
      const y = stage.y + padY + node.v * (stage.h - padY * 2);
      return { x, y };
    },

    onResize() {},

    expandOnce() {
      const thm = LEAN_THEOREMS[this.theoremIdx];
      const maxDepth = thm.spine.length;
      const currentSpineTipId = this.spineNodeIds[this.spineNodeIds.length - 1];
      const currentSpineTip = this.nodes[currentSpineTipId];

      // Decide whether to grow an exploratory branch or advance the verified spine
      const minNodesForStep = (currentSpineTip.depth + 1) * 5;
      const shouldAdvanceSpine =
        currentSpineTip.depth < maxDepth &&
        (this.nodes.length >= minNodesForStep + 3 ||
          (this.nodes.length >= minNodesForStep && Math.random() < 0.25));

      if (shouldAdvanceSpine) {
        const nextSpineStep = currentSpineTip.depth;
        const tactic = thm.spine[nextSpineStep];
        const nextDepth = currentSpineTip.depth + 1;
        const v = 0.08 + (nextDepth / (maxDepth + 0.35)) * 0.84;
        // Organic gentle horizontal drift for the spine
        const drift = (Math.random() - 0.5) * 0.16;
        const u = Math.max(0.24, Math.min(0.76, currentSpineTip.u + drift));
        const child = this.addNode(currentSpineTip.id, tactic, u, v, nextDepth, true, nextSpineStep);
        this.spineNodeIds.push(child.id);
        // Backpropagate visits along spine
        let cur = child;
        while (cur.parentId !== null) {
          cur = this.nodes[cur.parentId];
          cur.visits += 1;
        }
        if (nextDepth === maxDepth) {
          this.verified = true;
          this.verifyProgress = 0;
        }
        return;
      }

      // Select an existing node to branch from via PUCT-inspired sampling
      const eligible = this.nodes.filter(
        (n) => n.depth < maxDepth && n.children.length < 3 && !n.pruned
      );
      if (eligible.length === 0) return;

      const totalN = Math.max(1, this.nodes.length);
      let best = eligible[0];
      let bestScore = -1;
      for (const n of eligible) {
        const score = n.qVal + 0.9 * Math.sqrt(Math.log(totalN + 1) / (n.visits + 1)) + Math.random() * 0.45;
        if (score > bestScore) {
          bestScore = score;
          best = n;
        }
      }

      const nextDepth = best.depth + 1;
      const v = 0.08 + (nextDepth / (maxDepth + 0.35)) * 0.84 + (Math.random() - 0.5) * 0.03;
      // Spread children horizontally to minimize overlap
      const dir = best.children.length % 2 === 0 ? -1 : 1;
      const spread = (0.11 + Math.random() * 0.11) * (1 - nextDepth * 0.07);
      let u = best.u + dir * spread + (Math.random() - 0.5) * 0.05;
      u = Math.max(0.08, Math.min(0.92, u));

      // Repel gently from nearby nodes at same depth
      for (const other of this.nodes) {
        if (other.depth === nextDepth && Math.abs(other.u - u) < 0.09) {
          u += u >= other.u ? 0.08 : -0.08;
        }
      }
      u = Math.max(0.07, Math.min(0.93, u));

      const tactic = thm.candidates[Math.floor(Math.random() * thm.candidates.length)];
      const child = this.addNode(best.id, tactic, u, v, nextDepth, false, -1);
      if (Math.random() < 0.36 && nextDepth >= 2) {
        child.pruned = true;
      }
      best.visits += 1;
    },

    update(dt) {
      if (!this.verified) {
        this.expandTimer += dt;
        const interval = 0.145;
        if (this.expandTimer >= interval) {
          this.expandTimer -= interval;
          this.expandOnce();
        }
      } else {
        this.verifyProgress = Math.min(1, this.verifyProgress + dt * 0.62);
        if (this.verifyProgress >= 1) {
          this.holdTimer += dt;
          if (this.holdTimer > 4.2) {
            this.fadeAlpha = Math.max(0, 1 - (this.holdTimer - 4.2) / 0.85);
            if (this.holdTimer > 5.05) {
              this.init(this.theoremIdx + 1);
            }
          }
        }
      }

      for (let i = this.pulses.length - 1; i >= 0; i--) {
        this.pulses[i].t += dt * 2.4;
        if (this.pulses[i].t >= 1) {
          this.pulses.splice(i, 1);
        }
      }
    },

    render(now) {
      const p = palette();
      const stage = getStageRect();
      const thm = LEAN_THEOREMS[this.theoremIdx];
      const baseAlpha = (stage.compact ? 0.72 : 1.0) * this.fadeAlpha;
      const spineLitSteps = this.verified
        ? this.verifyProgress * this.spineNodeIds.length
        : 0;

      ctx.save();
      ctx.globalAlpha = baseAlpha;

      // Subtle theorem header watermark at top of focal tree
      const rootPos = this.nodeXY(this.nodes[0], stage);
      ctx.font = '400 10.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(${p.mutedRgb}, 0.55)`;
      ctx.fillText(thm.goal, stage.cx, Math.max(stage.y + 8, rootPos.y - 22));

      // Draw edges (cubic Beziers)
      for (let i = 1; i < this.nodes.length; i++) {
        const node = this.nodes[i];
        const parent = this.nodes[node.parentId];
        const a = this.nodeXY(parent, stage);
        const b = this.nodeXY(node, stage);
        const age = Math.min(1, (now - node.bornAt) / 360);
        const midY = a.y + (b.y - a.y) * 0.52;

        const spinePos = this.spineNodeIds.indexOf(node.id);
        const lit = this.verified && spinePos > 0 && spinePos <= spineLitSteps;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(a.x, midY, b.x, midY, b.x, b.y);

        if (lit) {
          ctx.strokeStyle = `rgba(${p.accentRgb}, 0.88)`;
          ctx.lineWidth = 1.9;
        } else if (this.verified) {
          ctx.strokeStyle = `rgba(${p.inkRgb}, ${0.09 * age})`;
          ctx.lineWidth = 0.85;
        } else {
          const visitBoost = Math.min(0.32, 0.12 + node.visits * 0.035);
          ctx.strokeStyle = `rgba(${p.inkRgb}, ${visitBoost * age})`;
          ctx.lineWidth = node.visits > 2 ? 1.15 : 0.85;
        }
        ctx.stroke();
      }

      // Draw traveling MCTS expansion pulses
      for (const pulse of this.pulses) {
        const a = this.nodeXY(this.nodes[pulse.fromId], stage);
        const b = this.nodeXY(this.nodes[pulse.toId], stage);
        const t = pulse.t;
        const midY = a.y + (b.y - a.y) * 0.52;
        const mt = 1 - t;
        const px = mt * mt * mt * a.x + 3 * mt * mt * t * a.x + 3 * mt * t * t * b.x + t * t * t * b.x;
        const py = mt * mt * mt * a.y + 3 * mt * mt * t * midY + 3 * mt * t * t * midY + t * t * t * b.y;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.accentRgb}, ${(1 - t) * 0.7})`;
        ctx.fill();
      }

      // Draw nodes and whispered Lean 4 tactics
      ctx.font = '400 10px "IBM Plex Mono", monospace';
      for (let i = 0; i < this.nodes.length; i++) {
        const node = this.nodes[i];
        const pos = this.nodeXY(node, stage);
        const age = Math.min(1, (now - node.bornAt) / 320);
        const spinePos = this.spineNodeIds.indexOf(node.id);
        const lit = this.verified && spinePos >= 0 && spinePos <= spineLitSteps;
        const isRoot = i === 0;
        const isFrontier = node.children.length === 0;
        const distPointer = pointer.inside
          ? Math.hypot(pointer.x - pos.x, pointer.y - pos.y)
          : 999;
        const hovered = distPointer < 42;

        // Node circle
        const r = isRoot ? 4.2 : lit ? 3.5 : hovered ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        if (lit) {
          ctx.fillStyle = p.accent;
          ctx.fill();
          // Soft halo on verified nodes
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + 4.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.accentRgb}, 0.14)`;
          ctx.fill();
        } else {
          const alpha = hovered ? 0.72 : this.verified ? 0.14 : (isFrontier ? 0.42 : 0.28) * age;
          ctx.fillStyle = `rgba(${p.inkRgb}, ${alpha})`;
          ctx.fill();
        }

        // Whispered tactic label
        const showLabel =
          isRoot ||
          lit ||
          hovered ||
          (!this.verified && isFrontier && (now - node.bornAt) < 2600);

        if (showLabel) {
          let labelAlpha = 0.7;
          if (lit) {
            labelAlpha = 0.96;
          } else if (isRoot) {
            labelAlpha = 0.82;
          } else if (hovered) {
            labelAlpha = 0.85;
          } else {
            // Whisper fade in & out on frontier nodes
            const life = (now - node.bornAt) / 2600;
            labelAlpha = Math.sin(Math.min(1, life) * Math.PI) * 0.56;
          }

          if (labelAlpha > 0.03) {
            const onLeft = pos.x > stage.cx + stage.w * 0.16;
            ctx.textAlign = isRoot ? 'center' : onLeft ? 'right' : 'left';
            const lx = isRoot ? pos.x : pos.x + (onLeft ? -9 : 9);
            const ly = isRoot ? pos.y - 10 : pos.y + 3.5;

            ctx.font = lit
              ? '500 10.5px "IBM Plex Mono", monospace'
              : '400 9.8px "IBM Plex Mono", monospace';
            ctx.fillStyle = lit
              ? `rgba(${p.accentRgb}, ${labelAlpha})`
              : `rgba(${p.inkRgb}, ${labelAlpha})`;
            ctx.fillText(node.tactic, lx, ly);
          }
        }
      }

      // Illuminated "no goals ✓" terminal badge once verified spine reaches leaf
      if (this.verified && this.verifyProgress >= 0.92) {
        const leaf = this.nodes[this.spineNodeIds[this.spineNodeIds.length - 1]];
        const pos = this.nodeXY(leaf, stage);
        const qedAlpha = Math.min(1, (this.verifyProgress - 0.92) / 0.08);
        ctx.font = '500 11.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(${p.accentRgb}, ${qedAlpha})`;
        ctx.fillText('no goals ✓', pos.x, pos.y + 22);
      }

      ctx.restore();

      // Status readout
      if (this.verified && this.verifyProgress >= 0.95) {
        setStatus(
          `lean 4 · ${thm.name} · ${this.nodes.length} nodes · <span class="status-accent">no goals ✓</span>`
        );
      } else {
        const depth = this.spineNodeIds.length - 1;
        setStatus(
          `lean 4 · ${thm.name} · mcts ${this.nodes.length} nodes · depth ${depth}/${thm.spine.length}`
        );
      }
    },

    onClick() {
      this.init(this.theoremIdx + 1);
    },
  };

  /* ========================================================================
     MODE 2: ORIGAMI — 10 Real COrigami Models + 2-Stage Dihedral BFS Folding
     Data: https://www.tomzahavy.com/origami-design/models/ (Apache 2.0)
     ======================================================================== */

  const ORIGAMI_BASE = 'https://www.tomzahavy.com/origami-design/models/';
  const ORIGAMI_ORDER = [
    { slug: 'golden-eagle', title: 'Golden Eagle', gridSize: 28 },
    { slug: 'winged-pegasus', title: 'Winged Pegasus', gridSize: 44 },
    { slug: 'wyrmlord-dragon', title: 'Western Dragon', gridSize: 46 },
    { slug: 'triceratops', title: 'Triceratops', gridSize: 44 },
    { slug: 'king-cobra', title: 'King Cobra', gridSize: 42 },
    { slug: 'emperor-scorpion', title: 'Emperor Scorpion', gridSize: 58 },
    { slug: 'boxer-crab', title: 'Boxer Crab', gridSize: 50 },
    { slug: 'bull-moose', title: 'Bull Moose', gridSize: 34 },
    { slug: 'indian-peacock', title: 'Indian Peacock', gridSize: 48 },
    { slug: 'crested-hoopoe', title: 'Crested Hoopoe', gridSize: 45 },
  ];

  // Flat-on-table quaternion: Rx(-90°) maps XY sheet (normal +Z) to XZ floor (normal +Y)
  const Q_FLAT = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];

  function quatNormalize(q) {
    const len = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    return [q[0] / len, q[1] / len, q[2] / len, q[3] / len];
  }

  function quatSlerp(a, b, t) {
    let bx = b[0], by = b[1], bz = b[2], bw = b[3];
    let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
    if (dot < 0) {
      dot = -dot;
      bx = -bx; by = -by; bz = -bz; bw = -bw;
    }
    if (dot > 0.9995) {
      return quatNormalize([
        a[0] + t * (bx - a[0]),
        a[1] + t * (by - a[1]),
        a[2] + t * (bz - a[2]),
        a[3] + t * (bw - a[3]),
      ]);
    }
    const theta0 = Math.acos(Math.max(-1, Math.min(1, dot)));
    const theta = theta0 * t;
    const sinTheta = Math.sin(theta);
    const sinTheta0 = Math.sin(theta0);
    const s0 = Math.cos(theta) - (dot * sinTheta) / sinTheta0;
    const s1 = sinTheta / sinTheta0;
    return [
      s0 * a[0] + s1 * bx,
      s0 * a[1] + s1 * by,
      s0 * a[2] + s1 * bz,
      s0 * a[3] + s1 * bw,
    ];
  }

  function quatToMat3(q) {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const x2 = x + x, y2 = y + y, z2 = z + z;
    const xx = x * x2, xy = x * y2, xz = x * z2;
    const yy = y * y2, yz = y * z2, zz = z * z2;
    const wx = w * x2, wy = w * y2, wz = w * z2;
    return [
      1 - (yy + zz), xy - wz, xz + wy,
      xy + wz, 1 - (xx + zz), yz - wx,
      xz - wy, yz + wx, 1 - (xx + yy),
    ];
  }

  const origamiMode = {
    catalog: ORIGAMI_ORDER.slice(),
    catalogFetched: false,
    cache: new Map(), // slug -> prepared bundle
    loadingSlugs: new Set(),
    modelIdx: 0,
    cycleTime: 0,
    foldPct: 0,
    lastSolvedPct: -1,
    lastSolvedSlug: '',
    solvedPts: null, // Float32Array [x,y,z, ...]
    modelCenterY: 0,
    modelRadius: 0.5,
    yawOffset: 0,
    pitchOffset: 0,
    targetYaw: 0,
    targetPitch: 0,
    autoOrbit: 0,
    errorMsg: '',

    async fetchCatalog() {
      if (this.catalogFetched) return;
      this.catalogFetched = true;
      try {
        const res = await fetch(ORIGAMI_BASE + 'catalog.json');
        if (!res.ok) return;
        const list = await res.json();
        const bySlug = new Map(list.map((item) => [item.slug, item]));
        const ordered = [];
        for (const pref of ORIGAMI_ORDER) {
          const entry = bySlug.get(pref.slug);
          if (entry) {
            ordered.push({ ...entry, title: pref.title });
          } else {
            ordered.push(pref);
          }
        }
        this.catalog = ordered;
      } catch (_) {
        // Keep ORIGAMI_ORDER fallback slugs
      }
    },

    prepareBundle(bundle) {
      if (bundle._prepared) return bundle;
      const { faces, edges, vertices2d } = bundle;
      const nEdges = edges.length;
      const nFaces = faces.length;
      const nVerts = vertices2d.length;

      const edgeKeyToIdx = new Map();
      for (let i = 0; i < nEdges; i++) {
        const u = edges[i][0];
        const v = edges[i][1];
        edgeKeyToIdx.set(u < v ? u + ',' + v : v + ',' + u, i);
      }

      const edgeToFaces = new Map();
      for (let fIdx = 0; fIdx < nFaces; fIdx++) {
        const f = faces[fIdx];
        const len = f.length;
        for (let i = 0; i < len; i++) {
          const u = f[i];
          const v = f[(i + 1) % len];
          const key = u < v ? u + ',' + v : v + ',' + u;
          let arr = edgeToFaces.get(key);
          if (!arr) {
            arr = [];
            edgeToFaces.set(key, arr);
          }
          arr.push(fIdx);
        }
      }

      // BFS spanning tree from centralFace
      const startFace = bundle.centralFace || 0;
      const visited = new Uint8Array(nFaces);
      visited[startFace] = 1;
      const queue = [startFace];
      let qHead = 0;
      const bfsSteps = new Int32Array(nFaces * 5);
      let stepCount = 0;

      while (qHead < queue.length) {
        const currF = queue[qHead++];
        const f = faces[currF];
        const len = f.length;
        for (let i = 0; i < len; i++) {
          const v1 = f[i];
          const v2 = f[(i + 1) % len];
          const key = v1 < v2 ? v1 + ',' + v2 : v2 + ',' + v1;
          const nbs = edgeToFaces.get(key);
          if (!nbs) continue;
          for (let k = 0; k < nbs.length; k++) {
            const nextF = nbs[k];
            if (nextF !== currF && !visited[nextF]) {
              visited[nextF] = 1;
              const eIdx = edgeKeyToIdx.has(key) ? edgeKeyToIdx.get(key) : -1;
              const base = stepCount * 5;
              bfsSteps[base] = currF;
              bfsSteps[base + 1] = nextF;
              bfsSteps[base + 2] = v1;
              bfsSteps[base + 3] = v2;
              bfsSteps[base + 4] = eIdx;
              stepCount++;
              queue.push(nextF);
            }
          }
        }
      }

      // Reusable typed buffers for zero-GC folding
      bundle._bfsSteps = bfsSteps.subarray(0, stepCount * 5);
      bundle._bfsCount = stepCount;
      bundle._faceMats = new Float64Array(nFaces * 12); // row-major 3x3 + tx,ty,tz
      bundle._effAngles = new Float32Array(nEdges);
      bundle._vx = new Float64Array(nVerts);
      bundle._vy = new Float64Array(nVerts);
      bundle._vz = new Float64Array(nVerts);
      bundle._vc = new Uint16Array(nVerts);
      bundle._pts = new Float32Array(nVerts * 3);
      bundle._projX = new Float32Array(nVerts);
      bundle._projY = new Float32Array(nVerts);
      bundle._camX = new Float32Array(nVerts);
      bundle._camY = new Float32Array(nVerts);
      bundle._camZ = new Float32Array(nVerts);
      bundle._faceOrder = new Int32Array(nFaces);
      bundle._faceDepth = new Float32Array(nFaces);
      bundle._uprightQuat = quatNormalize(bundle.uprightQuat || [0, 0, 0, 1]);

      // Group edges by assignment for fast batched crease drawing
      const borderEdges = [];
      const mountainEdges = [];
      const valleyEdges = [];
      const assigns = bundle.assignments || '';
      const shaping = bundle.shapingAngles || [];
      for (let i = 0; i < nEdges; i++) {
        const ch = assigns[i];
        if (ch === 'B') {
          borderEdges.push(edges[i][0], edges[i][1]);
        } else if (ch === 'M' || (ch !== 'V' && (shaping[i] || 0) < -1)) {
          mountainEdges.push(edges[i][0], edges[i][1]);
        } else if (ch === 'V' || (shaping[i] || 0) > 1) {
          valleyEdges.push(edges[i][0], edges[i][1]);
        }
      }
      bundle._borderEdges = new Int32Array(borderEdges);
      bundle._mountainEdges = new Int32Array(mountainEdges);
      bundle._valleyEdges = new Int32Array(valleyEdges);
      bundle._prepared = true;
      return bundle;
    },

    async loadModel(idx) {
      await this.fetchCatalog();
      const entry = this.catalog[idx];
      if (!entry) return;
      const slug = entry.slug;
      if (this.cache.has(slug) || this.loadingSlugs.has(slug)) return;
      this.loadingSlugs.add(slug);
      try {
        const res = await fetch(ORIGAMI_BASE + slug + '/bundle.json');
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        this.prepareBundle(data);
        this.cache.set(slug, data);
        this.errorMsg = '';
        // Preload next model quietly
        const nextIdx = (idx + 1) % this.catalog.length;
        const nextSlug = this.catalog[nextIdx].slug;
        if (!this.cache.has(nextSlug) && !this.loadingSlugs.has(nextSlug)) {
          this.loadModel(nextIdx);
        }
      } catch (err) {
        this.errorMsg = 'offline';
      } finally {
        this.loadingSlugs.delete(slug);
      }
    },

    computeEffectiveAngles(bundle, pct) {
      const out = bundle._effAngles;
      const n = bundle.edges.length;
      const shaping = bundle.shapingAngles;
      const solving = bundle.solvingAngles;
      const stage = bundle.edgeStage;

      if (!stage || !solving) {
        const f = pct / 100.0;
        for (let i = 0; i < n; i++) out[i] = shaping[i] * f;
        return out;
      }

      if (pct <= 50.0) {
        // Stage 1 (0 -> 50%): fold to flat uniaxial box-pleated base
        const t = Math.max(0, Math.min(1, pct / 50.0));
        for (let i = 0; i < n; i++) {
          const target = solving[i];
          if (t >= 1.0) {
            out[i] = target;
          } else {
            const s = target > 0 ? 1 : target < 0 ? -1 : 0;
            const cur = 180.0 * s * t;
            out[i] = s > 0 ? Math.min(cur, target) : s < 0 ? Math.max(cur, target) : 0;
          }
        }
      } else {
        // Stage 2 (50 -> 100%): sculpt base into 3D form
        const t = Math.max(0, Math.min(1, (pct - 50.0) / 50.0));
        for (let i = 0; i < n; i++) {
          if (stage[i] === 1) {
            out[i] = solving[i];
          } else if (t >= 1.0) {
            out[i] = shaping[i];
          } else {
            const target = shaping[i];
            const s = target > 0 ? 1 : target < 0 ? -1 : 0;
            const cur = 180.0 * s * t;
            out[i] = s > 0 ? Math.min(cur, target) : s < 0 ? Math.max(cur, target) : 0;
          }
        }
      }
      return out;
    },

    solveFold(bundle, pct) {
      const eff = this.computeEffectiveAngles(bundle, pct);
      const { vertices2d, faces, _bfsSteps: steps, _bfsCount: stepCount, _faceMats: M } = bundle;
      const nFaces = faces.length;
      const nVerts = vertices2d.length;
      const startFace = bundle.centralFace || 0;

      // Initialize centralFace matrix to identity
      const sOff = startFace * 12;
      M[sOff] = 1; M[sOff + 1] = 0; M[sOff + 2] = 0; M[sOff + 3] = 0;
      M[sOff + 4] = 0; M[sOff + 5] = 1; M[sOff + 6] = 0; M[sOff + 7] = 0;
      M[sOff + 8] = 0; M[sOff + 9] = 0; M[sOff + 10] = 1; M[sOff + 11] = 0;

      const deg2rad = Math.PI / 180.0;

      for (let s = 0; s < stepCount; s++) {
        const b = s * 5;
        const pF = steps[b];
        const cF = steps[b + 1];
        const v1 = steps[b + 2];
        const v2 = steps[b + 3];
        const eIdx = steps[b + 4];
        const pOff = pF * 12;
        const cOff = cF * 12;

        const deg = eIdx >= 0 ? eff[eIdx] : 0;
        if (Math.abs(deg) < 1e-5) {
          for (let k = 0; k < 12; k++) M[cOff + k] = M[pOff + k];
          continue;
        }

        // Transform shared edge endpoints by parent matrix
        const l1x = vertices2d[v1][0], l1y = vertices2d[v1][1];
        const l2x = vertices2d[v2][0], l2y = vertices2d[v2][1];

        const pm00 = M[pOff], pm01 = M[pOff + 1], pm02 = M[pOff + 2], ptx = M[pOff + 3];
        const pm10 = M[pOff + 4], pm11 = M[pOff + 5], pm12 = M[pOff + 6], pty = M[pOff + 7];
        const pm20 = M[pOff + 8], pm21 = M[pOff + 9], pm22 = M[pOff + 10], ptz = M[pOff + 11];

        const p1x = pm00 * l1x + pm01 * l1y + ptx;
        const p1y = pm10 * l1x + pm11 * l1y + pty;
        const p1z = pm20 * l1x + pm21 * l1y + ptz;

        const p2x = pm00 * l2x + pm01 * l2y + ptx;
        const p2y = pm10 * l2x + pm11 * l2y + pty;
        const p2z = pm20 * l2x + pm21 * l2y + ptz;

        let ax = p2x - p1x, ay = p2y - p1y, az = p2z - p1z;
        const alen = Math.hypot(ax, ay, az) || 1;
        ax /= alen; ay /= alen; az /= alen;

        // Rodrigues rotation matrix R around axis (ax,ay,az) by theta = deg * deg2rad
        const theta = deg * deg2rad;
        const c = Math.cos(theta);
        const sn = Math.sin(theta);
        const t = 1 - c;

        const r00 = t * ax * ax + c;
        const r01 = t * ax * ay - sn * az;
        const r02 = t * ax * az + sn * ay;
        const r10 = t * ax * ay + sn * az;
        const r11 = t * ay * ay + c;
        const r12 = t * ay * az - sn * ax;
        const r20 = t * ax * az - sn * ay;
        const r21 = t * ay * az + sn * ax;
        const r22 = t * az * az + c;

        // Child transform = T(p1) * R * T(-p1) * Parent
        M[cOff] = r00 * pm00 + r01 * pm10 + r02 * pm20;
        M[cOff + 1] = r00 * pm01 + r01 * pm11 + r02 * pm21;
        M[cOff + 2] = r00 * pm02 + r01 * pm12 + r02 * pm22;

        M[cOff + 4] = r10 * pm00 + r11 * pm10 + r12 * pm20;
        M[cOff + 5] = r10 * pm01 + r11 * pm11 + r12 * pm21;
        M[cOff + 6] = r10 * pm02 + r11 * pm12 + r12 * pm22;

        M[cOff + 8] = r20 * pm00 + r21 * pm10 + r22 * pm20;
        M[cOff + 9] = r20 * pm01 + r21 * pm11 + r22 * pm21;
        M[cOff + 10] = r20 * pm02 + r21 * pm12 + r22 * pm22;

        const dx = ptx - p1x, dy = pty - p1y, dz = ptz - p1z;
        M[cOff + 3] = r00 * dx + r01 * dy + r02 * dz + p1x;
        M[cOff + 7] = r10 * dx + r11 * dy + r12 * dz + p1y;
        M[cOff + 11] = r20 * dx + r21 * dy + r22 * dz + p1z;
      }

      // Average 3D vertex positions across incident faces
      const vx = bundle._vx, vy = bundle._vy, vz = bundle._vz, vc = bundle._vc;
      vx.fill(0); vy.fill(0); vz.fill(0); vc.fill(0);

      for (let fIdx = 0; fIdx < nFaces; fIdx++) {
        const fOff = fIdx * 12;
        const m00 = M[fOff], m01 = M[fOff + 1], tx = M[fOff + 3];
        const m10 = M[fOff + 4], m11 = M[fOff + 5], ty = M[fOff + 7];
        const m20 = M[fOff + 8], m21 = M[fOff + 9], tz = M[fOff + 11];
        const f = faces[fIdx];
        for (let i = 0; i < f.length; i++) {
          const vid = f[i];
          const lx = vertices2d[vid][0];
          const ly = vertices2d[vid][1];
          vx[vid] += m00 * lx + m01 * ly + tx;
          vy[vid] += m10 * lx + m11 * ly + ty;
          vz[vid] += m20 * lx + m21 * ly + tz;
          vc[vid] += 1;
        }
      }

      let cx = 0, cy = 0, cz = 0;
      for (let i = 0; i < nVerts; i++) {
        if (vc[i] > 0) {
          vx[i] /= vc[i];
          vy[i] /= vc[i];
          vz[i] /= vc[i];
        } else {
          vx[i] = vertices2d[i][0];
          vy[i] = vertices2d[i][1];
          vz[i] = 0;
        }
        cx += vx[i]; cy += vy[i]; cz += vz[i];
      }
      cx /= nVerts || 1; cy /= nVerts || 1; cz /= nVerts || 1;

      // Smooth SO(3) slerp from flat sheet to upright hero pose
      const tRaw = Math.max(0, Math.min(1, pct / 100.0));
      const tSmooth = tRaw * tRaw * (3 - 2 * tRaw);
      const q = quatSlerp(Q_FLAT, bundle._uprightQuat, tSmooth);
      const R = quatToMat3(q);

      const pts = bundle._pts;
      let minY = Infinity, maxY = -Infinity, maxR2 = 0.04;
      for (let i = 0; i < nVerts; i++) {
        const dx = vx[i] - cx, dy = vy[i] - cy, dz = vz[i] - cz;
        const rx = R[0] * dx + R[1] * dy + R[2] * dz;
        const ry = R[3] * dx + R[4] * dy + R[5] * dz;
        const rz = R[6] * dx + R[7] * dy + R[8] * dz;
        pts[i * 3] = rx;
        pts[i * 3 + 1] = ry;
        pts[i * 3 + 2] = rz;
        if (ry < minY) minY = ry;
      }

      const liftY = -minY;
      for (let i = 0; i < nVerts; i++) {
        const py = pts[i * 3 + 1] + liftY;
        pts[i * 3 + 1] = py;
        if (py > maxY) maxY = py;
        const px = pts[i * 3], pz = pts[i * 3 + 2];
        const r2 = px * px + pz * pz;
        if (r2 > maxR2) maxR2 = r2;
      }

      this.modelCenterY = maxY * 0.48;
      this.modelRadius = Math.max(Math.sqrt(maxR2), maxY * 0.58, 0.2);
      this.solvedPts = pts;
      this.lastSolvedPct = pct;
      this.lastSolvedSlug = bundle.slug;
    },

    init() {
      this.cycleTime = 0;
      this.foldPct = 0;
      this.yawOffset = 0;
      this.pitchOffset = 0;
      this.targetYaw = 0;
      this.targetPitch = 0;
      this.loadModel(this.modelIdx);
    },

    update(dt) {
      this.cycleTime = (this.cycleTime + dt) % 16.5;
      const u = this.cycleTime / 16.5;

      // Smooth 2-stage fold/unfold choreography
      let pct = 0;
      if (u < 0.10) {
        pct = 0;
      } else if (u < 0.37) {
        const s = (u - 0.10) / 0.27;
        pct = 50 * (s * s * (3 - 2 * s));
      } else if (u < 0.64) {
        const s = (u - 0.37) / 0.27;
        pct = 50 + 50 * (s * s * (3 - 2 * s));
      } else if (u < 0.85) {
        pct = 100;
      } else {
        const s = (u - 0.85) / 0.15;
        pct = 100 * (1 - s * s * (3 - 2 * s));
      }
      this.foldPct = pct;
      this.autoOrbit += dt * 0.24;

      if (!pointer.down && pointer.inside) {
        this.targetYaw = pointer.nx * 0.55;
        this.targetPitch = pointer.ny * 0.28;
      }
      this.yawOffset += (this.targetYaw - this.yawOffset) * Math.min(1, dt * 6);
      this.pitchOffset += (this.targetPitch - this.pitchOffset) * Math.min(1, dt * 6);
    },

    render() {
      const p = palette();
      const stage = getStageRect();
      const entry = this.catalog[this.modelIdx];
      const bundle = entry ? this.cache.get(entry.slug) : null;

      if (!bundle) {
        ctx.save();
        const sz = Math.min(stage.w, stage.h) * 0.42;
        ctx.strokeStyle = `rgba(${p.inkRgb}, 0.18)`;
        ctx.lineWidth = 1;
        ctx.strokeRect(stage.cx - sz / 2, stage.cy - sz / 2, sz, sz);
        ctx.beginPath();
        ctx.moveTo(stage.cx - sz / 2, stage.cy - sz / 2);
        ctx.lineTo(stage.cx + sz / 2, stage.cy + sz / 2);
        ctx.moveTo(stage.cx + sz / 2, stage.cy - sz / 2);
        ctx.lineTo(stage.cx - sz / 2, stage.cy + sz / 2);
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.26)`;
        ctx.stroke();
        ctx.restore();

        const label = entry ? entry.title : 'model';
        setStatus(
          `origami · ${this.modelIdx + 1}/${this.catalog.length} ${label} · ${this.errorMsg || 'loading mesh…'}`
        );
        return;
      }

      if (
        this.lastSolvedSlug !== bundle.slug ||
        Math.abs(this.foldPct - this.lastSolvedPct) > 0.06
      ) {
        this.solveFold(bundle, this.foldPct);
      }

      const pts = this.solvedPts;
      const nVerts = bundle.vertices2d.length;
      const faces = bundle.faces;
      const nFaces = faces.length;
      const projX = bundle._projX;
      const projY = bundle._projY;
      const camX = bundle._camX;
      const camY = bundle._camY;
      const camZ = bundle._camZ;

      // Camera spherical coordinates
      const baseAz = ((bundle.cameraAzimuthDeg || -38) * Math.PI) / 180;
      const baseEl = ((bundle.cameraElevationDeg || 20) * Math.PI) / 180;
      const flatBoostEl = (1 - Math.min(1, this.foldPct / 35)) * 0.46;
      const yaw = baseAz + this.autoOrbit + this.yawOffset;
      const pitch = Math.max(-0.55, Math.min(1.25, baseEl + flatBoostEl + this.pitchOffset));

      const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
      const cpitch = Math.cos(pitch), spitch = Math.sin(pitch);

      const camDist = this.modelRadius * 3.45;
      const fovScale = Math.min(stage.w, stage.h) * (stage.compact ? 1.18 : 1.34);

      for (let i = 0; i < nVerts; i++) {
        const x = pts[i * 3];
        const y = pts[i * 3 + 1] - this.modelCenterY;
        const z = pts[i * 3 + 2];

        const rx = x * cyaw - z * syaw;
        const rz1 = x * syaw + z * cyaw;
        const ry = y * cpitch - rz1 * spitch;
        const rz = y * spitch + rz1 * cpitch;

        camX[i] = rx;
        camY[i] = ry;
        camZ[i] = rz;

        const depth = camDist - rz;
        const invD = fovScale / Math.max(0.25, depth);
        projX[i] = stage.cx + rx * invD;
        projY[i] = stage.cy - ry * invD;
      }

      const faceOrder = bundle._faceOrder;
      const faceDepth = bundle._faceDepth;
      for (let fIdx = 0; fIdx < nFaces; fIdx++) {
        faceOrder[fIdx] = fIdx;
        const f = faces[fIdx];
        let zSum = 0;
        for (let k = 0; k < f.length; k++) zSum += camZ[f[k]];
        faceDepth[fIdx] = zSum / f.length;
      }
      faceOrder.sort((a, b) => faceDepth[a] - faceDepth[b]);

      // Two-tone kami paper shading (terracotta/ivory in light, obsidian-ochre/charcoal in dark)
      const lx = 0.42, ly = 0.68, lz = 0.60;
      const dark = isDark();
      const frontTone = dark ? [62, 58, 50] : [245, 241, 234];
      const backTone = dark ? [102, 82, 34] : [192, 118, 92];
      const foldBlend = Math.min(1, this.foldPct / 45);

      ctx.save();
      if (stage.compact) ctx.globalAlpha = 0.88;

      for (let o = 0; o < nFaces; o++) {
        const fIdx = faceOrder[o];
        const f = faces[fIdx];
        const len = f.length;
        if (len < 3) continue;

        const i0 = f[0], i1 = f[1], i2 = f[2];
        const x0 = projX[i0], y0 = projY[i0];
        const x1 = projX[i1], y1 = projY[i1];
        const x2 = projX[i2], y2 = projY[i2];

        const cross2d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
        if (Math.abs(cross2d) < 0.08) continue;

        // True 3D face normal in camera world coordinates
        const ax = camX[i1] - camX[i0], ay = camY[i1] - camY[i0], az = camZ[i1] - camZ[i0];
        const bx = camX[i2] - camX[i0], by = camY[i2] - camY[i0], bz = camZ[i2] - camZ[i0];
        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        const nlen = Math.hypot(nx, ny, nz) || 1;
        nx /= nlen; ny /= nlen; nz /= nlen;

        // Orient normal toward camera (+Z in camera coords)
        const frontFacing = nz >= 0;
        if (!frontFacing) {
          nx = -nx; ny = -ny; nz = -nz;
        }

        const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz);
        const shade = dark ? 0.48 + ndotl * 0.68 : 0.68 + ndotl * 0.36;
        // Gently blend into warm two-tone kami paper as model rises into 3D
        const baseC = frontFacing
          ? frontTone
          : [
              frontTone[0] + (backTone[0] - frontTone[0]) * (0.28 + 0.72 * foldBlend),
              frontTone[1] + (backTone[1] - frontTone[1]) * (0.28 + 0.72 * foldBlend),
              frontTone[2] + (backTone[2] - frontTone[2]) * (0.28 + 0.72 * foldBlend),
            ];
        const r = Math.min(255, Math.round(baseC[0] * shade));
        const g = Math.min(255, Math.round(baseC[1] * shade));
        const b = Math.min(255, Math.round(baseC[2] * shade));

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        for (let k = 1; k < len; k++) {
          ctx.lineTo(projX[f[k]], projY[f[k]]);
        }
        ctx.closePath();
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fill();
        ctx.strokeStyle = dark
          ? `rgba(206, 205, 195, ${(0.10 + (1 - ndotl) * 0.14).toFixed(2)})`
          : `rgba(36, 35, 34, ${(0.12 + (1 - ndotl) * 0.16).toFixed(2)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Architectural crease pattern overlay on flat/early fold (fades cleanly so 3D form has zero X-ray bleed)
      const cpAlpha = Math.max(0, 1 - this.foldPct / 38);
      if (cpAlpha > 0.02) {
        const drawEdgeBatch = (arr, color, width) => {
          if (arr.length === 0) return;
          ctx.beginPath();
          for (let i = 0; i < arr.length; i += 2) {
            const u = arr[i], v = arr[i + 1];
            ctx.moveTo(projX[u], projY[u]);
            ctx.lineTo(projX[v], projY[v]);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.stroke();
        };

        drawEdgeBatch(
          bundle._mountainEdges,
          `rgba(${p.accentRgb}, ${(0.45 * cpAlpha).toFixed(3)})`,
          0.8
        );
        drawEdgeBatch(
          bundle._valleyEdges,
          `rgba(${p.inkRgb}, ${(0.28 * cpAlpha).toFixed(3)})`,
          0.65
        );
        drawEdgeBatch(
          bundle._borderEdges,
          `rgba(${p.inkRgb}, ${(0.68 * cpAlpha).toFixed(3)})`,
          1.15
        );
      }

      ctx.restore();

      const stageLabel =
        this.foldPct < 2
          ? 'crease pattern'
          : this.foldPct <= 50
            ? 'stage 1 · base collapse'
            : this.foldPct < 99
              ? 'stage 2 · 3D sculpting'
              : '3D sculpted';
      const grid = entry.gridSize ? ` · ${entry.gridSize}×${entry.gridSize}` : '';
      setStatus(
        `<a href="https://www.tomzahavy.com/origami-design/" target="_blank" rel="noopener noreferrer">origami ↗</a> · <span class="status-accent">${this.modelIdx + 1}/${this.catalog.length}</span> ${entry.title}${grid} · ${stageLabel} · ${Math.round(this.foldPct)}%`
      );
    },

    onDrag(dx, dy) {
      this.targetYaw += dx * 0.0085;
      this.targetPitch = Math.max(-0.65, Math.min(1.0, this.targetPitch + dy * 0.0065));
    },

    onClick() {
      this.modelIdx = (this.modelIdx + 1) % this.catalog.length;
      this.cycleTime = 0;
      this.foldPct = 0;
      this.lastSolvedPct = -1;
      this.loadModel(this.modelIdx);
    },
  };

  /* ========================================================================
     MODE 3: BB(6) — Real 6-State Busy Beaver Cryptids (arXiv:2610.22603)
     Rendered left-to-right as live space-time tape ribbons with terracotta head tracking
     ======================================================================== */

  const BB6_CRYPTIDS = [
    '1RB0LF_1LC1RA_0RE0RD_---1LE_1LF1RC_1LC1LA',
    '1RB1LA_1LC0RE_1LF1LD_1RE0LC_1LB1RA_---0LA',
    '1RB0RB_1LB0LC_1RD1LC_1RE0RA_0RF1RA_---1LB',
    '1RB1RF_0LC0RF_1RD1LC_---0LE_0RC1LF_1RA0LE',
  ];

  function parseTM(tnf) {
    return tnf.split('_').map((block) =>
      [0, 3].map((off) => {
        const s = block.slice(off, off + 3);
        if (s === '---') return null;
        return {
          write: s[0] === '1' ? 1 : 0,
          dir: s[1] === 'R' ? 1 : -1,
          next: s.charCodeAt(2) - 65,
        };
      })
    );
  }

  const bb6Mode = {
    machineIdx: 0,
    table: null,
    tape: new Map(),
    head: 0,
    state: 0,
    step: 0,
    halted: false,
    minP: -6,
    maxP: 6,
    viewMinP: -10,
    viewMaxP: 10,
    columns: [], // array of { ones: Int16Array, head, state, step }
    stepAccum: 0,
    maxCols: 340,

    init(idx) {
      if (typeof idx === 'number') {
        this.machineIdx = ((idx % BB6_CRYPTIDS.length) + BB6_CRYPTIDS.length) % BB6_CRYPTIDS.length;
      }
      this.table = parseTM(BB6_CRYPTIDS[this.machineIdx]);
      this.tape = new Map();
      this.head = 0;
      this.state = 0;
      this.step = 0;
      this.halted = false;
      this.minP = -6;
      this.maxP = 6;
      this.viewMinP = -12;
      this.viewMaxP = 12;
      this.columns = [];
      this.stepAccum = 0;

      // Seed initial 28 columns so the ribbon is immediately alive on switch
      for (let i = 0; i < 28; i++) {
        this.advanceColumn(2);
      }
    },

    advanceColumn(stepsPerCol) {
      if (this.halted) return;
      for (let k = 0; k < stepsPerCol; k++) {
        const sym = this.tape.get(this.head) || 0;
        const tr = this.table[this.state][sym];
        if (!tr) {
          this.halted = true;
          break;
        }
        if (tr.write) {
          this.tape.set(this.head, 1);
        } else {
          this.tape.delete(this.head);
        }
        this.head += tr.dir;
        this.state = tr.next;
        this.step += 1;
        if (this.head < this.minP) this.minP = this.head;
        if (this.head > this.maxP) this.maxP = this.head;
      }

      const ones = new Int16Array(this.tape.size);
      let j = 0;
      for (const pos of this.tape.keys()) {
        ones[j++] = pos;
      }
      this.columns.push({
        ones,
        head: this.head,
        state: this.state,
        step: this.step,
      });

      const stage = getStageRect();
      this.maxCols = Math.max(140, Math.floor((stage.w - 48) / 2.6));
      if (this.columns.length > this.maxCols) {
        this.columns.splice(0, this.columns.length - this.maxCols);
      }
    },

    update(dt) {
      // Smooth ~45 columns/second at 3 TM steps per column for luminous space-time geometry
      this.stepAccum += dt * 44;
      const stepsPerCol = this.step < 240 ? 2 : this.step < 1400 ? 4 : 6;
      while (this.stepAccum >= 1) {
        this.stepAccum -= 1;
        this.advanceColumn(stepsPerCol);
      }

      // Smooth vertical camera bounds around active tape span
      const targetMin = this.minP - 5;
      const targetMax = this.maxP + 5;
      this.viewMinP += (targetMin - this.viewMinP) * Math.min(1, dt * 4);
      this.viewMaxP += (targetMax - this.viewMaxP) * Math.min(1, dt * 4);
    },

    render() {
      const p = palette();
      const stage = getStageRect();
      const padL = stage.compact ? 14 : 24;
      const padR = stage.compact ? 26 : 44;
      const padV = stage.compact ? 24 : 38;
      const plotX = stage.x + padL;
      const plotY = stage.y + padV;
      const plotW = Math.max(120, stage.w - padL - padR);
      const plotH = Math.max(120, stage.h - padV * 2);

      const cols = this.columns;
      const colW = plotW / Math.max(1, this.maxCols);
      const spanP = Math.max(12, this.viewMaxP - this.viewMinP);
      const cellH = Math.max(1.5, Math.min(7.5, plotH / spanP));

      const posToY = (pos) => plotY + ((pos - this.viewMinP) / spanP) * plotH;

      ctx.save();
      if (stage.compact) ctx.globalAlpha = 0.8;

      // Subtle origin tape axis (p = 0) and top/bottom hairline rules
      const y0 = posToY(0);
      ctx.strokeStyle = `rgba(${p.inkRgb}, 0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plotX, plotY);
      ctx.lineTo(plotX + plotW, plotY);
      ctx.moveTo(plotX, plotY + plotH);
      ctx.lineTo(plotX + plotW, plotY + plotH);
      ctx.stroke();

      if (y0 > plotY && y0 < plotY + plotH) {
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = `rgba(${p.inkRgb}, 0.12)`;
        ctx.beginPath();
        ctx.moveTo(plotX, y0);
        ctx.lineTo(plotX + plotW, y0);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Render space-time 1-cells left-to-right
      const nCols = cols.length;
      const rectW = Math.max(1.6, colW + 0.35);
      const rectH = Math.max(1.4, cellH * 0.82);

      for (let i = 0; i < nCols; i++) {
        const col = cols[i];
        const x = plotX + i * colW;
        const fade = i < 18 ? i / 18 : 1;
        const ones = col.ones;
        ctx.fillStyle = `rgba(${p.inkRgb}, ${(0.22 + 0.44 * fade).toFixed(3)})`;
        for (let j = 0; j < ones.length; j++) {
          const y = posToY(ones[j]) - rectH * 0.5;
          if (y >= plotY - 2 && y <= plotY + plotH + 2) {
            ctx.fillRect(x, y, rectW, rectH);
          }
        }
      }

      // Terracotta head trajectory ribbon
      if (nCols > 1) {
        ctx.beginPath();
        for (let i = 0; i < nCols; i++) {
          const x = plotX + i * colW + colW * 0.5;
          const y = posToY(cols[i].head);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.88)`;
        ctx.lineWidth = 1.65;
        ctx.stroke();

        // Active frontier head cursor + state tag
        const last = cols[nCols - 1];
        const hx = plotX + (nCols - 1) * colW + colW * 0.5;
        const hy = posToY(last.head);

        ctx.beginPath();
        ctx.arc(hx, hy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.accentRgb}, 0.18)`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(hx, hy, 3.1, 0, Math.PI * 2);
        ctx.fillStyle = p.accent;
        ctx.fill();

        const stChar = String.fromCharCode(65 + last.state);
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = p.accent;
        ctx.fillText(stChar, hx + 8, hy + 3.5);
      }

      // Subtle TNF header above ribbon
      ctx.font = '400 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = `rgba(${p.mutedRgb}, 0.62)`;
      ctx.fillText(
        `cryptid ${this.machineIdx + 1}/${BB6_CRYPTIDS.length} · ${BB6_CRYPTIDS[this.machineIdx]}`,
        plotX,
        plotY - 12
      );

      ctx.restore();

      const stChar = String.fromCharCode(65 + this.state);
      setStatus(
        `bb(6) · <span class="status-accent">${this.machineIdx + 1}/${BB6_CRYPTIDS.length}</span> · ${BB6_CRYPTIDS[this.machineIdx]} · step ${this.step.toLocaleString()} · q=${stChar}`
      );
    },

    onClick() {
      this.init(this.machineIdx + 1);
    },
  };

  /* ========================================================================
     MODE 4: ATARI — 3 Self-Playing RL Environments (Breakout, Pong, Space Invaders)
     Minimalist white/charcoal/terracotta aesthetic + policy lookahead ray + V(s) sparkline
     ======================================================================== */

  const ATARI_GAMES = ['Breakout', 'Pong', 'Space Invaders'];

  const atariMode = {
    gameIdx: 0,
    score: 0,
    vVal: 0.5,
    vHist: [],
    maxVHist: 110,
    t: 0,

    // Breakout state (normalized arena 0..1 x 0..1)
    bo: {
      px: 0.5,
      pw: 0.19,
      bx: 0.5,
      by: 0.72,
      vx: 0.42,
      vy: -0.58,
      bricks: [],
      particles: [],
      targetX: 0.5,
      ray: [],
    },

    // Pong state
    pong: {
      ly: 0.5,
      ry: 0.5,
      ph: 0.19,
      bx: 0.5,
      by: 0.5,
      vx: 0.54,
      vy: 0.28,
      scoreL: 0,
      scoreR: 0,
      targetY: 0.5,
      ray: [],
    },

    // Space Invaders state
    si: {
      px: 0.5,
      invaders: [],
      invDir: 1,
      invSpeed: 0.11,
      bullets: [],
      enemyBullets: [],
      fireCd: 0,
      enemyCd: 0.5,
      targetX: 0.5,
      targetY: 0.25,
      shields: [0.22, 0.5, 0.78],
    },

    init(idx) {
      if (typeof idx === 'number') {
        this.gameIdx = ((idx % ATARI_GAMES.length) + ATARI_GAMES.length) % ATARI_GAMES.length;
      }
      this.score = 0;
      this.vVal = 0.5;
      this.vHist = new Array(this.maxVHist).fill(0.5);
      this.t = 0;

      if (this.gameIdx === 0) this.initBreakout();
      else if (this.gameIdx === 1) this.initPong();
      else this.initSpaceInvaders();
    },

    initBreakout() {
      const b = this.bo;
      b.px = 0.5;
      b.bx = 0.48;
      b.by = 0.74;
      b.vx = 0.36 * (Math.random() < 0.5 ? 1 : -1);
      b.vy = -0.58;
      b.particles = [];
      b.bricks = [];
      const rows = 5, cols = 10;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          b.bricks.push({ r, c, alive: true });
        }
      }
    },

    initPong() {
      const g = this.pong;
      g.ly = 0.5;
      g.ry = 0.5;
      g.bx = 0.5;
      g.by = 0.5;
      g.vx = 0.56;
      g.vy = (Math.random() - 0.5) * 0.52;
      g.scoreL = 0;
      g.scoreR = 0;
    },

    initSpaceInvaders() {
      const s = this.si;
      s.px = 0.5;
      s.invaders = [];
      s.invDir = 1;
      s.bullets = [];
      s.enemyBullets = [];
      s.fireCd = 0.1;
      s.enemyCd = 0.6;
      const rows = 4, cols = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          s.invaders.push({
            x: 0.16 + c * 0.095,
            y: 0.13 + r * 0.085,
            r,
            alive: true,
          });
        }
      }
    },

    pushV(targetV, dt) {
      const clamped = Math.max(-0.95, Math.min(0.98, targetV));
      this.vVal += (clamped - this.vVal) * Math.min(1, dt * 5.5);
      this.vHist.push(this.vVal);
      if (this.vHist.length > this.maxVHist) this.vHist.shift();
    },

    updateBreakout(dt) {
      const b = this.bo;
      b.bx += b.vx * dt;
      b.by += b.vy * dt;

      if (b.bx < 0.025) { b.bx = 0.025; b.vx = Math.abs(b.vx); }
      if (b.bx > 0.975) { b.bx = 0.975; b.vx = -Math.abs(b.vx); }
      if (b.by < 0.03) { b.by = 0.03; b.vy = Math.abs(b.vy); }

      // Brick collisions
      const rows = 5, cols = 10;
      const bw = 0.88 / cols, bh = 0.044;
      const startX = 0.06, startY = 0.11;
      let aliveCount = 0;

      for (const br of b.bricks) {
        if (!br.alive) continue;
        aliveCount++;
        const x0 = startX + br.c * bw + 0.004;
        const y0 = startY + br.r * (bh + 0.012);
        const x1 = x0 + bw - 0.008;
        const y1 = y0 + bh;
        if (b.bx >= x0 - 0.015 && b.bx <= x1 + 0.015 && b.by >= y0 - 0.015 && b.by <= y1 + 0.015) {
          br.alive = false;
          b.vy = -b.vy;
          this.score += (rows - br.r) * 2;
          for (let k = 0; k < 5; k++) {
            b.particles.push({
              x: (x0 + x1) * 0.5,
              y: (y0 + y1) * 0.5,
              vx: (Math.random() - 0.5) * 0.45,
              vy: (Math.random() - 0.5) * 0.45,
              life: 1,
            });
          }
          break;
        }
      }

      if (aliveCount === 0) {
        this.initBreakout();
        return;
      }

      // Compute analytical policy lookahead ray to paddle plane (y = 0.90)
      const ray = [{ x: b.bx, y: b.by }];
      let sx = b.bx, sy = b.by, svx = b.vx, svy = b.vy;
      let targetX = b.bx;
      if (svy > 0) {
        let bounces = 0;
        while (sy < 0.89 && bounces < 3) {
          const tPad = (0.89 - sy) / svy;
          const tWall = svx > 0 ? (0.975 - sx) / svx : (0.025 - sx) / svx;
          if (tWall > 0 && tWall < tPad) {
            sx += svx * tWall;
            sy += svy * tWall;
            svx = -svx;
            ray.push({ x: sx, y: sy });
            bounces++;
          } else {
            sx += svx * tPad;
            sy = 0.89;
            ray.push({ x: sx, y: sy });
            break;
          }
        }
        targetX = sx;
      } else {
        // Ascending: subtle lookahead preview
        const tTop = Math.min(0.28, (sy - 0.04) / Math.abs(svy));
        ray.push({ x: Math.max(0.03, Math.min(0.97, sx + svx * tTop)), y: sy + svy * tTop });
        targetX = 0.5 + (b.bx - 0.5) * 0.45;
      }
      b.ray = ray;
      b.targetX = targetX;

      // Autonomous RL policy moves paddle toward intercept with slight aiming offset
      const aimOffset = Math.sin(this.t * 1.7) * 0.04;
      const desired = Math.max(b.pw * 0.5 + 0.02, Math.min(0.98 - b.pw * 0.5, targetX + aimOffset));
      const diff = desired - b.px;
      b.px += Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.95);

      // Paddle bounce
      if (b.vy > 0 && b.by >= 0.885 && b.by <= 0.92 && Math.abs(b.bx - b.px) <= b.pw * 0.56) {
        const rel = (b.bx - b.px) / (b.pw * 0.5);
        b.vy = -Math.abs(b.vy);
        b.vx = Math.max(-0.72, Math.min(0.72, rel * 0.62));
        b.by = 0.885;
      } else if (b.by > 0.99) {
        b.bx = b.px;
        b.by = 0.78;
        b.vy = -0.58;
        b.vx = 0.34 * (Math.random() < 0.5 ? 1 : -1);
      }

      for (let i = b.particles.length - 1; i >= 0; i--) {
        const pt = b.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt * 2.6;
        if (pt.life <= 0) b.particles.splice(i, 1);
      }

      const alignment = 1 - Math.min(1, Math.abs(b.px - targetX) * 2.5);
      const progress = 1 - aliveCount / (rows * cols);
      const vEst = 0.15 + alignment * 0.45 + (b.vy < 0 ? 0.24 : -0.05) + progress * 0.22;
      this.pushV(vEst, dt);
    },

    updatePong(dt) {
      const g = this.pong;
      g.bx += g.vx * dt;
      g.by += g.vy * dt;
      if (g.by < 0.03) { g.by = 0.03; g.vy = Math.abs(g.vy); }
      if (g.by > 0.97) { g.by = 0.97; g.vy = -Math.abs(g.vy); }

      // Policy lookahead ray for RL agent (right paddle at x = 0.93)
      const ray = [{ x: g.bx, y: g.by }];
      let targetY = 0.5;
      if (g.vx > 0) {
        let sx = g.bx, sy = g.by, svx = g.vx, svy = g.vy;
        let bounces = 0;
        while (sx < 0.92 && bounces < 3) {
          const tPad = (0.92 - sx) / svx;
          const tWall = svy > 0 ? (0.97 - sy) / svy : svy < 0 ? (0.03 - sy) / svy : 99;
          if (tWall > 0 && tWall < tPad) {
            sx += svx * tWall;
            sy += svy * tWall;
            svy = -svy;
            ray.push({ x: sx, y: sy });
            bounces++;
          } else {
            sx = 0.92;
            sy += svy * tPad;
            ray.push({ x: sx, y: sy });
            break;
          }
        }
        targetY = Math.max(0.1, Math.min(0.9, sy));
      } else {
        const tPrev = Math.min(0.32, (g.bx - 0.08) / Math.abs(g.vx));
        ray.push({ x: g.bx + g.vx * tPrev, y: Math.max(0.03, Math.min(0.97, g.by + g.vy * tPrev)) });
        targetY = 0.5 + (g.by - 0.5) * 0.35;
      }
      g.ray = ray;
      g.targetY = targetY;

      // RL agent (right) tracks predicted intercept cleanly
      const rDiff = targetY - g.ry;
      g.ry += Math.sign(rDiff) * Math.min(Math.abs(rDiff), dt * 0.92);

      // Opponent (left) tracks ball with human-like lag
      const lTarget = g.vx < 0 ? g.by + Math.sin(this.t * 2.1) * 0.045 : 0.5;
      const lDiff = lTarget - g.ly;
      g.ly += Math.sign(lDiff) * Math.min(Math.abs(lDiff), dt * 0.52);

      // Paddle collisions
      if (g.vx > 0 && g.bx >= 0.915 && g.bx <= 0.95 && Math.abs(g.by - g.ry) <= g.ph * 0.55) {
        g.vx = -Math.min(0.86, Math.abs(g.vx) * 1.04);
        g.vy = ((g.by - g.ry) / (g.ph * 0.5)) * 0.58 + (Math.random() - 0.5) * 0.08;
        g.bx = 0.915;
      } else if (g.vx < 0 && g.bx <= 0.085 && g.bx >= 0.05 && Math.abs(g.by - g.ly) <= g.ph * 0.55) {
        g.vx = Math.min(0.86, Math.abs(g.vx) * 1.03);
        g.vy = ((g.by - g.ly) / (g.ph * 0.5)) * 0.54;
        g.bx = 0.085;
      }

      if (g.bx < 0.01) {
        g.scoreR++;
        this.score = g.scoreR;
        g.bx = 0.5; g.by = 0.5;
        g.vx = -0.52; g.vy = (Math.random() - 0.5) * 0.44;
      } else if (g.bx > 0.99) {
        g.scoreL++;
        g.bx = 0.5; g.by = 0.5;
        g.vx = 0.54; g.vy = (Math.random() - 0.5) * 0.44;
      }

      const advantage = (g.vx < 0 ? 0.35 : 0.05) + (0.5 - Math.abs(g.ry - targetY)) * 0.75 + (g.bx < 0.35 && g.vx < 0 ? 0.25 : 0);
      this.pushV(advantage, dt);
    },

    updateSpaceInvaders(dt) {
      const s = this.si;
      let minX = 1, maxX = 0, alive = 0;
      for (const inv of s.invaders) {
        if (!inv.alive) continue;
        alive++;
        inv.x += s.invDir * s.invSpeed * dt;
        if (inv.x < minX) minX = inv.x;
        if (inv.x > maxX) maxX = inv.x;
      }
      if (alive === 0) {
        this.initSpaceInvaders();
        return;
      }
      if (maxX > 0.91 || minX < 0.09) {
        s.invDir = -s.invDir;
        for (const inv of s.invaders) {
          if (inv.alive) inv.y = Math.min(0.66, inv.y + 0.025);
        }
      }

      // Select lowest / nearest invader as RL lead target
      let target = null;
      let bestScore = -999;
      for (const inv of s.invaders) {
        if (!inv.alive) continue;
        const sc = inv.y * 2.2 - Math.abs(inv.x - s.px);
        if (sc > bestScore) {
          bestScore = sc;
          target = inv;
        }
      }

      // Dodge nearby incoming enemy bolts
      let dodgeX = 0;
      for (const eb of s.enemyBullets) {
        if (eb.y > 0.58 && Math.abs(eb.x - s.px) < 0.075) {
          dodgeX = eb.x > s.px ? -0.14 : 0.14;
          break;
        }
      }

      const leadTime = target ? (0.88 - target.y) / 0.95 : 0;
      const leadX = target
        ? Math.max(0.08, Math.min(0.92, target.x + s.invDir * s.invSpeed * leadTime))
        : 0.5;
      s.targetX = leadX;
      s.targetY = target ? target.y : 0.25;

      const desiredX = Math.max(0.08, Math.min(0.92, leadX + dodgeX));
      const diff = desiredX - s.px;
      s.px += Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.72);

      // Fire player laser when aligned
      s.fireCd -= dt;
      if (s.fireCd <= 0 && Math.abs(s.px - leadX) < 0.045 && s.bullets.length < 2) {
        s.bullets.push({ x: s.px, y: 0.86 });
        s.fireCd = 0.38;
      }

      // Enemy shoots periodically
      s.enemyCd -= dt;
      if (s.enemyCd <= 0) {
        const live = s.invaders.filter((i) => i.alive);
        if (live.length > 0) {
          const shooter = live[Math.floor(Math.random() * live.length)];
          s.enemyBullets.push({ x: shooter.x, y: shooter.y + 0.03 });
        }
        s.enemyCd = 0.75 + Math.random() * 0.55;
      }

      for (let i = s.bullets.length - 1; i >= 0; i--) {
        const bl = s.bullets[i];
        bl.y -= dt * 0.95;
        let hit = false;
        for (const inv of s.invaders) {
          if (inv.alive && Math.abs(bl.x - inv.x) < 0.038 && Math.abs(bl.y - inv.y) < 0.032) {
            inv.alive = false;
            hit = true;
            this.score += (4 - inv.r) * 10;
            break;
          }
        }
        if (hit || bl.y < 0.02) s.bullets.splice(i, 1);
      }

      for (let i = s.enemyBullets.length - 1; i >= 0; i--) {
        const eb = s.enemyBullets[i];
        eb.y += dt * 0.44;
        if (eb.y > 0.95) s.enemyBullets.splice(i, 1);
      }

      const cleared = 1 - alive / 32;
      const threat = dodgeX !== 0 ? -0.25 : 0.1;
      this.pushV(0.2 + cleared * 0.62 + threat, dt);
    },

    update(dt) {
      this.t += dt;
      if (this.gameIdx === 0) this.updateBreakout(dt);
      else if (this.gameIdx === 1) this.updatePong(dt);
      else this.updateSpaceInvaders(dt);
    },

    render() {
      const p = palette();
      const stage = getStageRect();

      // Arena geometry + V(s) sparkline directly below
      const sparkH = 44;
      const gap = 16;
      const availH = Math.max(150, stage.h - sparkH - gap - 36);
      const arenaW = Math.min(stage.w - 44, availH * 1.18, 460);
      const arenaH = Math.min(availH, arenaW * 0.86);
      const ax = stage.cx - arenaW * 0.5;
      const ay = stage.cy - (arenaH + gap + sparkH) * 0.5;

      const X = (u) => ax + u * arenaW;
      const Y = (v) => ay + v * arenaH;

      ctx.save();
      if (stage.compact) ctx.globalAlpha = 0.84;

      // Minimalist hairline arena frame
      ctx.strokeStyle = `rgba(${p.inkRgb}, 0.18)`;
      ctx.lineWidth = 1;
      ctx.strokeRect(ax, ay, arenaW, arenaH);

      // Subtle game title & score above frame
      ctx.font = '400 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = `rgba(${p.mutedRgb}, 0.72)`;
      ctx.textAlign = 'left';
      ctx.fillText(
        `ALE/${ATARI_GAMES[this.gameIdx].replace(/\s+/g, '')}-v5`,
        ax,
        ay - 9
      );
      ctx.textAlign = 'right';
      const scoreText =
        this.gameIdx === 1
          ? `${this.pong.scoreL} : ${this.pong.scoreR}`
          : `score ${String(this.score).padStart(3, '0')}`;
      ctx.fillText(scoreText, ax + arenaW, ay - 9);

      if (this.gameIdx === 0) {
        // ── BREAKOUT ──
        const b = this.bo;
        const rows = 5, cols = 10;
        const bw = (0.88 / cols) * arenaW;
        const bh = 0.044 * arenaH;

        for (const br of b.bricks) {
          if (!br.alive) continue;
          const bx = X(0.06 + br.c * (0.88 / cols) + 0.004);
          const by = Y(0.11 + br.r * (0.044 + 0.012));
          if (br.r === 0) {
            ctx.fillStyle = `rgba(${p.accentRgb}, 0.82)`;
          } else {
            const alpha = 0.52 - br.r * 0.08;
            ctx.fillStyle = `rgba(${p.inkRgb}, ${alpha.toFixed(2)})`;
          }
          ctx.fillRect(bx, by, bw - 3, bh);
        }

        // Policy lookahead ray
        if (b.ray.length > 1) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(X(b.ray[0].x), Y(b.ray[0].y));
          for (let i = 1; i < b.ray.length; i++) {
            ctx.lineTo(X(b.ray[i].x), Y(b.ray[i].y));
          }
          ctx.strokeStyle = `rgba(${p.accentRgb}, 0.55)`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();

          const end = b.ray[b.ray.length - 1];
          ctx.beginPath();
          ctx.arc(X(end.x), Y(end.y), 3, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${p.accentRgb}, 0.72)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Hit particles
        for (const pt of b.particles) {
          ctx.fillStyle = `rgba(${p.accentRgb}, ${pt.life * 0.65})`;
          ctx.fillRect(X(pt.x) - 1.5, Y(pt.y) - 1.5, 3, 3);
        }

        // Paddle
        ctx.fillStyle = p.inkStrong;
        ctx.fillRect(X(b.px - b.pw * 0.5), Y(0.90), b.pw * arenaW, 5);

        // Ball
        ctx.beginPath();
        ctx.arc(X(b.bx), Y(b.by), 3.8, 0, Math.PI * 2);
        ctx.fillStyle = p.accent;
        ctx.fill();
      } else if (this.gameIdx === 1) {
        // ── PONG ──
        const g = this.pong;
        // Center net
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = `rgba(${p.inkRgb}, 0.16)`;
        ctx.beginPath();
        ctx.moveTo(X(0.5), ay + 6);
        ctx.lineTo(X(0.5), ay + arenaH - 6);
        ctx.stroke();
        ctx.restore();

        // Policy lookahead ray
        if (g.ray.length > 1) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(X(g.ray[0].x), Y(g.ray[0].y));
          for (let i = 1; i < g.ray.length; i++) {
            ctx.lineTo(X(g.ray[i].x), Y(g.ray[i].y));
          }
          ctx.strokeStyle = `rgba(${p.accentRgb}, 0.55)`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();

          const end = g.ray[g.ray.length - 1];
          ctx.beginPath();
          ctx.arc(X(end.x), Y(end.y), 3, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${p.accentRgb}, 0.72)`;
          ctx.stroke();
        }

        // Left opponent paddle
        ctx.fillStyle = `rgba(${p.inkRgb}, 0.45)`;
        ctx.fillRect(X(0.06), Y(g.ly - g.ph * 0.5), 5, g.ph * arenaH);

        // Right RL agent paddle
        ctx.fillStyle = p.inkStrong;
        ctx.fillRect(X(0.93), Y(g.ry - g.ph * 0.5), 5, g.ph * arenaH);

        // Ball
        ctx.beginPath();
        ctx.arc(X(g.bx), Y(g.by), 3.8, 0, Math.PI * 2);
        ctx.fillStyle = p.accent;
        ctx.fill();
      } else {
        // ── SPACE INVADERS ──
        const s = this.si;
        // Shields
        ctx.fillStyle = `rgba(${p.inkRgb}, 0.18)`;
        for (const sx of s.shields) {
          ctx.fillRect(X(sx) - 14, Y(0.77), 28, 7);
        }

        // Policy lead-target lookahead ray
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.48)`;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(X(s.px), Y(0.86));
        ctx.lineTo(X(s.targetX), Y(s.targetY));
        ctx.stroke();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(X(s.targetX), Y(s.targetY), 5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.65)`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Minimalist geometric invaders
        const pulse = Math.sin(this.t * 5) > 0 ? 1 : 0;
        for (const inv of s.invaders) {
          if (!inv.alive) continue;
          const ix = X(inv.x);
          const iy = Y(inv.y);
          ctx.fillStyle =
            inv.r === 0
              ? `rgba(${p.accentRgb}, 0.82)`
              : `rgba(${p.inkRgb}, ${(0.58 - inv.r * 0.08).toFixed(2)})`;
          ctx.fillRect(ix - 7, iy - 4, 14, 7);
          ctx.fillRect(ix - 5, iy - 6, 3, 2);
          ctx.fillRect(ix + 2, iy - 6, 3, 2);
          ctx.fillRect(ix - (pulse ? 7 : 5), iy + 3, 2.5, 2.5);
          ctx.fillRect(ix + (pulse ? 4.5 : 2.5), iy + 3, 2.5, 2.5);
        }

        // Player laser bolts
        ctx.fillStyle = p.accent;
        for (const bl of s.bullets) {
          ctx.fillRect(X(bl.x) - 1, Y(bl.y) - 5, 2, 10);
        }

        // Enemy bolts
        ctx.fillStyle = `rgba(${p.inkRgb}, 0.55)`;
        for (const eb of s.enemyBullets) {
          ctx.fillRect(X(eb.x) - 1, Y(eb.y) - 4, 2, 8);
        }

        // RL agent cannon
        const cx = X(s.px);
        const cy = Y(0.89);
        ctx.fillStyle = p.inkStrong;
        ctx.fillRect(cx - 10, cy, 20, 5);
        ctx.fillRect(cx - 3, cy - 4, 6, 4);
      }

      // ── Subtle V(s) Sparkline below the arena ──
      const sy = ay + arenaH + gap;
      ctx.strokeStyle = `rgba(${p.inkRgb}, 0.11)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ax, sy + sparkH * 0.55);
      ctx.lineTo(ax + arenaW, sy + sparkH * 0.55);
      ctx.stroke();

      // Sparkline curve
      const hist = this.vHist;
      if (hist.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < hist.length; i++) {
          const sx = ax + (i / (hist.length - 1)) * arenaW;
          const norm = (hist[i] + 0.5) / 1.5; // map -0.5..1.0 -> 0..1
          const py = sy + sparkH - Math.max(0.06, Math.min(0.94, norm)) * (sparkH - 12) - 4;
          if (i === 0) ctx.moveTo(sx, py);
          else ctx.lineTo(sx, py);
        }
        ctx.strokeStyle = `rgba(${p.accentRgb}, 0.82)`;
        ctx.lineWidth = 1.35;
        ctx.stroke();

        // Terminal live dot
        const lastNorm = (hist[hist.length - 1] + 0.5) / 1.5;
        const lastY = sy + sparkH - Math.max(0.06, Math.min(0.94, lastNorm)) * (sparkH - 12) - 4;
        ctx.beginPath();
        ctx.arc(ax + arenaW, lastY, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = p.accent;
        ctx.fill();
      }

      ctx.font = '400 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = `rgba(${p.mutedRgb}, 0.72)`;
      ctx.textAlign = 'left';
      ctx.fillText('V(s)', ax, sy + 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = `rgba(${p.accentRgb}, 0.9)`;
      const sign = this.vVal >= 0 ? '+' : '';
      ctx.fillText(`${sign}${this.vVal.toFixed(2)}`, ax + arenaW, sy + 10);

      ctx.restore();

      setStatus(
        `atari · <span class="status-accent">${this.gameIdx + 1}/${ATARI_GAMES.length}</span> ${ATARI_GAMES[this.gameIdx]} · score ${this.score} · V(s) ${sign}${this.vVal.toFixed(2)}`
      );
    },

    onClick() {
      this.init(this.gameIdx + 1);
    },
  };

  /* ========================================================================
     MODE SWITCHING, INPUT & ANIMATION LOOP
     ======================================================================== */

  const modes = {
    lean: leanMode,
    origami: origamiMode,
    bb6: bb6Mode,
    atari: atariMode,
  };

  let userLockedMode = false;
  let hoverTimer = null;

  function setMode(mode, explicit) {
    if (!modes[mode]) return;
    if (explicit) userLockedMode = true;
    activeMode = mode;
    for (const btn of modeButtons) {
      const isAct = btn.dataset.mode === mode;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    }
    canvas.style.cursor = mode === 'origami' ? 'grab' : 'pointer';
    modes[mode].init();
  }

  for (const btn of modeButtons) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMode(btn.dataset.mode, true);
    });
  }

  // Prose-linked hover preview on Home (AlphaProof -> Lean 4, Busy Beavers -> BB(6), Origami Design -> Origami)
  const linkedLinks = document.querySelectorAll('[data-canvas-mode]');
  for (const el of linkedLinks) {
    el.addEventListener('mouseenter', function () {
      if (userLockedMode) return;
      const targetMode = el.dataset.canvasMode;
      if (!targetMode || targetMode === activeMode) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(function () {
        if (!userLockedMode && targetMode !== activeMode) {
          setMode(targetMode, false);
        }
      }, 110);
    });
    el.addEventListener('mouseleave', function () {
      clearTimeout(hoverTimer);
    });
  }

  // Quiet keyboard shortcuts on Home: 1–4 switch canvas mode, Space cycles active demo
  const KEY_TO_MODE = { '1': 'lean', '2': 'origami', '3': 'bb6', '4': 'atari' };
  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (KEY_TO_MODE[e.key]) {
      setMode(KEY_TO_MODE[e.key], true);
    } else if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
      e.preventDefault();
      modes[activeMode].onClick();
    }
  });

  // Pointer listeners on canvas (distinguish clean click vs drag-orbit)
  canvas.addEventListener('pointerdown', function (e) {
    pointer.down = true;
    pointer.dragging = false;
    pointer.downX = e.clientX;
    pointer.downY = e.clientY;
    pointer.lastX = e.clientX;
    pointer.lastY = e.clientY;
    if (activeMode === 'origami') {
      canvas.style.cursor = 'grabbing';
    }
  });

  window.addEventListener('pointermove', function (e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / Math.max(1, W)) * 2 - 1;
    pointer.ny = (e.clientY / Math.max(1, H)) * 2 - 1;
    pointer.inside = true;

    if (pointer.down) {
      const dx = e.clientX - pointer.lastX;
      const dy = e.clientY - pointer.lastY;
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
      if (Math.hypot(e.clientX - pointer.downX, e.clientY - pointer.downY) > 6) {
        pointer.dragging = true;
      }
      if (activeMode === 'origami' && pointer.dragging) {
        origamiMode.onDrag(dx, dy);
      }
    }
  });

  window.addEventListener('pointerup', function (e) {
    if (!pointer.down) return;
    const wasDragging = pointer.dragging;
    pointer.down = false;
    pointer.dragging = false;
    if (activeMode === 'origami') {
      canvas.style.cursor = 'grab';
    }
    if (!wasDragging && e.target === canvas) {
      modes[activeMode].onClick();
    }
  });

  window.addEventListener('pointerleave', function () {
    pointer.inside = false;
  });

  // Main animation loop
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const p = palette();
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);

    const engine = modes[activeMode];
    engine.update(dt);

    const stage = getStageRect();
    if (stage.mobileSlot && stage.clip) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(stage.clip.x, stage.clip.y, stage.clip.w, stage.clip.h);
      ctx.clip();
      engine.render(now);
      ctx.restore();
    } else {
      engine.render(now);
    }

    rafId = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  setMode('lean', false);
  // Quietly prefetch COrigami catalog in background so Origami mode loads quickly
  origamiMode.fetchCatalog();
  rafId = requestAnimationFrame(frame);
})();
