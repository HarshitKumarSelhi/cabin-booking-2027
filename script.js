document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dialog = document.querySelector("#booking");
  const selectedCabin = document.querySelector("#selected-cabin");
  const bookingForm = document.querySelector("#booking-form");
  const bookingMessage = document.querySelector("#booking-message");
  const bookingSubmit = bookingForm.querySelector('button[type="submit"]');
  const originalSubmitLabel = bookingSubmit.textContent.trim();
  const checkIn = document.querySelector("#check-in");
  const checkOut = document.querySelector("#check-out");
  const toast = document.querySelector(".toast");
  const formspreeEndpoint = "https://formspree.io/f/xjywqdjl";
  let toastTimer;
  let isSubmittingBooking = false;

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

  // Submit booking details to Formspree without leaving the dialog or reloading the page.
  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmittingBooking) return;
    if (!bookingForm.reportValidity()) return;
    if (checkOut.value <= checkIn.value) {
      checkOut.setCustomValidity("Check-out must be after check-in.");
      checkOut.reportValidity();
      checkOut.setCustomValidity("");
      return;
    }

    isSubmittingBooking = true;
    bookingSubmit.disabled = true;
    bookingSubmit.textContent = "Sending request…";
    bookingMessage.textContent = "Sending your request…";

    try {
      const formData = new FormData(bookingForm);
      formData.append("cabin", selectedCabin.textContent.trim());
      const response = await fetch(formspreeEndpoint, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      });

      if (!response.ok) {
        let errorMessage = "We couldn't send your request. Please try again in a moment.";
        try {
          const result = await response.json();
          if (Array.isArray(result.errors) && result.errors.length) {
            errorMessage = result.errors.map((error) => error.message).filter(Boolean).join(" ") || errorMessage;
          }
        } catch (_error) {
          // Keep the helpful default message if Formspree doesn't return JSON.
        }
        throw new Error(errorMessage);
      }

      const guestName = bookingForm.elements.name.value.trim();
      bookingMessage.textContent = `Thank you, ${guestName}. Your request has been sent — our team will be in touch.`;
      showToast("Your Stillwood stay request has been sent.");
      bookingForm.reset();
      checkIn.min = today;
      checkOut.min = today;
    } catch (error) {
      bookingMessage.textContent = error instanceof TypeError
        ? "We couldn't connect to send your request. Please check your internet connection and try again."
        : (error.message || "We couldn't send your request. Please try again in a moment.");
    } finally {
      isSubmittingBooking = false;
      bookingSubmit.disabled = false;
      bookingSubmit.textContent = originalSubmitLabel;
    }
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
