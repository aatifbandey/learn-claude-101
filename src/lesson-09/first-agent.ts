import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY. Add it to the .env file.");
}

const client = new Anthropic({apiKey});

const DEFAULT_SYSTEM_CONTENT = "You are a helpful assistant whose job is to code review.";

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
            type: "limited"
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
                    text: "Create /tmp/sample.txt with a javascript function to add two numbers and show me the code you wrote"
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