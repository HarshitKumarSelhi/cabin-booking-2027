document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Smooth navigation for links that point to sections on this page.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventEventDefault?.();
      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start"
      });

      if (history.pushState) {
        history.pushState(null, "", targetId);
      }
    });
  });

  // No mobile menu markup exists in the current index.html, so no menu is fabricated.

  // Create a lightweight toast using existing visual colors without changing the stylesheet.
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }

  let toastTimer;
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  };

  // Cabin image and button interactions use the cabin names already in index.html.
  document.querySelectorAll("[data-cabin], [data-book]").forEach((control) => {
    control.addEventListener("click", () => {
      const cabinName = control.dataset.cabin || control.dataset.book;
      if (cabinName) {
        showToast(`${cabinName} selected — booking is coming soon.`);
      }
    });
  });

  // Newsletter confirmation.
  const newsletterForm = document.querySelector("#newsletter-form");
  const newsletterEmail = document.querySelector("#newsletter-email");
  const newsletterMessage = document.querySelector("#newsletter-message");

  if (newsletterForm && newsletterEmail && newsletterMessage) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!newsletterEmail.checkValidity()) {
        newsletterEmail.reportValidity();
        return;
      }

      const email = newsletterEmail.value.trim();
      newsletterMessage.textContent = `Thank you — we'll write to ${email}.`;
      showToast("You're on the Stillwood list.");
      newsletterForm.reset();
    });
  }

  // Subtle reveal effects for sections and cabin cards.
  const animatedElements = document.querySelectorAll(
    ".intro, .section-heading, .cabin-card, .quote-band, .newsletter"
  );

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    animatedElements.forEach((element) => {
      element.style.opacity = "0";
      element.style.transform = "translateY(18px)";
      element.style.transition = "opacity 700ms ease, transform 700ms ease";
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    animatedElements.forEach((element) => revealObserver.observe(element));
  }
});
