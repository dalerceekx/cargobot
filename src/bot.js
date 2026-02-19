import TelegramBot from "node-telegram-bot-api";
import dotenv from "dotenv";
import User from "./models/User.js";
import Track from "./models/Track.js";
import Question from "./models/question.js";

dotenv.config();

export const bot = new TelegramBot(process.env.TOKEN);

const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "📦 Yukni tekshirish", callback_data: "check" }],
      [{ text: "🆔 ID kod olish", callback_data: "id" }],
      [{ text: "💰 Tariflar", callback_data: "tarif" }],
      [{ text: "📞 Bog‘lanish", callback_data: "contact" }],
      [{ text: "💱 Yuan olish", callback_data: "yuan" }],
      [{ text: "🎥 Video darslik", callback_data: "video" }],
      [{ text: "👤 Mening ma’lumotlarim", callback_data: "profile" }],
      [{ text: "❓ Savol berish", callback_data: "question" }]
    ]
  }
};

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(msg.chat.id, "Kargo botga xush kelibsiz 🚀", mainMenu);
});

bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  // 📞 Bog‘lanish
  if (data === "contact") {
    bot.sendMessage(chatId,`
📱 Tel: +998880815040
💬 TG: @TSA_CARGO
📢 Kanal: https://t.me/Xitoy_Uzb_Sifatli_Arzon_kargo`);
  }

  // 💱 Yuan
  if (data === "yuan") {
    bot.sendMessage(chatId, "Guruh: https://t.me/ArzonYUANuz");
  }

  // 🎥 Video
  if (data === "video") {
    bot.sendMessage(chatId, "Video darslik guruhi: https://t.me/VideoDarslikCargo, https://t.me/XitoydanzakzBerish1");
  }

  // 💰 Tariflar
  if (data === "tarif") {
    bot.sendMessage(chatId, `
    ✈️  Avia - 8,5$/kg -->Brend, seriya, komerski-10$, minimalka yoq, kelish muddati 3-8 kun, haftasiga 2-3 ta reys;
    🚛 Avto - 6,5$/kg --> minimalka yoq, kelish muddati 10-18 kun, haftada 2-3 ta reys
    📦 optom - 1$/kg --> yukingiz 1ta dokondan kamida 7kg bolishi kerak `);
  }

  // 👤 Profil
  if (data === "profile") {
    const user = await User.findOne({ chatId });
    if (!user) return bot.sendMessage(chatId, "Ma’lumot topilmadi.");

    bot.sendMessage(chatId, `
📱 Tel: ${user.phone}
🏠 Manzil: ${user.address}
🆔 Username: @${user.username}`);
  }

  // 📦 Tracking
  if (data === "check") {
    bot.sendMessage(chatId, "Tracking kodni yuboring:");

    bot.once("message", async (msg) => {
      const track = await Track.findOne({ code: msg.text });

      if (track) {
        bot.sendMessage(chatId, "✅ Yuk qabul qilindi.");
      } else {
        bot.sendMessage(chatId, "⏳ Yuk kutilmoqda.");
      }
    });
  }

  // 🆔 ID olish
  if (data === "id") {
    bot.sendMessage(chatId, "Passport rasmini yuboring:");

    bot.once("photo", async (photoMsg) => {
      const passport = photoMsg.photo[0].file_id;

      bot.sendMessage(chatId, "Telefon raqamingizni yozing:");
      bot.once("message", async (phoneMsg) => {

        bot.sendMessage(chatId, "To‘liq manzilni yozing:");
        bot.once("message", async (addrMsg) => {

          await User.create({
            chatId,
            passport,
            phone: phoneMsg.text,
            address: addrMsg.text,
            username: photoMsg.from.username
          });

          bot.sendMessage(chatId, "✅ ID so‘rovingiz qabul qilindi.");
        });
      });
    });
  }

  // ❓ Savol
  if (data === "question") {
  bot.sendMessage(chatId, "Savolingizni yozing:");

  bot.once("message", async (msg) => {
    await Question.create({
      chatId,
      question: msg.text
    });

    bot.sendMessage(chatId, "Savolingiz qabul qilindi ✅ Tez orada javob beramiz.");
  });
}

});

bot.on("callback_query", async (callbackQuery) => {
  const data = callbackQuery.data;
  const chatId = callbackQuery.message.chat.id;

  if (data === "check") {
    bot.sendMessage(chatId, "Tovar kodni yuboring:");

    bot.once("message", async (msg) => {
      const track = await Track.findOne({ code: msg.text });

      if (!track) {
        return bot.sendMessage(chatId, "🚚 Hali yetib kelmagan.");
      }

      if (track.status === "skladda") {
        bot.sendMessage(chatId, "📦 Yukingiz skladda.");
      } else {
        bot.sendMessage(chatId, "🚚 Hali yetib kelmagan.");
      }
    });
  }
});

const ADMIN_ID = Number(process.env.ADMIN_ID);

// Yangi tavar qo‘shish
bot.onText(/\/add (.+)/, async (msg, match) => {
  if (msg.chat.id !== ADMIN_ID) return;

  const code = match[1];

  await Track.create({ code });

  bot.sendMessage(msg.chat.id, 
    `✅ ${code} qo‘shildi (kutilmoqda).`);
});

// Status o‘zgartirish
bot.onText(/\/status (.+) (.+)/, async (msg, match) => {
  if (msg.chat.id !== ADMIN_ID) return;

  const code = match[1];
  const newStatus = match[2];

  await Track.findOneAndUpdate(
    { code },
    { status: newStatus }
  );

  bot.sendMessage(msg.chat.id, 
    `🔄 ${code} statusi ${newStatus} ga o‘zgardi.`);
});

// O‘chirish
bot.onText(/\/delete (.+)/, async (msg, match) => {
  if (msg.chat.id !== ADMIN_ID) return;

  const code = match[1];

  await Track.findOneAndDelete({ code });

  bot.sendMessage(msg.chat.id, 
    `❌ ${code} o‘chirildi.`);
});