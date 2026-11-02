(() => {
  let preference = "system";
  try {
    preference = localStorage.getItem("petfinder-kit-theme") || "system";
  } catch {
    /* Device detection still works when storage is unavailable. */
  }
  const dark =
    preference === "dark" ||
    (preference !== "light" &&
      matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
})();
