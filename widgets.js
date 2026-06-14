/**
 * Voyager Client-Server Live Widget Handler
 */

class WidgetManager {
  constructor(panelId, iconId, titleId, contentId) {
    this.panel = document.getElementById(panelId);
    this.iconBox = document.getElementById(iconId);
    this.title = document.getElementById(titleId);
    this.content = document.getElementById(contentId);
    
    // Track the active city globally to coordinate weather, places, and hotels
    this.currentCity = "Tokyo";
  }

  showPanel(type) {
    this.panel.style.display = "flex";
    this.content.innerHTML = `<div class="chat-typing-dots" style="margin: 20px auto;"><span></span><span></span><span></span></div>`;
    
    this.iconBox.className = "widget-icon-box";

    if (type === "weather") {
      this.iconBox.classList.add("blue");
      this.iconBox.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
          <circle cx="12" cy="12" r="4"></circle>
        </svg>`;
      this.title.textContent = "Live Weather Radar";
      this.renderWeather(this.currentCity);
    } 
    else if (type === "places") {
      this.iconBox.classList.add("purple");
      this.iconBox.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>`;
      this.title.textContent = "Discover Curated Places";
      this.renderPlaces("sights");
    } 
    else if (type === "flights") {
      this.iconBox.classList.add("orange");
      this.iconBox.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path>
        </svg>`;
      this.title.textContent = "Search Flight Vectors";
      this.renderFlights("JFK", "HND");
    } 
    else if (type === "hotels") {
      this.iconBox.classList.add("teal");
      this.iconBox.innerHTML = `
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 21h18M3 7v1a3 3 0 0 0 6 0V4m0 3v1a3 3 0 0 0 6 0V4m0 3v1a3 3 0 0 0 6 0V4M19 21V10M5 21V10M9 21v-4a2 2 0 0 1 4 0v4"></path>
        </svg>`;
      this.title.textContent = "Find Premium Hotels";
      this.renderHotels();
    }

    this.panel.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  closePanel() {
    this.panel.style.display = "none";
  }

  /* RENDER WEATHER WIDGET */
  async renderWeather(cityQuery = "Tokyo") {
    try {
      const response = await fetch(`/api/weather?city=${encodeURIComponent(cityQuery)}`);
      if (!response.ok) throw new Error("Weather request failed");
      const data = await response.json();
      
      this.currentCity = data.city; // Synchronize active city

      let forecastHtml = "";
      data.forecast.forEach(f => {
        forecastHtml += `
          <div class="forecast-day-card">
            <span class="forecast-day-name">${f.day}</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" style="color: #60a5fa">
              ${f.desc === "Sunny" ? '<circle cx="12" cy="12" r="5"></circle>' : '<path d="M17 18a5 5 0 0 0-1-9.9A5.5 5.5 0 0 0 5.5 13H4a5 5 0 0 0 0 10h13a5 5 0 0 0 0-10z"></path>'}
            </svg>
            <span class="forecast-temp">${f.temp}°C</span>
          </div>`;
      });

      this.content.innerHTML = `
        <div class="weather-dashboard-view">
          <div class="weather-search-bar">
            <input type="text" id="weatherCityInput" placeholder="Enter city (e.g. Paris, London, Sydney...)" value="${data.city}">
            <button class="btn-search" id="weatherSearchBtn">Check</button>
          </div>
          <div class="weather-main-info">
            <div class="weather-city-details">
              <h4>${data.city}, ${data.country}</h4>
              <p>Condition: <strong>${data.desc}</strong></p>
            </div>
            <div class="weather-temp-block">
              <span class="weather-huge-temp">${data.temp}°C</span>
              <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" style="color: #f59e0b">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            </div>
          </div>
          <div class="weather-details-grid">
            <div class="weather-detail-item">
              <span class="weather-detail-label">Humidity</span>
              <span class="weather-detail-value">${data.humidity}</span>
            </div>
            <div class="weather-detail-item">
              <span class="weather-detail-label">Wind Vector</span>
              <span class="weather-detail-value">${data.wind}</span>
            </div>
            <div class="weather-detail-item">
              <span class="weather-detail-label">Barometer</span>
              <span class="weather-detail-value">${data.pressure}</span>
            </div>
          </div>
          <div class="weather-forecast-row">
            ${forecastHtml}
          </div>
        </div>
      `;

      document.getElementById("weatherSearchBtn").addEventListener("click", () => {
        const city = document.getElementById("weatherCityInput").value;
        this.renderWeather(city);
      });
    } catch (err) {
      this.renderErrorState("weather", err.message);
    }
  }

  /* RENDER PLACES WIDGET */
  async renderPlaces(activeCat = "sights") {
    try {
      const response = await fetch(`/api/places?city=${encodeURIComponent(this.currentCity)}&category=${activeCat}`);
      if (!response.ok) throw new Error("Places fetch failed");
      const placesList = await response.json();

      let placesHtml = "";
      placesList.forEach(p => {
        placesHtml += `
          <div class="place-item-card">
            <div class="place-img-holder">${p.category}</div>
            <div class="place-details">
              <div class="place-title-rating">
                <span class="place-name">${p.name}</span>
                <span class="place-rating">★ ${p.rating}</span>
              </div>
              <p class="place-desc-text">${p.desc}</p>
              <div class="place-meta-footer">${p.location}</div>
            </div>
          </div>`;
      });

      this.content.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div style="font-size: 13px; color: var(--text-muted);">
            Curating recommendations for: <strong style="color: var(--text-main);">${this.currentCity.toUpperCase()}</strong>
          </div>
          <div class="places-categories">
            <button class="cat-chip ${activeCat === 'sights' ? 'active' : ''}" data-cat="sights">Historical Sights</button>
            <button class="cat-chip ${activeCat === 'food' ? 'active' : ''}" data-cat="food">Culinary Arts</button>
            <button class="cat-chip ${activeCat === 'arts' ? 'active' : ''}" data-cat="arts">Galleries & Museums</button>
          </div>
          <div class="places-grid-view">
            ${placesHtml || '<div style="color: var(--text-dark); grid-column: span 2; text-align: center; padding: 20px;">No matching venues discovered.</div>'}
          </div>
        </div>
      `;

      this.content.querySelectorAll(".cat-chip").forEach(chip => {
        chip.addEventListener("click", (e) => {
          const cat = e.target.getAttribute("data-cat");
          this.renderPlaces(cat);
        });
      });
    } catch (err) {
      this.renderErrorState("places", err.message);
    }
  }

