\s*\n?/m, "") // Remove opening ```mermaid
    .replace(/\n?```\s*$/m, ""); // Remove closing