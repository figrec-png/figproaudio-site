// Locate the three controls on the actual FigAMP screenshot.
(function () {
  const tour = document.querySelector(".tour");
  const steps = tour.querySelectorAll("button[data-step]");
  function show(step) {
    tour.dataset.current = step.dataset.step;
    steps.forEach(button => button.setAttribute("aria-pressed", String(button === step)));
  }
  steps.forEach(step => step.addEventListener("click", () => show(step)));
  show(steps[0]);
})();
