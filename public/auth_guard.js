(function() {
  const loginUrl = "/login.html";
  const statusApi = "/api/auth/status";

  // Perform async validation of Flask-Login session
  async function checkAuth() {
    try {
      const res = await fetch(statusApi);
      const d = await res.json();
      
      if (d.authenticated) {
        window.currentUser = d.user;
        // Trigger custom event so page scripts know auth is loaded
        const event = new CustomEvent("AuthLoaded", { detail: d.user });
        window.dispatchEvent(event);
      } else {
        window.currentUser = null;
        const event = new CustomEvent("AuthLoaded", { detail: null });
        window.dispatchEvent(event);
      }
      
      // Dynamically sync navbars on DOM load or immediately if ready
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => syncNavbar(d.authenticated, d.user));
      } else {
        syncNavbar(d.authenticated, d.user);
      }
    } catch (err) {
      console.error("AuthGuard connection error:", err);
    }
  }

  function syncNavbar(authenticated, user) {
    const navOrg = document.getElementById("navOrg");
    const navLogout = document.getElementById("navLogout") || document.querySelector("a[onclick*='handleLogout']");
    let navLogin = document.getElementById("navLogin");

    // If navLogin doesn't exist, create one dynamically in nav-links if navbar is present
    const navLinks = document.querySelector(".nav-links");
    if (navLinks && !navLogin) {
      navLogin = document.createElement("a");
      navLogin.id = "navLogin";
      navLogin.href = "/login.html";
      navLogin.textContent = "Login";
      navLogin.style.color = "var(--gold)";
      navLogin.style.marginLeft = "1.5rem";
      navLogin.style.fontSize = "0.85rem";
      navLogin.style.fontWeight = "600";
      navLinks.appendChild(navLogin);
    }

    if (authenticated && user) {
      if (navOrg) {
        navOrg.textContent = user.org_id;
        navOrg.style.display = "inline-block";
      }
      if (navLogout) {
        navLogout.style.display = "inline-block";
      }
      if (navLogin) {
        navLogin.style.display = "none";
      }
    } else {
      if (navOrg) {
        navOrg.style.display = "none";
      }
      if (navLogout) {
        navLogout.style.display = "none";
      }
      if (navLogin) {
        navLogin.style.display = "inline-block";
      }
    }
  }

  // Run on execution
  checkAuth();
})();
