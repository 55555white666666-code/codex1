const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-menu a");
const filterButtons = document.querySelectorAll(".filter-btn");
const giftCards = document.querySelectorAll(".gift-card");
const form = document.querySelector(".message-form");
const formStatus = document.querySelector(".form-status");

const giftDetails = {
  "舒缓香氛礼盒": "适合希望放松身心的妈妈。可以搭配香薰蜡烛、护手霜、浴盐和一张手写卡片，让她在夜晚拥有属于自己的安静时光。",
  "春日花茶套装": "适合喜欢生活仪式感的妈妈。花草茶、陶瓷杯和小点心组合在一起，能把普通午后变成温柔的休息片刻。",
  "家庭照片纪念册": "适合珍惜家庭回忆的妈妈。把旧照片、旅行合影和孩子写下的话整理成册，是一份可以反复翻看的长久礼物。",
  "肩颈放松体验": "适合经常操劳、需要休息的妈妈。可以预约按摩、肩颈护理或温泉体验，让她真正把自己放在第一位。"
};

function setupMobileNavigation() {
  if (!navToggle || !navMenu) return;

  function closeMenu() {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  document.addEventListener("click", (event) => {
    const isSmallScreen = window.matchMedia("(max-width: 767px)").matches;
    const clickedInsideNav = navMenu.contains(event.target) || navToggle.contains(event.target);

    if (isSmallScreen && navMenu.classList.contains("open") && !clickedInsideNav) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768) {
      closeMenu();
    }
  });
}

function setupGiftFilters() {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.filter;

      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      giftCards.forEach((card) => {
        const shouldShow = selectedCategory === "all" || card.dataset.category === selectedCategory;
        card.classList.toggle("hidden", !shouldShow);
      });
    });
  });
}

