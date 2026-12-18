import { AIMessage, BaseMessage } from "langchain";

declare global {
    var displayMessage: (message: BaseMessage) => void;
}

globalThis.displayMessage = (message: BaseMessage) => {
    const icons: Record<string, string> = {
        human: "👤",
        ai: "🤖",
        tool: "🔧",
        custom: "💡",
    };

    const colors: Record<string, string> = {
        human: "\x1b[36m",  // Cyan
        ai: "\x1b[35m",     // Magenta
        tool: "\x1b[33m",   // Yellow
        custom: "\x1b[31m", // Red
        reset: "\x1b[0m",
    };

    const msgType = message.type;
    const icon = icons[msgType] || "💬";
    const color = colors[msgType] || "";
    const reset = colors.reset;

    // Header
    console.log(`\n${color}┌${"─".repeat(60)}┐${reset}`);
    console.log(`${color}│ ${icon} ${msgType.toUpperCase()} MESSAGE${" ".repeat(Math.max(0, 60 - msgType.length - 12))}│${reset}`);
    console.log(`${color}└${"─".repeat(60)}┘${reset}`);

    // Content
    if (message.content) {
        console.log(message.content);
    } else if (AIMessage.isInstance(message) && message.tool_calls && message.tool_calls.length > 0) {
        console.log("Tool Calls:");
        message.tool_calls.forEach((call, idx) => {
            console.log(`  ${idx + 1}. ${call.name}()`);
            console.log(`     ${JSON.stringify(call.args, null, 2).split("\n").join("\n     ")}`);
        });
    }
};