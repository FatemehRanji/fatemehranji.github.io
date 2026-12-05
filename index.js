(() => {
    "use strict";

    function initNavigation() {
        const header = document.querySelector(".site-header");
        const navToggle = document.querySelector(".nav-toggle");
        const primaryNav = document.getElementById("primary-nav");
        const navLinks = Array.from(document.querySelectorAll(".nav-link"));

        if (!navToggle || !primaryNav) return;

        const setMenuOpen = (isOpen) => {
            navToggle.setAttribute("aria-expanded", String(isOpen));
            primaryNav.classList.toggle("is-open", isOpen);
        };

        navToggle.addEventListener("click", () => {
            const expanded = navToggle.getAttribute("aria-expanded") === "true";
            setMenuOpen(!expanded);
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", () => setMenuOpen(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        });

        document.addEventListener("click", (event) => {
            if (header && !header.contains(event.target)) {
                setMenuOpen(false);
            }
        });
    }

    function initScrollSpy() {
        const navLinks = Array.from(document.querySelectorAll(".nav-link"));
        if (!("IntersectionObserver" in window) || navLinks.length === 0) return;

        const linkById = new Map();
        navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            if (href && href.startsWith("#")) {
                linkById.set(href.slice(1), link);
            }
        });

        const sections = Array.from(document.querySelectorAll("main section[id]"))
            .filter((section) => linkById.has(section.id));

        if (sections.length === 0) return;

        const setActiveLink = (id) => {
            navLinks.forEach((link) => link.classList.remove("is-active"));
            const active = linkById.get(id);
            if (active) active.classList.add("is-active");
        };

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible.length > 0) {
                    setActiveLink(visible[0].target.id);
                }
            },
            {
                rootMargin: "-25% 0px -55% 0px",
                threshold: [0.1, 0.4, 0.7]
            }
        );

        sections.forEach((section) => observer.observe(section));
    }

    function initAbstractToggles() {
        const toggles = document.querySelectorAll(".abstract-toggle");
        toggles.forEach((button) => {
            const targetId = button.getAttribute("aria-controls");
            const panel = targetId ? document.getElementById(targetId) : null;
            if (!panel) return;

            button.addEventListener("click", () => {
                const isExpanded = button.getAttribute("aria-expanded") === "true";
                button.setAttribute("aria-expanded", String(!isExpanded));
                panel.hidden = isExpanded;
                button.textContent = isExpanded
                    ? "Read thesis methodology & findings"
                    : "Hide thesis details";
            });
        });
    }

    function initCopyEmail() {
        const copyBtn = document.querySelector("[data-copy-email]");
        const feedback = document.querySelector(".copy-feedback");
        if (!copyBtn) return;

        let feedbackTimer = null;

        const showFeedback = (message) => {
            if (!feedback) return;
            feedback.textContent = message;
            window.clearTimeout(feedbackTimer);
            feedbackTimer = window.setTimeout(() => {
                feedback.textContent = "";
            }, 2200);
        };

        copyBtn.addEventListener("click", async () => {
            const email = copyBtn.getAttribute("data-copy-email");
            if (!email) return;

            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const helper = document.createElement("textarea");
                    helper.value = email;
                    helper.setAttribute("readonly", "");
                    helper.style.position = "fixed";
                    helper.style.opacity = "0";
                    document.body.appendChild(helper);
                    helper.select();
                    document.execCommand("copy");
                    document.body.removeChild(helper);
                }
                showFeedback("Copied");
            } catch {
                showFeedback("Copy failed");
            }
        });
    }

    function initScrollReveal() {
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced || !("IntersectionObserver" in window)) return;

        const sections = Array.from(document.querySelectorAll("main > section:not(.hero)"));
        if (sections.length === 0) return;

        document.documentElement.classList.add("js-ready");
        sections.forEach((section) => section.setAttribute("data-reveal", ""));

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08 }
        );

        sections.forEach((section) => observer.observe(section));
    }

    function initCertificateLightbox() {
        const lightbox = document.getElementById("certificate-lightbox");
        const lightboxImg = document.getElementById("lightbox-img");
        const lightboxCaption = document.getElementById("lightbox-caption");
        const certificatesGrid = document.getElementById("certificates-grid");
        if (!lightbox || !lightboxImg || !lightboxCaption || !certificatesGrid) return;

        let lastTrigger = null;

        const closeLightbox = () => {
            lightbox.hidden = true;
            lightboxImg.removeAttribute("src");
            lightboxImg.alt = "";
            lightboxCaption.textContent = "";
            if (lastTrigger) {
                lastTrigger.focus();
                lastTrigger = null;
            }
        };

        certificatesGrid.addEventListener("click", (event) => {
            const trigger = event.target.closest("[data-cert-src]");
            if (!trigger) return;

            lastTrigger = trigger;
            const src = trigger.getAttribute("data-cert-src") || "";
            const title = trigger.getAttribute("data-cert-title") || "Workshop Certificate";
            lightboxImg.src = src;
            lightboxImg.alt = title;
            lightboxCaption.textContent = title;
            lightbox.hidden = false;

            const closeBtn = lightbox.querySelector(".lightbox-close");
            if (closeBtn) closeBtn.focus();
        });

        lightbox.addEventListener("click", (event) => {
            if (event.target.hasAttribute("data-lightbox-close")) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !lightbox.hidden) {
                closeLightbox();
            }
        });
    }

    function initFooterYear() {
        const yearEl = document.getElementById("current-year");
        if (yearEl) {
            const year = Math.max(2026, new Date().getFullYear());
            yearEl.textContent = String(year);
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        initNavigation();
        initScrollSpy();
        initAbstractToggles();
        initCopyEmail();
        initScrollReveal();
        initCertificateLightbox();
        initFooterYear();
    });
})();
