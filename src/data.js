export const durations = [15, 30, 60];
export const languageNames = { ru: 'Русский', en: 'English' };
export const defaultSettings = { duration: 30, language: 'ru' };

export const texts = {
  ru: [
    'Утром город звучит совсем иначе. Первые трамваи идут по пустым улицам, в окнах загорается свет, а из маленькой пекарни пахнет свежим хлебом. На остановке кто-то допивает кофе и смотрит, как солнце выходит из-за крыш. Через час здесь будет шумно, но сейчас можно услышать даже шаги голубей на мокром асфальте.',
    'На старом письменном столе лежали карта, карандаш и блокнот. Мы отмечали места, где ещё не успели побывать. Линия шла вдоль реки, огибала лес и заканчивалась у деревни с яркими ставнями. За окном уже темнело, но оставалось решить, где мы остановимся на ночь и кто возьмёт с собой фонарик.',
    'Дождь закончился к вечеру. Мы вышли на набережную и увидели, как в воде отражаются фонари. С моста доносился гул машин, а у причала тихо покачивалась лодка. Ветер разогнал тучи, и над городом появился тонкий месяц. Мы прошли ещё немного, чтобы посмотреть, куда ведёт дорожка за поворотом.',
    'В мастерской пахло деревом и краской. На подоконнике сохли тонкие дощечки, а рядом лежали инструменты, разложенные по размеру. Я открыл окно, поправил лампу и продолжил работу. К вечеру полка была почти готова. Оставалось сгладить края и выбрать место на стене, где утром будет больше света.',
    'В субботу мы решили приготовить обед из того, что осталось в холодильнике. Нашлись две морковки, сыр и половина лимона. Пока варился рис, сосед принёс укроп с балкона. В итоге обед удался, хотя никто уже не мог вспомнить, какое блюдо собирались приготовить в самом начале.',
    'У кассы в книжном лежала стопка бесплатных закладок. Я выбрал одну с рисунком маяка и положил её между страницами. Дома оказалось, что книгу открывал кто-то до меня. На полях рядом с первой главой осталась тонкая карандашная черта, а на последней странице нашёлся билет на выставку.',
    'Автобус приехал на семь минут раньше, и нам пришлось бежать через площадь. Водитель заметил нас и подождал у дверей. Почти все места были заняты, но на заднем ряду оставалось два свободных сиденья. Оттуда было видно, как город постепенно сменяется полями и редкими домами.',
    'Когда мы открыли коробку с деталями, инструкция оказалась на самом дне. К тому моменту стол уже стоял на трёх ножках. Пришлось разобрать одну сторону и начать заново. Зато во второй раз все винты подошли, а после сборки осталось ровно столько деталей, сколько обещала инструкция.',
    'На тренировку я пришёл раньше и застал пустой зал. Мяч гулко отскакивал от пола, а часы над дверью отставали на пять минут. Через несколько минут пришли остальные. Мы разделились на команды и договорились играть до десяти очков, чтобы ещё успеть спокойно переодеться и дойти до остановки.',
    'Наш кот обычно спит на стуле возле батареи. Сегодня он устроился в пустой сумке у двери и отказывался вылезать. Я принёс ему старое полотенце, чтобы не пришлось потом вычищать шерсть. Кот перелёг на полотенце, а сумку наконец удалось забрать и сложить в неё продукты.',
  ],
  en: [
    'The city sounds different early in the morning. The first tram passes through quiet streets, lights appear in the windows, and a small bakery smells of fresh bread. Someone at the bus stop finishes a coffee and watches the sun rise above the rooftops. In an hour the square will be full of people.',
    'A map, a pencil, and a notebook were lying on the old desk. We marked the places we still wanted to visit. The route followed a river, curved around a forest, and ended near a village with bright shutters. It was already getting dark outside, so we switched on a lamp and found a place to stay for the night.',
    'The rain stopped just before evening. We walked along the river and saw the streetlights reflected in the water. Traffic hummed on the bridge while a small boat rocked gently by the pier. The clouds drifted away, and a thin moon rose over the town. We followed the path to see where it went after the bend.',
    'The workshop smelled of wood and paint. A few thin boards were drying by the window, and the tools were arranged by size. I opened the window, moved the lamp, and went back to work. By evening the shelf was almost ready. All it needed was a smoother edge and a place on the wall that caught the morning light.',
    'I bought a secondhand radio at the market. The seller said it worked, but only if the dial was turned very slowly. Back home, I found a station playing jazz and set the radio on the kitchen shelf. It stayed there all afternoon while I washed the dishes and made a pot of tea.',
    'The museum gave each visitor a small paper map. My brother folded his into a square and tucked it into his pocket. We started on the top floor and worked our way down. By the time we reached the room with old cameras, we had marked three things to look up when we got home.',
    'Our game started late because someone had left the ball in a car. While we waited, we moved two benches closer to the court so people could sit in the shade. The ball finally arrived in a grocery bag, along with a bottle of water and a few apples that we shared after the match.',
    'I took a day off to sort the photos on my laptop. Most of the pictures were easy to recognise, but one showed a red door that I could not place. I sent it to a friend, who remembered the cafe straight away. We had stopped there on a cold morning and ordered soup for breakfast.',
    'The recipe asked for a large pan, and the only one I had was too small. I cooked the vegetables in two batches and mixed everything in a bowl at the end. The whole job took longer than expected, but there was enough food left to pack for lunch the next day. I wrote that down beside the recipe.',
    'A neighbour asked me to water her plants while she was away. She left a note with a sketch of the balcony and a number beside each pot. One plant needed water twice a week, while the little cactus only needed sunlight. By Friday I had learned which pot she meant without checking the note.',
  ],
};

export function randomText(language, previousText) {
  const options = texts[language].filter((text) => text !== previousText);
  return options[Math.floor(Math.random() * options.length)];
}

