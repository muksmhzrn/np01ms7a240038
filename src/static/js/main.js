// main.js

document.addEventListener("DOMContentLoaded", function () {
  const pieEl = document.getElementById("pie");

  /* ==========================
     DASHBOARD PAGE
     ========================== */
  if (pieEl) {
    // Pie chart values
    const phishingCount = parseInt(pieEl.dataset.phishing || "0", 10);
    const legitCount = parseInt(pieEl.dataset.legit || "0", 10);

    // Only try to draw chart if Chart is available
    if (typeof Chart !== "undefined") {
      new Chart(pieEl, {
        type: "doughnut",
        data: {
          labels: ["Phishing", "Legitimate"],
          datasets: [
            {
              data: [phishingCount, legitCount],
              backgroundColor: ["#e74c3c", "#27ae60"],
              borderWidth: 6,
              borderColor: "#fff",
              hoverOffset: 10,
            },
          ],
        },
        options: {
          cutout: "70%",
          plugins: {
            legend: {
              position: "bottom",
              labels: { font: { weight: "bold" } },
            },
          },
        },
      });
    } else {
      console.warn("Chart.js not found. Pie chart will not render.");
    }

    // Dashboard email modal (IDs must match dashboard.html)
    const emailModal = document.getElementById("emailModal");
    if (emailModal) {
      document.querySelectorAll(".email-row").forEach((row) => {
        row.addEventListener("click", function () {
          const subjectEl = document.getElementById("mSubject");
          const senderEl = document.getElementById("mSender");
          const receiverEl = document.getElementById("mReceiver");
          const dateEl = document.getElementById("mDate");
          const labelEl = document.getElementById("mLabel");
          const probEl = document.getElementById("mProb");
          const bodyEl = document.getElementById("mBody");

          if (subjectEl) subjectEl.innerText = this.dataset.subject || "";
          if (senderEl) senderEl.innerText = this.dataset.sender || "";
          if (receiverEl) receiverEl.innerText = this.dataset.receiver || "N/A";
          if (dateEl) dateEl.innerText = this.dataset.date || "N/A";
          if (labelEl) labelEl.innerText = this.dataset.label || "N/A";
          if (probEl) probEl.innerText = this.dataset.prob || "0%";
          if (bodyEl) bodyEl.innerText = this.dataset.body || "No body available";

          // show modal
          emailModal.style.display = "block";
        });
      });

      // expose close for inline onclick or other handlers
      window.closeModal = function () {
        emailModal.style.display = "none";
      };

      // optional: click outside to close
      emailModal.addEventListener("click", (e) => {
        if (e.target === emailModal) window.closeModal();
      });
    }

    // Phishing alert modal (optional)
    window.closePhishingModal = function () {
      const modal = document.getElementById("phishingModal");
      if (modal) modal.style.display = "none";
    };

    // Dismiss phishing alert (optional)
    window.dismissAlert = function () {
      fetch("/dismiss-phishing-alert", { method: "POST" })
        .then(() => {
          const alertEl = document.getElementById("phishing-alert");
          if (alertEl) alertEl.remove();
        })
        .catch((err) => console.error("dismissAlert error:", err));
    };

    // Auto refresh every 60 sec (dashboard only)
    setInterval(() => window.location.reload(), 60000);
  }

  /* ==========================
     SOC PAGE
     ========================== */
  const modalBox = document.getElementById("modalBox");
  const isSocPage = modalBox && !pieEl; // SOC has modalBox; dashboard has pie

  if (isSocPage) {
    const emailModal = document.getElementById("emailModal");
    const modalSubject = document.getElementById("modalSubject");
    const modalFrom = document.getElementById("modalFrom");
    const modalTo = document.getElementById("modalTo");
    const modalDate = document.getElementById("modalDate");
    const modalBody = document.getElementById("modalBody");

    if (!emailModal) {
      console.warn("SOC modal container #emailModal not found.");
      return;
    }

    function openEmailFromRow(row) {
      if (modalSubject) modalSubject.innerText = row.dataset.subject || "";
      if (modalFrom) modalFrom.innerText = row.dataset.sender || "";
      if (modalTo) modalTo.innerText = row.dataset.receiver || "";
      if (modalDate) modalDate.innerText = row.dataset.date || "";
      if (modalBody) modalBody.innerText = row.dataset.body || "No email body available";

      // IMPORTANT: your CSS should hide by default and JS should set flex to show
      emailModal.style.display = "flex";
    }

    // Make available for onclick="closeEmail()" in soc.html
    window.closeEmail = function () {
      emailModal.style.display = "none";
    };

    // Click row -> open modal
    document.querySelectorAll(".email-row").forEach((row) => {
      row.addEventListener("click", () => openEmailFromRow(row));
    });

    // Click outside modalBox -> close
    emailModal.addEventListener("click", (e) => {
      if (e.target === emailModal) window.closeEmail();
    });

    // ESC key closes
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") window.closeEmail();
    });
  }
});