function setupActiveNavigation() {
  const sections = [...document.querySelectorAll("main section[id]")];
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

function createGiftModal() {
  const modal = document.createElement("div");
  modal.className = "gift-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="gift-modal-backdrop" data-close-modal></div>
    <div class="gift-modal-panel" role="document">
      <button class="gift-modal-close" type="button" aria-label="关闭礼物详情" data-close-modal>×</button>
      <p class="gift-modal-kicker">礼物详情</p>
      <h2 class="gift-modal-title"></h2>
      <p class="gift-modal-text"></p>
    </div>
  `;

  document.body.appendChild(modal);
  return modal;
}

function setupGiftCards() {
  if (!giftCards.length) return;

  const modal = createGiftModal();
  const modalTitle = modal.querySelector(".gift-modal-title");
  const modalText = modal.querySelector(".gift-modal-text");
  const closeButtons = modal.querySelectorAll("[data-close-modal]");

  function openModal(title, detail) {
    modalTitle.textContent = title;
    modalText.textContent = detail;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  giftCards.forEach((card) => {
    const title = card.querySelector("h3")?.textContent.trim() || "母亲节礼物";
    const summary = card.querySelector(".gift-body p:not(.gift-tag)")?.textContent.trim() || "";
    const detail = giftDetails[title] || summary;
    const body = card.querySelector(".gift-body");

    card.addEventListener("mouseenter", () => card.classList.add("is-hovered"));
    card.addEventListener("mouseleave", () => card.classList.remove("is-hovered"));

    if (body && !body.querySelector(".gift-detail-btn")) {
      const button = document.createElement("button");
      button.className = "gift-detail-btn";
      button.type = "button";
      button.textContent = "礼物详情";
      button.addEventListener("click", () => openModal(title, detail));
      body.appendChild(button);
    }
  });

  closeButtons.forEach((button) => {
    button.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });
}

function createMessageList() {
  const listWrap = document.createElement("div");
  listWrap.className = "blessing-messages";
  listWrap.innerHTML = `
    <h3>收到的祝福</h3>
    <div class="message-list"></div>
  `;

  form.insertAdjacentElement("afterend", listWrap);
  return listWrap.querySelector(".message-list");
}

function setupBlessingForm() {
  if (!form || !formStatus) return;

  const messageList = createMessageList();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const name = formData.get("name").toString().trim();
    const message = formData.get("message").toString().trim();

    if (!name || !message) {
      formStatus.textContent = "请填写姓名和祝福留言。";
      return;
    }

    const item = document.createElement("article");
    item.className = "message-item";
    item.innerHTML = `
      <strong></strong>
      <p></p>
    `;
    item.querySelector("strong").textContent = name;
    item.querySelector("p").textContent = message;
    messageList.prepend(item);

    formStatus.textContent = `${name}，你的祝福已经显示在页面上。`;
    form.reset();
  });
}

function injectInteractionStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .gift-card.is-hovered {
      transform: scale(1.025);
      box-shadow: var(--shadow);
    }

    .gift-detail-btn {
      width: 100%;
      min-height: 42px;
      margin-top: 18px;
      border: 0;
      border-radius: 999px;
      color: #fff;
      font: inherit;
      font-weight: 900;
      cursor: pointer;
      background: linear-gradient(135deg, var(--pink-deep), var(--pink), var(--orange));
      transition: transform 180ms ease, filter 180ms ease;
    }

    .gift-detail-btn:hover {
      transform: translateY(-2px);
      filter: brightness(1.04);
    }

    .gift-modal {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }

    .gift-modal.open {
      display: flex;
    }

    .gift-modal-backdrop {
      position: absolute;
      inset: 0;
      background: rgba(58, 42, 46, 0.48);
      backdrop-filter: blur(6px);
    }

    .gift-modal-panel {
      position: relative;
      width: min(520px, 100%);
      max-width: 100%;
      padding: 30px;
      border: 1px solid var(--border);
      border-radius: 22px;
      background: #fff;
      box-shadow: 0 24px 70px rgba(58, 42, 46, 0.24);
    }

    .gift-modal-close {
      position: absolute;
      top: 14px;
      right: 14px;
      width: 36px;
      height: 36px;
      border: 0;
      border-radius: 50%;
      color: var(--pink-deep);
      background: var(--pink-soft);
      font-size: 24px;
      line-height: 1;
      cursor: pointer;
    }

    .gift-modal-kicker {
      margin: 0 0 8px;
      color: var(--pink-deep);
      font-weight: 900;
    }

    .gift-modal-title {
      margin: 0 0 12px;
      font-size: 28px;
    }

    .gift-modal-text {
      margin: 0;
      color: var(--muted);
      font-size: 17px;
    }

    .modal-open {
      overflow: hidden;
    }

    .blessing-messages {
      margin-top: 22px;
      width: 100%;
      min-width: 0;
      padding: 24px;
      border: 1px solid var(--border);
      border-radius: 22px;
      background: rgba(255, 255, 255, 0.78);
    }

    .blessing-messages h3 {
      margin: 0 0 14px;
      font-family: "Noto Serif SC", serif;
      font-size: 22px;
    }

    .message-list {
      display: grid;
      gap: 12px;
    }

    .message-item {
      min-width: 0;
      padding: 14px 16px;
      border-radius: 16px;
      background: var(--pink-soft);
    }

    .message-item strong {
      display: block;
      color: var(--pink-deep);
      margin-bottom: 4px;
    }

    .message-item p {
      margin: 0;
      color: var(--text);
    }

    @media (max-width: 767px) {
      .gift-card.is-hovered {
        transform: translateY(-2px);
      }

      .gift-detail-btn {
        min-height: 52px;
      }

      .gift-modal {
        padding: 18px;
      }

      .gift-modal-panel {
        max-height: calc(100vh - 132px);
        overflow-y: auto;
        padding: 26px 22px;
      }

      .gift-modal-title {
        font-size: 24px;
      }
    }
  `;
  document.head.appendChild(style);
}

document.addEventListener("DOMContentLoaded", () => {
  injectInteractionStyles();
  setupMobileNavigation();
  setupGiftFilters();
  setupActiveNavigation();
  setupGiftCards();
  setupBlessingForm();
});
