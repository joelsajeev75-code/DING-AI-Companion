
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const chatArea = document.getElementById("chatArea");

let conversationHistory = JSON.parse(
    localStorage.getItem("dingHistory") || "[]"
);

function addMessage(text, sender) {
    const message = document.createElement("div");

    message.className = `message ${sender}`;
    message.textContent = text;

    chatArea.appendChild(message);
    chatArea.scrollTop = chatArea.scrollHeight;

    return message;
}

chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = messageInput.value.trim();

    if (!message) return;

    const welcome = document.querySelector(".welcome");

    if (welcome) welcome.remove();

    addMessage(message, "user");
    messageInput.value = "";

    const loading = addMessage(
        "DING is thinking... 🤔",
        "bot"
    );

    try {
        const response = await fetch(
            "http://localhost:3000/chat",
            {
                method: "POST",

                credentials: "include",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message,
                    history: conversationHistory
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Server error");
        }

        loading.textContent = data.reply;

        conversationHistory.push(
            { role: "user", content: message },
            { role: "assistant", content: data.reply }
        );

        conversationHistory =
            conversationHistory.slice(-12);

        localStorage.setItem(
            "dingHistory",
            JSON.stringify(conversationHistory)
        );

    } catch (error) {
        loading.textContent =
            "Sorry! I couldn't connect. Please try again.";

        console.error("DING Chat Error:", error);
    }
});
