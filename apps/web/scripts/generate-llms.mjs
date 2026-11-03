import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const eventsFilePath = path.resolve(__dirname, "../lib/events.ts");
const festFilePath = path.resolve(__dirname, "../lib/fest.ts");
const outputFilePath = path.resolve(__dirname, "../public/llms.txt");

const festFileContent = fs.readFileSync(festFilePath, "utf8");
const siteUrlMatch = festFileContent.match(/export\s+const\s+SITE_URL\s*=\s*["']([^"']+)["']/);
const SITE_URL = siteUrlMatch ? siteUrlMatch[1] : "https://damrufest.in";

const eventsFileContent = fs.readFileSync(eventsFilePath, "utf8");
const match = eventsFileContent.match(
  /export\s+const\s+EVENTS:\s*FestEvent\[\]\s*=\s*(\[[\s\S]*?\]);/,
);

if (!match) {
  console.error("Error: Could not extract EVENTS array from lib/events.ts");
  process.exit(1);
}

// Evaluate events array safely with mock r2 function
const parseEvents = new Function("r2", "return " + match[1]);
const events = parseEvents((x) => x);

const eventsLines = events
  .map(
    (e) =>
      `- [${e.title}](${e.register || SITE_URL}): ${e.category} — ${e.blurb} — ${e.prizePool || "TBD"}`,
  )
  .join("\n");

const content = `# Damru '26 – The Royal Cultural Extravaganza

> Damru '26 is the annual flagship cultural festival of Rishihood University, located in Sonipat, Delhi NCR, Haryana, India. Taking place on 28–29 November 2026, the festival celebrates Rajasthan's rich royal heritage, vibrant puppet theatre, classical and contemporary music, dance traditions, and student innovation. Open to college students and creators across India, Damru '26 hosts 17 premier competitive events spanning music, dance, theatre, fashion, literature, hackathons, and esports, with registrations managed online through Unstop.

## Key Links

- [Official Website](${SITE_URL}/)
- [Past Glory Editions](${SITE_URL}/past-glory)
- [Instagram (@damru.fest)](https://www.instagram.com/damru.fest/)

## Events

${eventsLines}

## Venue

- **Institution**: Rishihood University
- **Address**: NH-44 (GT Road), Sonipat, Delhi NCR, Haryana, India – 131021
- **Key Event Stages**: Main Stage, Main Auditorium, Mini Auditorium, Atrium, Basketball Court, Library, Sports Arena
`;

fs.writeFileSync(outputFilePath, content, "utf8");
console.log(`✓ Successfully generated ${outputFilePath} with ${events.length} events.`);
