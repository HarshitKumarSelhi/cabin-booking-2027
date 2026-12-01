document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dialog = document.querySelector("#booking");
  const selectedCabin = document.querySelector("#selected-cabin");
  const bookingForm = document.querySelector("#booking-form");
  const bookingMessage = document.querySelector("#booking-message");
  const checkIn = document.querySelector("#check-in");
  const checkOut = document.querySelector("#check-out");
  const toast = document.querySelector(".toast");
  let toastTimer;

  const localDateValue = (date) => {
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 10);
  };
  const today = localDateValue(new Date());
  checkIn.min = today;
  checkOut.min = today;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3000);
  };

  // Smooth in-page navigation and close the mobile menu after a selection.
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector("#main-nav");
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("is-open");
  };
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    mainNav.classList.toggle("is-open", !isOpen);
  });
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#" || targetId === "#booking") return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      if (history.pushState) history.pushState(null, "", targetId);
    });
  });
  document.addEventListener("click", (event) => {
    if (mainNav.classList.contains("is-open") && !mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // Cabin links and buttons open the same booking form with the chosen stay preselected.
  const openBooking = (cabinName) => {
    selectedCabin.textContent = cabinName || "A Stillwood cabin";
    bookingMessage.textContent = "";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  };
  document.querySelectorAll("[data-cabin], [data-book]").forEach((control) => {
    control.addEventListener("click", (event) => {
      event.preventDefault();
      openBooking(control.dataset.cabin || control.dataset.book);
    });
  });
  document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  checkIn.addEventListener("change", () => {
    if (!checkIn.value) return;
    checkOut.min = checkIn.value;
    if (checkOut.value && checkOut.value <= checkIn.value) checkOut.value = "";
  });

  // Booking requests are confirmed in-page; connect this handler to a booking backend when available.
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    if (checkOut.value <= checkIn.value) {
      checkOut.setCustomValidity("Check-out must be after check-in.");
      checkOut.reportValidity();
      checkOut.setCustomValidity("");
      return;
    }
    const guestName = bookingForm.elements.name.value.trim();
    const cabinName = selectedCabin.textContent;
    bookingMessage.textContent = `Thank you, ${guestName}. Your request for ${cabinName} is ready — our team will be in touch.`;
    showToast("Your Stillwood stay request is ready.");
    bookingForm.reset();
    checkIn.min = today;
    checkOut.min = today;
  });

  // Newsletter sign-up confirmation.
  const newsletterForm = document.querySelector("#newsletter-form");
  const newsletterEmail = document.querySelector("#newsletter-email");
  const newsletterMessage = document.querySelector("#newsletter-message");
  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!newsletterEmail.checkValidity()) {
      newsletterEmail.reportValidity();
      return;
    }
    newsletterMessage.textContent = "Thank you — you're on the Stillwood list.";
    showToast("You're on the Stillwood list.");
    newsletterForm.reset();
  });

  // Gentle reveal on scroll, while keeping content visible if observer support is unavailable.
  const animatedElements = document.querySelectorAll(".intro, .section-heading, .cabin-card, .quote-content, .ocean-copy, .newsletter");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    animatedElements.forEach((element, index) => {
      element.classList.add("reveal-pending");
      if (element.classList.contains("cabin-card")) element.style.setProperty("--reveal-delay", `${index * 90}ms`);
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    animatedElements.forEach((element) => revealObserver.observe(element));
  }
});
