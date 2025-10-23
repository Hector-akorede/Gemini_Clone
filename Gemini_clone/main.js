const messageInput = document.querySelector(".message-input");
const chatBody = document.querySelector(".chat-body");
const sendMessageButton = document.querySelector("#send-message");

//api setup
const ApI_KEY = "AIzaSyAvJnYieizWMqEj-tSwF9SQymfkLpJOPvk";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${ApI_KEY}`;

const userData = {
  message: null,
};

// Create message element with dynamic classses and return it
const createMessageElement = (content, ...classes) => {
  const div = document.createElement("div");
  div.classList.add("message", ...classes);
  div.innerHTML = content;
  return div;
};

//generate bot response using API
const generateBotResponse = async (incomingMessageDiv) => {
  const messageElement = incomingMessageDiv.querySelector(".message-text");
  //API request options
  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: userData.message }],
        },
      ],
    }),
  };

  try {
    // Fetch bot response from API
    const response = await fetch(API_URL, requestOptions);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);

    // Extract and display bot's response text (safe fallback, improved Markdown stripping)
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const apiResponseText = rawText
      // handle ***bold+italic*** first
      .replace(/\*\*\*(.+?)\*\*\*/gs, "$1")
      // then **bold** (avoid matching part of ***)
      .replace(/(?<!\*)\*\*(.+?)\*\*(?!\*)/gs, "$1")
      // then *italic* (avoid matching part of **)
      .replace(/(?<!\*)\*(.+?)\*(?!\*)/gs, "$1")
      // handle underscore-based emphasis: ___, __, _
      .replace(/___(.+?)___/gs, "$1")
      .replace(/(?<!_)__(.+?)__(?!_)/gs, "$1")
      .replace(/(?<!_)_(.+?)_(?!_)/gs, "$1")
      .trim();
    // remove thinking indicator on the incoming message container
    incomingMessageDiv.classList.remove("thinking");
    messageElement.innerHTML = apiResponseText;
  } catch (error) {
    console.log(error);
  }
};
// handles outgoing messages
const handlesOutgoingMessage = (e) => {
  e.preventDefault();
  userData.message = messageInput.value.trim();
  messageInput.value = "";

  // Create and display user message
  const messageContent = `<div class="message-text"></div>`;

  const outgoingMessageDiv = createMessageElement(
    messageContent,
    "user-message"
  );
  outgoingMessageDiv.querySelector(".message-text").textContent =
    userData.message;
  chatBody.appendChild(outgoingMessageDiv);
  chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });

  // Stimulate bot response with thinking indicator after delay
  setTimeout(() => {
    const messageContent = ` <i  id="bot-avatar" class='bx bxs-bot'></i>
                <div class="message-text">
                    <div class="thinking-indicator">
                        <div class="dot"></div>
                        <div class="dot"></div>
                        <div class="dot"></div>
                    </div>
                </div>`;

    const incomingMessageDiv = createMessageElement(
      messageContent,
      "bot-message",
      "thinking"
    );
    chatBody.appendChild(incomingMessageDiv);
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
    generateBotResponse(incomingMessageDiv);
  }, 600);
};
// Handles Enter key press for sending messages
messageInput.addEventListener("keydown", (e) => {
  const userMessage = e.target.value.trim();
  if (e.key === "Enter" && userMessage) {
    handlesOutgoingMessage(e);
  }
});

sendMessageButton.addEventListener("click", (e) => handlesOutgoingMessage(e));
