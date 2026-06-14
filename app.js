/**
 * Voyager Main Application Coordinator
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initialize Widget & Chat Managers
  const widgetManager = new WidgetManager(
    "activeWidgetPanel",
    "activeWidgetIcon",
    "activeWidgetTitle",
    "activeWidgetContent"
  );

  const chatConcierge = new ChatConcierge(
    "chatContainerPanel",
    "chatMessagesBox",
    "promptForm",
    "promptInput",
    widgetManager
  );

  // Bind Clear Chat Button
  document.getElementById("clearChatBtn").addEventListener("click", () => {
    chatConcierge.clearChat();
  });

  // 2. Setup Telemetry Dials Fluctuation
  setupTelemetry();

  // 3. Setup Session Timer & Tokens
  setupSessionTimer();

  // 4. Bind Sidebar Navigation Actions
  setupSidebarNavigation(widgetManager);

  // 5. Bind Feature Card Action Buttons
  setupFeatureCards(widgetManager);

  // 6. Bind Modals Events
  setupModals();

  // 7. Bind Deploy Button
  setupDeployButton();

  // 8. Bind Responsive Sidebar Toggle
  setupMobileSidebar();
});

/**
 * Simulates real-time fluctuating server stats
 */
function setupTelemetry() {
  const reqSecNode = document.getElementById("valLiveRequests");
  const latencyNode = document.getElementById("valLatency");
  const reqTodayNode = document.getElementById("valRequestsToday");
  const trendPercentNode = document.getElementById("valTrendPercent");
  const connectionNode = document.getElementById("connectionStatus");

  // Pulse Connection Status to "CONNECTED" after a brief delay
  setTimeout(() => {
    connectionNode.textContent = "CONNECTED";
    connectionNode.classList.add("connected");
  }, 2200);

  // Fluctuations
  setInterval(() => {
    // Live requests: 12.4 +/- 1.2
    const reqSec = (12.4 + (Math.random() * 2.4 - 1.2)).toFixed(1);
    reqSecNode.textContent = reqSec;

    // Latency: 128ms +/- 8ms
    const latency = Math.round(128 + (Math.random() * 16 - 8));
    latencyNode.textContent = `${latency}ms`;

    // Trend: 18.2% +/- 0.3%
    const trend = (18.2 + (Math.random() * 0.6 - 0.3)).toFixed(1);
    trendPercentNode.textContent = `${trend}%`;
  }, 3000);

  // Slowly increment Requests Today (142,418+)
  let requestsCount = 142418;
  setInterval(() => {
    requestsCount += Math.floor(Math.random() * 3) + 1;
    reqTodayNode.textContent = requestsCount.toLocaleString();
  }, 5000);
}

/**
 * Tracks session duration
 */
function setupSessionTimer() {
  const timerNode = document.getElementById("sessionTimer");
  let totalSeconds = 0;

  setInterval(() => {
    totalSeconds++;
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    timerNode.textContent = `${hours}:${minutes}:${seconds} elapsed`;
  }, 1000);
}

/**
 * Coordinates sidebar navigation items
 */
function setupSidebarNavigation(widgetManager) {
  // A. Travel Preferences Selection
  const prefItems = document.querySelectorAll(".pref-item");
  prefItems.forEach(item => {
    item.addEventListener("click", () => {
      prefItems.forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      
      // Notify user / update focus in active panels
      const prefName = item.getAttribute("data-pref");
      console.log(`Preferences set to: ${prefName}`);
    });
  });

  // B. Budget selection radio boxes
  const budgetRadios = document.querySelectorAll('input[name="budget"]');
  budgetRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      // If Hotel Widget is currently active, re-render it to match new budget!
      const activePanel = document.getElementById("activeWidgetPanel");
      const activeTitle = document.getElementById("activeWidgetTitle").textContent;
      
      if (activePanel.style.display !== "none" && activeTitle.includes("Hotels")) {
        widgetManager.renderHotels();
      }
    });
  });

  // C. Quick Action Sidebar grid buttons
  const actions = [
    { id: "action-weather", type: "weather" },
    { id: "action-hotels", type: "hotels" },
    { id: "action-places", type: "places" },
    { id: "action-flights", type: "flights" }
  ];

  actions.forEach(act => {
    document.getElementById(act.id).addEventListener("click", () => {
      widgetManager.showPanel(act.type);
    });
  });
}

/**
 * Binds dashboard main grid feature cards
 */
function setupFeatureCards(widgetManager) {
  const cards = [
    { id: "card-weather-btn", type: "weather" },
    { id: "card-places-btn", type: "places" },
    { id: "card-flights-btn", type: "flights" },
    { id: "card-hotels-btn", type: "hotels" }
  ];

  cards.forEach(card => {
    document.getElementById(card.id).addEventListener("click", () => {
      widgetManager.showPanel(card.type);
    });
  });

  // Widget Close Button
  document.getElementById("closeWidgetBtn").addEventListener("click", () => {
    widgetManager.closePanel();
  });
}

/**
 * Handles briefing and beta applications modals
 */
function setupModals() {
  const accessModal = document.getElementById("requestAccessModal");
  const briefingModal = document.getElementById("briefingModal");

  // Open buttons
  document.getElementById("btnRequestAccess").addEventListener("click", () => {
    accessModal.style.display = "flex";
  });

  document.getElementById("btnWatchBriefing").addEventListener("click", () => {
    briefingModal.style.display = "flex";
  });

  // Close buttons
  document.getElementById("closeRequestAccess").addEventListener("click", () => {
    accessModal.style.display = "none";
  });

  document.getElementById("closeBriefing").addEventListener("click", () => {
    briefingModal.style.display = "none";
  });

  // Form Submit Handler
  document.getElementById("betaForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("beta-name").value;
    const email = document.getElementById("beta-email").value;
    
    alert(`Thank you, ${name}! Your beta application for Voyager Concierge (linked to ${email}) has been queued. nominal status.`);
    accessModal.style.display = "none";
    document.getElementById("betaForm").reset();
  });

  // Click outside to close modals
  window.addEventListener("click", (e) => {
    if (e.target === accessModal) accessModal.style.display = "none";
    if (e.target === briefingModal) briefingModal.style.display = "none";
  });
}

/**
 * Animates simulated Agent deployment
 */
function setupDeployButton() {
  const deployBtn = document.getElementById("deployBtn");
  
  deployBtn.addEventListener("click", () => {
    deployBtn.style.pointerEvents = "none";
    deployBtn.style.opacity = "0.7";
    deployBtn.querySelector("span").textContent = "Deploying...";
    
    setTimeout(() => {
      alert("Voyager Concierge Core Engine successfully deployed to cloud cluster! Status: nominal.");
      deployBtn.style.pointerEvents = "auto";
      deployBtn.style.opacity = "1";
      deployBtn.querySelector("span").textContent = "Deploy";
    }, 1200);
  });
}

/**
 * Manages responsive menu toggle drawer
 */
function setupMobileSidebar() {
  const sidebar = document.getElementById("sidebar");
  const openBtn = document.getElementById("mobileMenuOpen");
  const closeBtn = document.getElementById("menuToggle");

  openBtn.addEventListener("click", () => {
    sidebar.classList.add("mobile-open");
  });

  closeBtn.addEventListener("click", () => {
    sidebar.classList.remove("mobile-open");
  });

  // Close when clicking anywhere on main content in mobile view
  document.querySelector(".main-content").addEventListener("click", () => {
    if (sidebar.classList.contains("mobile-open")) {
      sidebar.classList.remove("mobile-open");
    }
  });
}
