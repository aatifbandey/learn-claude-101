import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "fs";
import path from "path";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

// Usage: node --experimental-strip-types src/lesson-09/second-agent.ts <path-to-file>
const filePath = process.argv[2];
if (!filePath) {
    throw new Error("Pass the path of the file to review, e.g. src/lesson-01/first-call.ts");
}

// The cloud sandbox cannot see files on this machine, so read the file here
// and send its contents to the agent in the message.
const absolutePath = path.resolve(filePath);
const fileContent = readFileSync(absolutePath, "utf-8");
const fileName = path.basename(absolutePath);

const client = new Anthropic({apiKey});

const DEFAULT_SYSTEM_CONTENT = "You are a senior code reviewer. Review the code you are given for bugs, security issues, readability and best practices. Give specific, prioritized findings with suggested fixes.";

// First create an agent
const agent = await client.beta.agents.create({
    name: "coding-agent",
    model: 'claude-sonnet-5-5',
    system: DEFAULT_SYSTEM_CONTENT,
    tools: [
        {
            type: "agent_toolset_20260401",
            default_config: {
                enabled: true
            }
        }
    ]
});

// Second create the environment

const environment = await client.beta.environments.create({
    name: 'coding-environment',
    config: {
        type:"cloud",
        "networking" : {
            type: "unrestricted"
        }
    }
});

// Third create the session

const session = await client.beta.sessions.create({
    agent: agent.id,
    environment_id: environment.id,
    title: "Show code output created",
})

// Open even stream

const stream = await client.beta.sessions.events.stream(session.id);

await client.beta.sessions.events.send(session.id, {
    events: [
        {
            type: "user.message",
            content: [
                {
                    type:"text",
                    text: `Please review the file ${fileName}:\n\n\`\`\`\n${fileContent}\n\`\`\``
                }
            ]
        }
    ]
})

for await( const event of stream) {
    if(event.type === 'agent.message') {
        for(const block of event.content) {
            if(block.type === "text") {
              process.stdout.write(block.text)  
            }
        }
    }

    if(event.type === 'agent.tool_use') {

       process.stdout.write(`\n[tool] ${event.name} \n`)

    }

    if(event.type === 'session.status_idle') {
        console.log("\n\n Done")
        break;
    }
}