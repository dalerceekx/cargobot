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
📱 Tel: +998901234567
💬 TG: @username
📢 Kanal: https://t.me/kanal`);
  }

  // 💱 Yuan
  if (data === "yuan") {
    bot.sendMessage(chatId, "Guruh: https://t.me/yuan_group");
  }

  // 🎥 Video
  if (data === "video") {
    bot.sendMessage(chatId, "Video darslik guruhi: https://t.me/video_group");
  }

  // 💰 Tariflar
  if (data === "tarif") {
    bot.sendMessage(chatId, `✈️ Avia - 12$/kg
🚛 Avto - 10$/kg
🚢 Dengiz - 8$/kg
⚡ Express - 15$/kg
📦 Oddiy - 7$/kg
🔥 Premium - 20$/kg`);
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

if (data === "check") {
  bot.sendMessage(chatId, "Tovar kodni yuboring:");

  bot.once("message", async (msg) => {
    const track = await Track.findOne({ code: msg.text });

    if (!track) {
      return bot.sendMessage(chatId, 
        "🚚 Hali yetib kelmagan.");
    }

    if (track.status === "skladda") {
      bot.sendMessage(chatId, 
        "📦 Yukingiz skladda.");
    } else {
      bot.sendMessage(chatId, 
        "🚚 Hali yetib kelmagan.");
    }
  });
}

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