import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

const client = new Anthropic({
    apiKey
});

const DEFAULT_SYSTEM_CONTENT = "You are a helpful assistant with access to Slack.";
const message = "Summarize my Slack activity from the last 24 hours and list any messages that mention me.";
const response = await client.beta.messages.create({
    model: "claude-sonnet-5-5",
    max_tokens: 4096,
    betas: ["mcp-client-2025-11-20"],
    system: DEFAULT_SYSTEM_CONTENT,
    mcp_servers: [
        {
            type: "url",
            url: "https://mcp.slack.com/mcp",
            name: "slack",
            authorization_token: process.env.SLACK_MCP_TOKEN,

        }
    ],
    tools: [{ type: "mcp_toolset", mcp_server_name: "slack" }],
    messages: [
        { role: "user", content: message }
    ],
});

for (const block of response.content) {
    if (block.type === "text") console.log(block.text);
}
