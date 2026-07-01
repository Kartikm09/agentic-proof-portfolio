const DATA_URL = "data/evidence.json";
const qs = (selector, root = document) => root.querySelector(selector);

const roomConfig = [
  ["entry_console", "Origin", "#origin"],
  ["workflow", "Workflow", "#workflow"],
  ["trace_room", "Trace Lab", "#trace-lab"],
  ["eval_room", "Eval Room", "#eval-room"],
  ["human_review_gate", "Human Gate", "#human-gate"],
  ["repo_evidence_wall", "Repo Wall", "#repo-wall"]
];

const workflowStages = [
  {
    label: "Problems",
    title: "Messy AI workflows",
    copy: "Profiles, job workflows, creator research, answer-engine clarity, and repo proof all start as messy inputs that need structure."
  },
  {
    label: "Agent systems",
    title: "Small tools with review gates",
    copy: "Kartik builds scoring, routing, auditing, and packaging tools that keep source traces and human approval visible."
  },
  {
    label: "Evidence",
    title: "Source rows and package checks",
    copy: "Each proof item carries a source, command/check, screenshot or package path, public status, and current limitation."
  },
  {
    label: "Outputs",
    title: "Briefs, scorecards, drafts, audits",
    copy: "The work produces inspected outputs: research spines, readiness checks, repo audits, CV bullets, and launch packets."
  },
  {
    label: "Approval",
    title: "Verify before publishing",
    copy: "Public claims wait for link audits, browser QA, dated evidence, and explicit approval for GitHub or LinkedIn actions."
  }
];

const text = (value, fallback = "Not specified") => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
};

const isExternal = (value) => /^https?:\/\//i.test(text(value, ""));

const resolvePath = (value) => {
  const path = text(value, "");
  if (!path || isExternal(path) || path.startsWith("#")) return path;
  return path;
};

const el = (tag, className, content) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
};

const roomFor = (id, data) => {
  const found = Object.entries(data.design_mapping || {}).find(([, ids]) => ids.includes(id));
  return found ? found[0] : "unmapped";
};

const proofCard = (item, data) => {
  const card = el("article", "proof-card");
  card.dataset.evidenceId = item.id;

  const top = el("div", "proof-card__top");
  const title = el("div", "");
  title.append(el("h3", "", item.title));
  title.append(el("p", "", item.job));
  top.append(title);
  top.append(el("span", "badge", item.public_status));

  const meta = el("div", "proof-meta");
  const proof = el("p", "");
  proof.append(el("span", "", "Proof"));
  proof.append(document.createTextNode(` ${item.proof_object}`));
  const boundary = el("p", "");
  boundary.append(el("span", "", "Boundary"));
  boundary.append(document.createTextNode(` ${item.limitation}`));
  const room = el("p", "");
  room.append(el("span", "", "Room"));
  room.append(document.createTextNode(` ${roomFor(item.id, data).replaceAll("_", " ")}`));
  meta.append(proof, boundary, room);

  card.append(top, meta);
  if (item.source_path_or_url) {
    if (isExternal(item.source_path_or_url)) {
      const link = el("a", "proof-link", "Open source");
      link.href = resolvePath(item.source_path_or_url);
      link.target = "_blank";
      link.rel = "noreferrer";
      card.append(link);
    } else {
      const local = el("span", "proof-link proof-link--local", `Local evidence: ${item.source_path_or_url}`);
      card.append(local);
    }
  }
  return card;
};

const renderItems = (target, ids, data) => {
  const byId = new Map(data.proof_items.map((item) => [item.id, item]));
  qs(target).replaceChildren(...ids.map((id) => proofCard(byId.get(id), data)).filter(Boolean));
};

