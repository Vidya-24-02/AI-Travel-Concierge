/**
 * Voyager Client-Server Live Chat Handler
 */

class ChatConcierge {
  constructor(containerId, messagesBoxId, promptFormId, promptInputId, widgetManager) {
    this.container = document.getElementById(containerId);
    this.messagesBox = document.getElementById(messagesBoxId);
    this.form = document.getElementById(promptFormId);
    this.input = document.getElementById(promptInputId);
    this.widgetManager = widgetManager;
    
    // Bind form submit
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleUserSubmit();
    });
  }

  handleUserSubmit() {
    const text = this.input.value.trim();
    if (!text) return;

    this.input.value = "";
    this.showContainer();
    
    // Add user message
    this.addMessage("user", text);
    
    // Increment tokens
    this.incrementTokenUse(text.length * 0.4);

    // Scroll to bottom
    this.scrollToBottom();

    // Trigger typing response
    this.showTypingIndicator();
    
    // Call server API chat endpoint
    this.fetchAgentResponse(text);
  }

  showContainer() {
    this.container.style.display = "flex";
  }

  clearChat() {
    this.messagesBox.innerHTML = "";
    this.container.style.display = "none";
  }

  addMessage(sender, text) {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-msg", sender);
    
    const senderName = sender === "user" ? "You" : "Voyager AI";
    
    msgDiv.innerHTML = `
      <span class="chat-sender">${senderName}</span>
      <div class="chat-bubble">${text}</div>
    `;
    
    this.messagesBox.appendChild(msgDiv);
    this.scrollToBottom();
  }

  showTypingIndicator() {
    const indicator = document.createElement("div");
    indicator.classList.add("chat-msg", "assistant", "typing-indicator-node");
    indicator.innerHTML = `
      <span class="chat-sender">Voyager AI</span>
      <div class="chat-bubble" style="padding: 4px 10px;">
        <div class="chat-typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    this.messagesBox.appendChild(indicator);
    this.scrollToBottom();
  }

  removeTypingIndicator() {
    const node = this.messagesBox.querySelector(".typing-indicator-node");
    if (node) node.remove();
  }

  scrollToBottom() {
    this.messagesBox.scrollTop = this.messagesBox.scrollHeight;
  }

  incrementTokenUse(amount) {
    const counterNode = document.getElementById("tokenCounter");
    if (counterNode) {
      let tokens = parseInt(counterNode.textContent.replace(/,/g, ''));
      tokens += Math.round(amount);
      counterNode.textContent = tokens.toLocaleString();
    }
  }

  async fetchAgentResponse(inputText) {
    try {
      // Send message to FastAPI server
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: inputText })
      });

      if (!response.ok) throw new Error("Server communication errored");
      const data = await response.json();
      
      this.removeTypingIndicator();
      this.addMessage("assistant", data.response);

      // Perform local semantic actions on widgets based on query keywords
      const text = inputText.toLowerCase();

      // 1. Detect City Updates
      const cities = ["paris", "tokyo", "london", "sydney", "rome"];
      cities.forEach(c => {
        if (text.includes(c)) {
          // Capitalize city name
          this.widgetManager.currentCity = c.charAt(0).toUpperCase() + c.slice(1);
        }
      });
      if (text.includes("new york") || text.includes("nyc")) {
        this.widgetManager.currentCity = "New York";
      }

      // 2. Trigger Widget Panels
      if (text.includes("weather") || text.includes("temp") || text.includes("forecast")) {
        this.widgetManager.showPanel("weather");
      }
      else if (text.includes("flight") || text.includes("fly") || text.includes("ticket")) {
        this.widgetManager.showPanel("flights");
      }
      else if (text.includes("hotel") || text.includes("stay") || text.includes("lodging")) {
        this.widgetManager.showPanel("hotels");
      }
      else if (text.includes("places") || text.includes("attractions") || text.includes("sights") || text.includes("museum")) {
        let cat = "sights";
        if (text.includes("food") || text.includes("restaurant") || text.includes("eat")) cat = "food";
        else if (text.includes("museum") || text.includes("art") || text.includes("gallery")) cat = "arts";
        
        this.widgetManager.showPanel("places");
        this.widgetManager.renderPlaces(cat);
      }
    } catch (err) {
      this.removeTypingIndicator();
      this.addMessage("assistant", "I experienced a telemetry link failure while contacting the cloud LLM cluster. Please ensure the backend server is running.");
    }
    this.scrollToBottom();
  }
}
