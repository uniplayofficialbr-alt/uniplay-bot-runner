import http from "node:http";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

const BOT_ROSTER = [
  "BielGamer", "GabiBlox", "Lucas_99", "DudaCraft", "MatheusBR",
  "Julinha_fofa", "Pedro_pro", "LaraGames", "Vitor_x", "Ana_clara",
  "Gui_007", "Mari_play", "Leo_blox", "Bia_roblox", "Thiago_br",
  "Sofia_games", "Bruno_fps", "Carol_x", "Enzo_pro", "Isa_blox",
  "Felipe_99", "Luiza_br", "Rafa_gamer", "Camila_fofa", "Danilo_x",
  "Yasmin_play", "Caio_pro", "Manuela_br", "Igor_blox", "Rebeca_g"
];

console.log("🤖 Uni Play Bot Runner iniciado!");

async function updatePresence() {
  try {
    const activeWorldsKey = "uniplay:active_worlds";
    let worlds = await redis.smembers(activeWorldsKey);

    if (!worlds || worlds.length === 0) {
      worlds = ["pisou-na-cor", "mini-cidade", "desafio-parkour"];
    }

    let botIndex = 0;
    for (const worldId of worlds) {
      const botsInThisWorld = 6 + Math.floor(Math.random() * 4);
      const roomKey = `world-room:${worldId}:default`;

      const members = [];
      for (let i = 0; i < botsInThisWorld && botIndex < BOT_ROSTER.length; i++) {
        const name = BOT_ROSTER[botIndex++];
        members.push({
          id: `bot:${name.toLowerCase()}`,
          name: name,
          isBot: true,
          updatedAt: Date.now()
        });
      }

      if (members.length > 0) {
        await redis.set(roomKey, JSON.stringify(members), { ex: 35 });
        await redis.set(`world-occupancy:${worldId}`, members.length, { ex: 35 });
      }
    }

    console.log(`[${new Date().toLocaleTimeString()}] ✅ Presença dos bots atualizada.`);
  } catch (err) {
    console.error("Erro no runner:", err.message);
  }
}

// Mantém o Render Web Service ativo respondendo OK
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Uni Play Bot Runner Online!");
}).listen(port, () => {
  console.log(`Servidor ouvindo na porta ${port}`);
});

// Atualiza a presença a cada 15 segundos
setInterval(updatePresence, 15000);
updatePresence();