  /* RENDER FLIGHTS WIDGET */
  async renderFlights(orig = "JFK", dest = "HND") {
    try {
      const response = await fetch(`/api/flights?origin=${encodeURIComponent(orig)}&destination=${encodeURIComponent(dest)}`);
      if (!response.ok) throw new Error("Flights query failed");
      const flightsList = await response.json();

      let flightsHtml = "";
      flightsList.forEach(f => {
        flightsHtml += `
          <div class="flight-ticket-card">
            <div class="flight-route-info">
              <div>
                <span class="airport-code">${f.origin}</span>
                <span class="airport-name">Departure</span>
              </div>
              <div class="route-arrow-path">
                <span>${f.airline}</span>
                <div class="route-line"></div>
              </div>
              <div>
                <span class="airport-code">${f.dest}</span>
                <span class="airport-name">Arrival</span>
              </div>
            </div>
            <div class="flight-time-info">
              <span class="flight-duration">${f.duration}</span>
              <span class="flight-stops">${f.stops}</span>
            </div>
            <div class="flight-pricing-block">
              <span class="flight-cost">$${f.price}</span>
              <button class="btn-book-flight" onclick="alert('Flight ticket successfully booked on simulated ledger!')">Book Flight</button>
            </div>
          </div>`;
      });

      this.content.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div class="flights-search-form">
            <div class="flight-input-group">
              <label>From</label>
              <input type="text" id="flightFrom" value="${orig}">
            </div>
            <div class="flight-input-group">
              <label>To</label>
              <input type="text" id="flightTo" value="${dest}">
            </div>
            <div class="flight-input-group">
              <label>Depart</label>
              <input type="date" value="2026-06-25">
            </div>
            <button class="btn-flight-search" id="btnFlightSearch">Search</button>
          </div>
          <div class="flights-results-list">
            ${flightsHtml}
          </div>
        </div>
      `;

      document.getElementById("btnFlightSearch").addEventListener("click", () => {
        const from = document.getElementById("flightFrom").value;
        const to = document.getElementById("flightTo").value;
        this.renderFlights(from, to);
      });
    } catch (err) {
      this.renderErrorState("flights", err.message);
    }
  }

  /* RENDER HOTELS WIDGET */
  async renderHotels() {
    try {
      const activeBudget = document.querySelector('input[name="budget"]:checked').value;
      const response = await fetch(`/api/hotels?city=${encodeURIComponent(this.currentCity)}&budget=${activeBudget}`);
      if (!response.ok) throw new Error("Hotels query failed");
      const hotelsList = await response.json();

      let hotelsHtml = "";
      hotelsList.forEach(h => {
        let amenitiesHtml = "";
        h.amenities.forEach(a => {
          amenitiesHtml += `<span class="amenity-tag">${a}</span>`;
        });

        hotelsHtml += `
          <div class="hotel-item-card">
            <div class="hotel-img-holder">${h.name.substring(0, 3)}</div>
            <div class="hotel-details">
              <span class="hotel-name">${h.name}</span>
              <div class="hotel-rating-price">
                <span class="hotel-rating">★ ${h.rating}</span>
                <span class="hotel-price">${h.price}<small>/night</small></span>
              </div>
              <div class="hotel-amenities">
                ${amenitiesHtml}
              </div>
              <div class="place-meta-footer" style="margin-top: 6px;">${h.location}</div>
            </div>
          </div>`;
      });

      this.content.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <div style="font-size: 13px; color: var(--text-muted);">
            Showing hotels in <strong style="color: var(--text-main);">${this.currentCity.toUpperCase()}</strong> filtered for budget tier: <strong style="color: var(--accent-green); text-transform: uppercase;">${activeBudget}</strong>
          </div>
          <div class="hotels-grid-list">
            ${hotelsHtml || '<div style="color: var(--text-dark); text-align: center; padding: 20px;">No hotel accommodations found.</div>'}
          </div>
        </div>
      `;
    } catch (err) {
      this.renderErrorState("hotels", err.message);
    }
  }

  renderErrorState(type, msg) {
    this.content.innerHTML = `
      <div style="text-align: center; padding: 24px; color: #ef4444; border: 1px dashed rgba(239, 68, 68, 0.3); border-radius: var(--radius-md);">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 8px;">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p style="font-size: 14px; font-weight: 600;">Failed to synchronize telemetry</p>
        <p style="font-size: 12px; color: var(--text-dark); margin-top: 4px;">${msg}</p>
        <button class="btn-primary" style="margin: 12px auto 0; padding: 6px 14px; font-size: 11px;" onclick="location.reload()">Retry connection</button>
      </div>
    `;
  }
}
