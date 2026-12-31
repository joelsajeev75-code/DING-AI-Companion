
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    messages: [
        {
            role: {
                type: String,
                required: true
            },
            content: {
                type: String,
                required: true
            }
        }
    ]
}, {
    timestamps: true
});

module.exports = mongoose.model("Conversation", conversationSchema);