const render = (data) => {
  const identity = data.identity || {};
  qs("#origin-copy").textContent = identity.working_copy || "Proof-backed AI workflow systems.";
  qs("#footer-proof").textContent = `${data.schema_version} / ${data.generated_date}`;

  qs("#mission-stats").replaceChildren(
    stat(data.proof_items.length, "proof cards"),
    stat(Object.keys(data.design_mapping || {}).length, "evidence rooms"),
    stat((data.linkedin_featured_queue || []).length, "featured queue")
  );

  qs("#route-strip").replaceChildren(
    ...roomConfig.map(([, label, href]) => {
      const link = el("a", "route-chip", label);
      link.href = href;
      return link;
    })
  );

  qs("#workflow-rail").replaceChildren(
    ...workflowStages.map((stage, index) => {
      const card = el("article", "workflow-stage");
      card.append(el("span", "workflow-stage__index", `0${index + 1}`));
      card.append(el("b", "", stage.label));
      card.append(el("h3", "", stage.title));
      card.append(el("p", "", stage.copy));
      return card;
    })
  );

  renderItems("#trace-items", data.design_mapping.trace_room || [], data);
  renderItems("#entry-items", data.design_mapping.entry_console || [], data);
  renderItems("#eval-items", data.design_mapping.eval_room || [], data);
  renderItems("#human-items", data.design_mapping.human_review_gate || [], data);
  renderItems("#repo-items", data.design_mapping.repo_evidence_wall || [], data);
  qs("#boundaries").replaceChildren(...(data.claim_boundaries || []).map((item) => el("li", "", item)));

  document.documentElement.dataset.proofItems = String(data.proof_items.length);
  document.documentElement.dataset.rooms = String(Object.keys(data.design_mapping || {}).length);
  bindScrollState();
  drawCanvas(data);
};

const stat = (value, label) => {
  const node = el("div", "stat");
  node.append(el("b", "", value));
  node.append(el("span", "", label));
  return node;
};

const bindScrollState = () => {
  const scenes = [...document.querySelectorAll(".scene")];
  const navLinks = [...document.querySelectorAll("header nav a")];
  const progress = qs("#scroll-progress");

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.toggleAttribute("aria-current", link.getAttribute("href") === `#${id}`);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: 0.08 }
  );
  scenes.forEach((scene) => observer.observe(scene));

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = `scaleX(${value})`;
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
};

const drawCanvas = (data) => {
  const canvas = qs("#proof-canvas");
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const points = roomConfig.map((room, index) => ({
    label: room[1],
    x: 0.16 + index * 0.17,
    y: index % 2 ? 0.64 : 0.32
  }));

  const paint = () => {
    frame += 1;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.fillStyle = "rgba(7, 9, 10, 0.04)";
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = "rgba(111,232,255,.22)";
    ctx.lineWidth = 1;
    for (let i = 0; i < points.length - 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(points[i].x * window.innerWidth, points[i].y * window.innerHeight);
      ctx.lineTo(points[i + 1].x * window.innerWidth, points[i + 1].y * window.innerHeight);
      ctx.stroke();
    }
    points.forEach((point, index) => {
      const pulse = reduce ? 0 : Math.sin((frame + index * 18) / 28) * 3;
      ctx.beginPath();
      ctx.fillStyle = index % 2 ? "rgba(140,255,199,.8)" : "rgba(111,232,255,.8)";
      ctx.arc(point.x * window.innerWidth, point.y * window.innerHeight, 5 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(237,246,242,.64)";
      ctx.font = "12px SFMono-Regular, Consolas, monospace";
      ctx.fillText(point.label, point.x * window.innerWidth + 12, point.y * window.innerHeight + 4);
    });
    if (!reduce) requestAnimationFrame(paint);
  };

  resize();
  paint();
  window.addEventListener("resize", () => {
    resize();
    if (reduce) paint();
  });
};

fetch(DATA_URL)
  .then((response) => {
    if (!response.ok) throw new Error(`Evidence load failed: ${response.status}`);
    return response.json();
  })
  .then(render)
  .catch((error) => {
    console.error(error);
    qs("#origin-copy").textContent = "Evidence dataset failed to load.";
  });
