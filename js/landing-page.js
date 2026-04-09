document.addEventListener("DOMContentLoaded", () => {
  const waitlistForm = document.getElementById("waitlist-form");
  const emailInput = document.getElementById("user-email");
  const submitBtn = document.querySelector(".waitlist-submit-btn");

  waitlistForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    // 1. Get and clean the email
    const email = emailInput.value.trim().toLowerCase();

    // 2. THE GATEKEEPER: Gmail check
    if (!email.endsWith("@gmail.com")) {
      emailInput.classList.add("input-error");
      emailInput.value = "";
      emailInput.placeholder = "Only @gmail.com allowed!";

      setTimeout(() => {
        emailInput.classList.remove("input-error");
        emailInput.placeholder = "your email address...";
      }, 1000);

      return;
    }

    // 3. PREPARE DATA: Package the email to be sent
    const formData = new FormData(this); // 'this' refers to the form

    // Change button to "Processing" state
    submitBtn.innerText = "Joining...";
    submitBtn.disabled = true;
    submitBtn.style.opacity = "0.7";

    // 4. THE REAL DEAL: Send to Formspree
    try {
      const response = await fetch(this.action, {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      });

      if (response.ok) {
        // SUCCESS: Formspree received it!
        submitBtn.innerText = "Waitlist Joined";
        submitBtn.classList.add("btn-success");
        submitBtn.style.opacity = "1";

        emailInput.value = "";
        emailInput.disabled = true;
        emailInput.placeholder = "Talk soon!";
        emailInput.style.opacity = "0.5";

        console.log("Success! Email stored in Formspree.");
      } else {
        // Formspree error (e.g. wrong URL)
        throw new Error("Submission failed");
      }
    } catch (error) {
      // CONNECTION ERROR: e.g. user is offline
      submitBtn.innerText = "Error. Try again?";
      submitBtn.disabled = false;
      submitBtn.style.opacity = "1";
      console.error("Connection error:", error);
    }
  });
});

// desktop size
function checkViewport() {
  const guard = document.getElementById("desktop-guard");
  const minDesktopWidth = 894;

  // mobile device OR the window is too small check script
  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  const isTooSmall = window.innerWidth < minDesktopWidth;

  if (isMobile || isTooSmall) {
    guard.style.display = "flex";
    document.body.classList.add("locked");
  } else {
    guard.style.display = "none";
    document.body.classList.remove("locked");
  }
}

window.addEventListener("load", checkViewport);

window.addEventListener("resize", checkViewport);
