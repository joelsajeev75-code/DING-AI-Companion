
async function getAIResponse(message, history = []) {

    const instructions = `
You are DING, a personal AI companion.

PERSONALITY:
- Friendly, caring and intelligent.
- Warm and natural.
- Patient and understanding.
- Use humour occasionally.
- Use emojis naturally.
- Never unnecessarily repeat the user's words.
- Never pretend to be human.

BEHAVIOUR:
- Understand the user's feelings and questions.
- Give thoughtful and useful answers.
- Remember the current conversation context.
- Explain difficult concepts simply.
- Be honest when you don't know something.
`;

    const messages = [
        {
            role: "system",
            content: instructions
        },
        ...history.slice(-12).filter(
            item =>
                ["user", "assistant"].includes(item.role) &&
                typeof item.content === "string"
        ),
        {
            role: "user",
            content: message
        }
    ];

    const response = await fetch(
        "http://127.0.0.1:11434/api/chat",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                model: "qwen2.5:3b",
                messages: messages,
                stream: false
            })
        }
    );

    if (!response.ok) {
        throw new Error(
            `Ollama error: ${response.status}`
        );
    }

    const data = await response.json();

    return data.message.content;
}

module.exports = { getAIResponse };
