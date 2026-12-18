/* ============ ДАННЫЕ ИГРЫ: языки, скины, таланты котят, оформление ============ */

const I18N = {
  ru: {
    brand: 'Кот и Тортики',
    tagline: 'кондитерский раннер',
    tabs: { home: 'Игра', upgrades: 'Прокачка', pets: 'Питомцы', skins: 'Скины', board: 'Рейтинг' },
    home: {
      heroTitle: 'Беги по тортикам!',
      heroSub: 'Серый кот мчится по кондитерской вселенной. Перепрыгивай пропасти, собирай сладости и расти своего котёнка.',
      play: 'Играть 🍰',
      best: 'Рекорд',
      controlsTitle: 'Управление',
      controlJump: 'Прыжок',
      controlJumpKeys: 'Пробел / ↑ / W / клик / тап',
      controlPause: 'Пауза',
      controlPauseKeys: 'P / Esc',
      tipCollect: '🍬 Сладости — валюта для прокачки и новых котят',
      tipUpgrade: '🚀 Прокачка: скорость, магнит и множитель сладостей',
      tipPets: '🐱 Заводи котят: у каждого своя редкость, талант и окрас',
      tipCupcake: '🍰 Кексик даёт ×2 сладостей на 15 секунд',
      tipFurniture: '🪑 Стул — препятствие: перепрыгни или запрыгни сверху. Под столом можно пробежать, а со стула рядом со столом — прыгнуть на стол и забрать вазу со сладостями!',
      tipPouf: '🛋️ Пуфик подбрасывает котика вверх — «буп!»',
      tipCloud: '☁️ Упал с платформы — минус лапка, но котик отдохнёт в облаках сахарной ваты и вернётся',
      levelLabel: 'Уровень котёнка',
      stageLabel: 'Стадия',
      xpShort: '{cur} / {need} опыта'
    },
    stages: { baby: 'Котёнок', teen: 'Подросток', adult: 'Взрослый кот', legend: 'Кот-легенда' },
    up: {
      title: 'Прокачка котёнка',
      sub: 'Сладости превращаются в скорость, магнит, множитель сладостей и удачу. Прокачка у каждого котёнка своя, а прыжок всегда одинаковый!',
      perCat: 'Прокачка этого котёнка',
      growth: 'Рост котёнка',
      xpToNext: '{cur} / {need} опыта до следующего уровня',
      maxLevel: 'Максимальный уровень!',
      speedName: 'Скорость',
      speedDesc: 'Кот бежит быстрее — и дальше прыгает с разбега.',
      magnetName: 'Магнит для сладостей',
      magnetDesc: 'Сладости притягиваются к лапкам с большего расстояния.',
      sweetName: 'Множитель сладостей',
      sweetDesc: 'Каждая сладость приносит чуть больше: +6% за уровень.',
      luckName: 'Удача',
      luckDesc: 'Есть шанс, что препятствие или падение не отнимут лапку: +4% за уровень.',
      chance: '{v}%',
      now: 'Сейчас',
      next: 'После',
      levelShort: 'Ур. {n} / {max}',
      buy: 'Улучшить · {cost} 🍬',
      maxed: 'Максимум',
      kmh: '{v} км/ч',
      mult: '×{v}',
      radius: '{v} м'
    },
    stats: { speed: 'Скорость', jump: 'Прыжок', luck: 'Сладости' },
    pets: {
      title: 'Мои котята',
      sub: 'Заводи котят за сладости: у каждого свой талант, редкость и окрас. Чем реже котёнок, тем сильнее бонус.',
      adoptTitle: 'Завести котёнка',
      adoptDesc: 'Ты выбираешь имя и окрас, а талант и редкость выпадают случайно. Чем больше у тебя котов, тем выше цена.',
      adopt: 'Завести · {cost} 🍬',
      poor: 'Нужно ещё {n} 🍬',
      active: 'Бежит сейчас',
      choose: 'Выбрать',
      rename: 'Имя',
      skinsBtn: 'Скины',
      nameTitle: 'Как назовём котёнка?',
      nameSub: 'Новый друг обойдётся в {cost} 🍬. Оставь поле пустым — имя придумаем сами.',
      adoptConfirm: 'Завести!',
      renameTitle: 'Новое имя',
      renameSub: 'Придумай коту новое имя (до 16 символов).',
      renameSave: 'Сохранить',
      defaultCatName: 'Молоко',
      skinPick: 'Окрас котёнка',
      rarityBonus: 'Бонус редкости: +{v}% к скорости и сладостям',
      hp4: '4 лапки'
    },
    name: {
      errEmpty: 'Напиши имя — хотя бы 2 буквы',
      errShort: 'Слишком коротко — нужно хотя бы 2 буквы',
      errBad: 'Такое имя не подойдёт — выбери что-нибудь повежливее 🙂',
      errChars: 'Можно использовать буквы, цифры, пробел, дефис и апостроф',
      errLong: 'Слишком длинное имя — максимум 16 символов',
      nickTitle: 'Как тебя зовут?',
      nickSub: 'Придумай ник для рейтинга (2–16 символов). Потом его можно будет сменить.',
      nickPlaceholder: 'Например: КотоЛёт',
      nickOk: 'Начать!',
      nickEditTitle: 'Сменить ник',
      nickEditSub: 'Новый ник для рейтинга (2–16 символов).',
      nickEditOk: 'Сохранить'
    },
    board: {
      title: 'Рейтинг',
      sub: 'Общий рейтинг игроков: топ-10 по дистанции забега. Ник и рекорд привязаны к этому устройству.',
      empty: 'Пока никто не поставил рекорд — стань первым!',
      loading: 'Загружаем рейтинг…',
      error: 'Не получилось загрузить рейтинг. Проверь интернет и попробуй ещё раз.',
      retry: 'Обновить',
      best: 'Твой лучший результат',
      runs: 'Забегов',
      players: 'Игроков в рейтинге: {n}',
      offline: 'Показан последний загруженный рейтинг',
      changeNick: 'Сменить ник',
      you: 'Это ты',
      noBest: 'Ещё нет рекорда'
    },
    skins: {
      title: 'Гардероб котика',
      sub: 'Окрас активного котика: {pet}. Скин выбирается при заведении, а поменять его можно за 40 🍬.',
      apply: 'Надеть',
      applied: 'Надето',
      change: 'Сменить · {cost} 🍬',
      poor: 'Нужно ещё {n} 🍬'
    },
    over: {
      title: 'Ой! Котик устал и присел отдохнуть 🙀',
      distLabel: 'Дистанция',
      sweetsLabel: 'Собрано сладостей',
      xpLabel: 'Опыт котёнка',
      record: 'Новый рекорд! 🏆',
      levelUp: 'Котёнок подрос! Теперь уровень {lvl} 🎉',
      again: 'Ещё раз 🍰',
      menu: 'В меню'
    },
    pause: {
      title: 'Пауза',
      sub: 'Котик присел отдохнуть и съесть конфетку 🍬',
      resume: 'Продолжить',
      restart: 'Начать заново',
      menu: 'В меню'
    },
    common: { cancel: 'Отмена' },
    fx: { slip: 'Ой, скользко!', x2: '×2!', boing: 'Буп!', cloud: 'Мягкая посадка!', bonus: 'Ваза со сладостями!', luck: '🍀 Повезло!' },
    rarity: { common: 'Обычный', uncommon: 'Необычный', rare: 'Редкий', epic: 'Эпический', legendary: 'Легендарный' },
    rotate: '📱 Поверни телефон горизонтально — так удобнее играть!',
    mShort: 'м',
    secShort: 'с',
    walletTitle: 'Сладости',
    soundTitle: 'Звук'
  },

  en: {
    brand: 'Cat & Cakes',
    tagline: 'pastry platform runner',
    tabs: { home: 'Play', upgrades: 'Upgrades', pets: 'Pets', skins: 'Skins', board: 'Rating' },
    home: {
      heroTitle: 'Run across the cakes!',
      heroSub: 'A grey cat dashes through a pastry universe. Leap over gaps, collect sweets and raise your kitten.',
      play: 'Play 🍰',
      best: 'Best',
      controlsTitle: 'Controls',
      controlJump: 'Jump',
      controlJumpKeys: 'Space / ↑ / W / click / tap',
      controlPause: 'Pause',
      controlPauseKeys: 'P / Esc',
      tipCollect: '🍬 Sweets are currency for upgrades and new kittens',
      tipUpgrade: '🚀 Upgrades: speed, magnet and sweet multiplier',
      tipPets: '🐱 Adopt kittens: each has its own rarity, talent and coat',
      tipCupcake: '🍰 A cupcake gives ×2 sweets for 15 seconds',
      tipFurniture: '🪑 A chair is an obstacle: jump over it or land on top. You can run under the table, and from a chair next to a table you can leap onto the table and grab the vase of sweets!',
      tipPouf: '🛋️ The pouf bounces the cat up — “boing!”',
      tipCloud: '☁️ Fall off a platform — one paw down, but the cat rests in cotton candy clouds and returns',
      levelLabel: 'Kitten level',
      stageLabel: 'Stage',
      xpShort: '{cur} / {need} XP'
    },
    stages: { baby: 'Kitten', teen: 'Teen', adult: 'Grown cat', legend: 'Legend cat' },
    up: {
      title: 'Kitten upgrades',
      sub: 'Sweets turn into speed, magnet, a sweet multiplier and luck. Every kitten has its own upgrades, and the jump never changes!',
      perCat: 'Upgrades of this kitten',
      growth: 'Kitten growth',
      xpToNext: '{cur} / {need} XP to the next level',
      maxLevel: 'Max level!',
      speedName: 'Speed',
      speedDesc: 'The cat runs faster and jumps further on the run.',
      magnetName: 'Sweet magnet',
      magnetDesc: 'Sweets are pulled towards the paws from further away.',
      sweetName: 'Sweet multiplier',
      sweetDesc: 'Every sweet gives a bit more: +6% per level.',
      luckName: 'Luck',
      luckDesc: 'There is a chance an obstacle or a fall will not take a paw: +4% per level.',
      chance: '{v}%',
      now: 'Now',
      next: 'Next',
      levelShort: 'Lv. {n} / {max}',
      buy: 'Upgrade · {cost} 🍬',
      maxed: 'Maxed',
      kmh: '{v} km/h',
      mult: '×{v}',
      radius: '{v} m'
    },
    stats: { speed: 'Speed', jump: 'Jump', luck: 'Sweets' },
    pets: {
      title: 'My kittens',
      sub: 'Adopt kittens for sweets: each has its own talent, rarity and coat. The rarer the kitten, the bigger the bonus.',
      adoptTitle: 'Adopt a kitten',
      adoptDesc: 'You pick the name and coat, while talent and rarity are rolled at random. The more cats you have, the higher the price.',
      adopt: 'Adopt · {cost} 🍬',
      poor: 'Need {n} more 🍬',
      active: 'Running now',
      choose: 'Choose',
      rename: 'Name',
      skinsBtn: 'Skins',
      nameTitle: 'What is the kitten name?',
      nameSub: 'The new friend costs {cost} 🍬. Leave it empty and we will pick a name.',
      adoptConfirm: 'Adopt!',
      renameTitle: 'New name',
      renameSub: 'Pick a new name for your cat (up to 16 characters).',
      renameSave: 'Save',
      defaultCatName: 'Milk',
      skinPick: 'Kitten coat',
      rarityBonus: 'Rarity bonus: +{v}% to speed and sweets',
      hp4: '4 paws'
    },
    name: {
      errEmpty: 'Type a name — at least 2 letters',
      errShort: 'Too short — at least 2 letters',
      errBad: 'That name will not do — please pick something polite 🙂',
      errChars: 'Use letters, digits, space, hyphen and apostrophe',
      errLong: 'Too long — 16 characters max',
      nickTitle: 'What is your name?',
      nickSub: 'Pick a nickname for the rating (2–16 characters). You can change it later.',
      nickPlaceholder: 'e.g. WhiskerFan',
      nickOk: 'Start!',
      nickEditTitle: 'Change nickname',
      nickEditSub: 'New nickname for the rating (2–16 characters).',
      nickEditOk: 'Save'
    },
    board: {
      title: 'Rating',
      sub: 'Global player rating: top 10 by run distance. Your nickname and record are tied to this device.',
      empty: 'Nobody has set a record yet — be the first!',
      loading: 'Loading the rating…',
      error: 'Could not load the rating. Check your connection and try again.',
      retry: 'Refresh',
      best: 'Your best result',
      runs: 'Runs',
      players: 'Players in the rating: {n}',
      offline: 'Showing the last loaded rating',
      changeNick: 'Change nickname',
      you: 'That is you',
      noBest: 'No record yet'
    },
    skins: {
      title: 'Cat wardrobe',
      sub: 'Coat of the active cat: {pet}. The skin is chosen at adoption, and changing it costs 40 🍬.',
      apply: 'Wear',
      applied: 'Wearing',
      change: 'Change · {cost} 🍬',
      poor: 'Need {n} more 🍬'
    },
    over: {
      title: 'Oops! The cat got tired and sat down to rest 🙀',
      distLabel: 'Distance',
      sweetsLabel: 'Sweets collected',
      xpLabel: 'Kitten XP',
      record: 'New record! 🏆',
      levelUp: 'Your kitten grew up! Now level {lvl} 🎉',
      again: 'Again 🍰',
      menu: 'Menu'
    },
    pause: {
      title: 'Paused',
      sub: 'The cat sat down for a snack 🍬',
      resume: 'Resume',
      restart: 'Restart',
      menu: 'Menu'
    },
    common: { cancel: 'Cancel' },
    fx: { slip: 'Whoops, slippery!', x2: '×2!', boing: 'Boing!', cloud: 'Soft landing!', bonus: 'Vase of sweets!', luck: '🍀 Lucky!' },
    rarity: { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },
    rotate: '📱 Turn your phone sideways — it plays better!',
    mShort: 'm',
    secShort: 's',
    walletTitle: 'Sweets',
    soundTitle: 'Sound'
  },

  es: {
    brand: 'Gato y Pasteles',
    tagline: 'runner pastelero',
    tabs: { home: 'Jugar', upgrades: 'Mejoras', pets: 'Mascotas', skins: 'Aspectos', board: 'Ranking' },
    home: {
      heroTitle: '¡Corre por los pasteles!',
      heroSub: 'Un gato gris corre por un universo de repostería. Salta los huecos, recoge dulces y cría a tu gatito.',
      play: 'Jugar 🍰',
      best: 'Récord',
      controlsTitle: 'Controles',
      controlJump: 'Saltar',
      controlJumpKeys: 'Espacio / ↑ / W / clic / toque',
      controlPause: 'Pausa',
      controlPauseKeys: 'P / Esc',
      tipCollect: '🍬 Los dulces son moneda para mejoras y nuevos gatitos',
      tipUpgrade: '🚀 Mejoras: velocidad, imán y multiplicador de dulces',
      tipPets: '🐱 Adopta gatitos: cada uno tiene su rareza, talento y pelaje',
      tipCupcake: '🍰 Un cupcake da ×2 dulces durante 15 segundos',
      tipFurniture: '🪑 La silla es un obstáculo: salta por encima o cae encima. ¡Bajo la mesa se puede correr, y desde una silla junto a la mesa puedes saltar a la mesa y coger el jarrón de dulces!',
      tipPouf: '🛋️ El puf lanza al gato hacia arriba — «¡boing!»',
      tipCloud: '☁️ Si caes de la plataforma pierdes una pata, pero el gato descansa en nubes de algodón de azúcar y vuelve',
      levelLabel: 'Nivel del gatito',
      stageLabel: 'Etapa',
      xpShort: '{cur} / {need} XP'
    },
    stages: { baby: 'Gatito', teen: 'Adolescente', adult: 'Gato adulto', legend: 'Gato leyenda' },
    up: {
      title: 'Mejoras del gatito',
      sub: 'Los dulces se convierten en velocidad, imán, multiplicador de dulces y suerte. ¡Cada gatito tiene sus propias mejoras y el salto nunca cambia!',
      perCat: 'Mejoras de este gatito',
      growth: 'Crecimiento del gatito',
      xpToNext: '{cur} / {need} XP para el siguiente nivel',
      maxLevel: '¡Nivel máximo!',
      speedName: 'Velocidad',
      speedDesc: 'El gato corre más rápido y salta más lejos con la carrerilla.',
      magnetName: 'Imán de dulces',
      magnetDesc: 'Los dulces se acercan a las patas desde más lejos.',
      sweetName: 'Multiplicador de dulces',
      sweetDesc: 'Cada dulce da un poco más: +6 % por nivel.',
      luckName: 'Suerte',
      luckDesc: 'Hay probabilidad de que un obstáculo o una caída no quiten una pata: +4 % por nivel.',
      chance: '{v} %',
      now: 'Ahora',
      next: 'Después',
      levelShort: 'Nv. {n} / {max}',
      buy: 'Mejorar · {cost} 🍬',
      maxed: 'Máximo',
      kmh: '{v} km/h',
      mult: '×{v}',
      radius: '{v} m'
    },
    stats: { speed: 'Velocidad', jump: 'Salto', luck: 'Dulces' },
    pets: {
      title: 'Mis gatitos',
      sub: 'Adopta gatitos con dulces: cada uno tiene su talento, rareza y pelaje. Cuanto más raro, mayor es el bonus.',
      adoptTitle: 'Adoptar un gatito',
      adoptDesc: 'Tú eliges el nombre y el pelaje, y el talento y la rareza salen al azar. Cuantos más gatos tengas, mayor será el precio.',
      adopt: 'Adoptar · {cost} 🍬',
      poor: 'Faltan {n} 🍬',
      active: 'Corriendo ahora',
      choose: 'Elegir',
      rename: 'Nombre',
      skinsBtn: 'Aspectos',
      nameTitle: '¿Cómo se llamará el gatito?',
      nameSub: 'El nuevo amigo cuesta {cost} 🍬. Deja el campo vacío y elegiremos un nombre.',
      adoptConfirm: '¡Adoptar!',
      renameTitle: 'Nuevo nombre',
      renameSub: 'Elige un nombre nuevo para tu gato (hasta 16 caracteres).',
      renameSave: 'Guardar',
      defaultCatName: 'Leche',
      skinPick: 'Pelaje del gatito',
      rarityBonus: 'Bonus de rareza: +{v}% a velocidad y dulces',
      hp4: '4 patas'
    },
    name: {
      errEmpty: 'Escribe un nombre — al menos 2 letras',
      errShort: 'Demasiado corto — al menos 2 letras',
      errBad: 'Ese nombre no vale — elige algo más educado 🙂',
      errChars: 'Usa letras, números, espacio, guion y apóstrofo',
      errLong: 'Demasiado largo — máximo 16 caracteres',
      nickTitle: '¿Cómo te llamas?',
      nickSub: 'Elige un apodo para el ranking (2–16 caracteres). Podrás cambiarlo después.',
      nickPlaceholder: 'p. ej. GatoVeloz',
      nickOk: '¡Empezar!',
      nickEditTitle: 'Cambiar apodo',
      nickEditSub: 'Nuevo apodo para el ranking (2–16 caracteres).',
      nickEditOk: 'Guardar'
    },
    board: {
      title: 'Ranking',
      sub: 'Ranking global de jugadores: top 10 por distancia. El apodo y el récord están vinculados a este dispositivo.',
      empty: '¡Todavía nadie ha puesto un récord: sé el primero!',
      loading: 'Cargando el ranking…',
      error: 'No se pudo cargar el ranking. Comprueba la conexión e inténtalo de nuevo.',
      retry: 'Actualizar',
      best: 'Tu mejor resultado',
      runs: 'Carreras',
      players: 'Jugadores en el ranking: {n}',
      offline: 'Mostrando el último ranking cargado',
      changeNick: 'Cambiar apodo',
      you: 'Eres tú',
      noBest: 'Aún no hay récord'
    },
    skins: {
      title: 'Guardarropa gatuno',
      sub: 'Pelaje del gato activo: {pet}. El aspecto se elige al adoptar y cambiarlo cuesta 40 🍬.',
      apply: 'Poner',
      applied: 'Puesto',
      change: 'Cambiar · {cost} 🍬',
      poor: 'Faltan {n} 🍬'
    },
    over: {
      title: '¡Uy! El gato se cansó y se sentó a descansar 🙀',
      distLabel: 'Distancia',
      sweetsLabel: 'Dulces recogidos',
      xpLabel: 'XP del gatito',
      record: '¡Nuevo récord! 🏆',
      levelUp: '¡Tu gatito creció! Ahora es nivel {lvl} 🎉',
      again: 'Otra vez 🍰',
      menu: 'Menú'
    },
    pause: {
      title: 'Pausa',
      sub: 'El gato se sentó a comer un dulce 🍬',
      resume: 'Continuar',
      restart: 'Empezar de nuevo',
      menu: 'Menú'
    },
    common: { cancel: 'Cancelar' },
    fx: { slip: '¡Uy, resbaladizo!', x2: '¡×2!', boing: '¡Boing!', cloud: '¡Aterrizaje suave!', bonus: '¡Jarrón de dulces!', luck: '🍀 ¡Suerte!' },
    rarity: { common: 'Común', uncommon: 'Poco común', rare: 'Raro', epic: 'Épico', legendary: 'Legendario' },
    rotate: '📱 Gira el teléfono en horizontal: ¡se juega mucho mejor!',
    mShort: 'm',
    secShort: 's',
    walletTitle: 'Dulces',
    soundTitle: 'Sonido'
  }
};

const SKINS = {
  grey: {
    pattern: 'tabby', fur: '#8e97a8', furDark: '#737d92', stripe: '#5b6478', belly: '#e8ebf1', muzzle: '#f3f5f9',
    ear: '#f4a6b8', eye: '#2e2545', nose: '#f28ba5', outline: '#3b2f4a', whisker: '#ffffff',
    name: { ru: 'Серый полосатый', en: 'Grey Tabby', es: 'Atigrado gris' }
  },
  ginger: {
    pattern: 'tabby', fur: '#f2a65a', furDark: '#dc8a3e', stripe: '#c26a24', belly: '#fff1dc', muzzle: '#fff6e8',
    ear: '#f7b2b2', eye: '#3a2a1f', nose: '#e87a90', outline: '#4a2f26', whisker: '#ffffff',
    name: { ru: 'Рыжик', en: 'Ginger', es: 'Naranja' }
  },
  white: {
    pattern: 'solid', fur: '#f8f4ee', furDark: '#e3dccf', stripe: '#ddd3c4', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#f7b6c2', eye: '#4d8fd6', nose: '#f28ba5', outline: '#5a5368', whisker: '#cfc4b6', tailTipCol: '#ffffff',
    name: { ru: 'Молоко', en: 'Milky', es: 'Leche' }
  },
  night: {
    pattern: 'solid', fur: '#47445f', furDark: '#35324a', stripe: '#2b283c', belly: '#f6f2ea', muzzle: '#faf7f1',
    ear: '#e98aa7', eye: '#f4c84a', nose: '#f28ba5', outline: '#231f33', whisker: '#ffffff',
    name: { ru: 'Ночка', en: 'Midnight', es: 'Medianoche' }
  },
  siamese: {
    pattern: 'points', fur: '#f0dfc0', furDark: '#7a5a40', stripe: '#7a5a40', belly: '#fff6e5', muzzle: '#fff6e5',
    ear: '#d9a3a3', earOuter: '#6f4f38', eye: '#4d8fd6', nose: '#7a5540', outline: '#4a3828', whisker: '#ffffff',
    tailCol: '#6f4f38', tailTipCol: null, sockCol: '#6f4f38',
    name: { ru: 'Сиам', en: 'Siamese', es: 'Siamés' }
  },
  pink: {
    pattern: 'tabby', fur: '#f6a8c6', furDark: '#e681aa', stripe: '#d96a95', belly: '#fff0f6', muzzle: '#fff4f9',
    ear: '#ffe0ec', eye: '#5a2a4a', nose: '#d94f82', outline: '#4a2a3a', whisker: '#ffffff',
    name: { ru: 'Клубничка', en: 'Berry', es: 'Fresita' }
  },
  tuxedo: {
    pattern: 'tuxedo', blaze: true, fur: '#363346', furDark: '#2a2739', stripe: '#201d2e', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#f2a0b8', eye: '#7ad1c2', nose: '#f28ba5', outline: '#1a1726', whisker: '#ffffff',
    name: { ru: 'Смокинг', en: 'Tuxedo', es: 'Esmoquin' }
  },
  choco: {
    pattern: 'socks', fur: '#9a6a48', furDark: '#80543a', stripe: '#663f29', belly: '#f7e6d4', muzzle: '#f9ecdd',
    ear: '#f2a6a0', eye: '#e2a33c', nose: '#f28ba5', outline: '#38241b', whisker: '#fff4e6',
    name: { ru: 'Шоколадка', en: 'Choco', es: 'Chocolatito' }
  },
  peach: {
    pattern: 'socks', fur: '#ffc4a4', furDark: '#f2a986', stripe: '#e08965', belly: '#fff5ed', muzzle: '#fffaf6',
    ear: '#ffd2dc', eye: '#6a3a2a', nose: '#f27f9e', outline: '#4a3028', whisker: '#ffffff',
    name: { ru: 'Персик', en: 'Peach', es: 'Melocotón' }
  },
  lemon: {
    pattern: 'tabby', fur: '#ffe28c', furDark: '#f4c962', stripe: '#dbaa3e', belly: '#fffbea', muzzle: '#fffdf4',
    ear: '#ffb6c5', eye: '#5a3a1a', nose: '#f28ba5', outline: '#4a3820', whisker: '#ffffff',
    name: { ru: 'Лимончик', en: 'Sunny', es: 'Limoncito' }
  },
  mint: {
    pattern: 'tabby', fur: '#a2e8d6', furDark: '#80d2be', stripe: '#59b8a3', belly: '#f2fffb', muzzle: '#f7fffc',
    ear: '#ffc2d4', eye: '#2c5a55', nose: '#f28ba5', outline: '#2c4a48', whisker: '#ffffff',
    name: { ru: 'Мятка', en: 'Minty', es: 'Menta' }
  },
  lavender: {
    pattern: 'tabby', fur: '#c6b3f2', furDark: '#a891e0', stripe: '#8c72cc', belly: '#f5efff', muzzle: '#faf7ff',
    ear: '#ffc2dc', eye: '#4a2f7a', nose: '#e77fa3', outline: '#3a2c5a', whisker: '#ffffff',
    name: { ru: 'Лаванда', en: 'Lavender', es: 'Lavanda' }
  },
  blue: {
    pattern: 'solid', fur: '#94a7c9', furDark: '#7b8fb5', stripe: '#6b80a8', belly: '#c3d2ea', muzzle: '#cfdcf0',
    ear: '#e8a9bd', eye: '#e3a33a', nose: '#e0859d', outline: '#2c3650', whisker: '#ffffff', tailTipCol: '#c3d2ea',
    name: { ru: 'Дымок', en: 'Smoky', es: 'Humito' }
  },
  calico: {
    pattern: 'patches', fur: '#fbf6ee', furDark: '#e3dccf', stripe: '#d9cbb8', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#ffc2d4', earL: '#f2a65a', earR: '#4a4358', eye: '#c98a2e', nose: '#f28ba5', outline: '#4a3a42', whisker: '#c9b9a8',
    patches: [
      { part: 'body', x: -0.52, y: -0.28, rx: 0.44, ry: 0.46, color: '#f2a65a' },
      { part: 'body', x: 0.50, y: -0.12, rx: 0.34, ry: 0.42, color: '#4a4358' },
      { part: 'head', x: -0.50, y: -0.68, rx: 0.40, ry: 0.34, color: '#f2a65a' },
      { part: 'head', x: 0.58, y: -0.62, rx: 0.34, ry: 0.30, color: '#4a4358' },
      { part: 'head', x: -0.92, y: 0.12, rx: 0.22, ry: 0.34, color: '#f2a65a' }
    ],
    name: { ru: 'Калико', en: 'Calico', es: 'Calicó' }
  },
  cow: {
    pattern: 'patches', fur: '#fbfaf6', furDark: '#dcd8d0', stripe: '#c9c2b8', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#f4b3c2', earR: '#3a3648', eye: '#3a2a25', nose: '#f28ba5', outline: '#2e2a3a', whisker: '#b9b2a8',
    patches: [
      { part: 'body', x: -0.46, y: -0.18, rx: 0.46, ry: 0.50, color: '#3a3648' },
      { part: 'body', x: 0.56, y: 0.22, rx: 0.30, ry: 0.34, color: '#3a3648' },
      { part: 'head', x: 0.44, y: -0.66, rx: 0.44, ry: 0.34, color: '#3a3648' },
      { part: 'head', x: -0.92, y: 0.04, rx: 0.24, ry: 0.38, color: '#3a3648' }
    ],
    name: { ru: 'Коровка', en: 'Moo', es: 'Vaquita' }
  },
  tortie: {
    pattern: 'patches', fur: '#4f3f3d', furDark: '#3b2d2c', stripe: '#33282a', belly: '#e9cfae', muzzle: '#f0d6b6',
    ear: '#d98f97', earOuter: '#6b4b44', eye: '#e2a33c', nose: '#d98a94', outline: '#2a1f22', whisker: '#f5e6d0', tailTipCol: null,
    patches: [
      { part: 'body', x: -0.44, y: -0.20, rx: 0.44, ry: 0.46, color: '#cf8246' },
      { part: 'body', x: 0.46, y: 0.14, rx: 0.34, ry: 0.40, color: '#d9a05e' },
      { part: 'head', x: -0.52, y: -0.62, rx: 0.40, ry: 0.36, color: '#cf8246' },
      { part: 'head', x: 0.66, y: -0.56, rx: 0.32, ry: 0.28, color: '#d9a05e' }
    ],
    name: { ru: 'Черепашка', en: 'Tortie', es: 'Carey' }
  },
  socks: {
    pattern: 'socks', fur: '#6c7a8f', furDark: '#57647a', stripe: '#4b576b', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#f2a9bc', eye: '#59c39a', nose: '#f28ba5', outline: '#2b3346', whisker: '#ffffff',
    name: { ru: 'Носочка', en: 'Socks', es: 'Calcetines' }
  },
  cream: {
    pattern: 'socks', fur: '#f6e3c2', furDark: '#e3c79a', stripe: '#d9b884', belly: '#fffaf0', muzzle: '#fffaf0',
    ear: '#ffc4d0', eye: '#5a6fb5', nose: '#f28ba5', outline: '#5a4330', whisker: '#ffffff',
    name: { ru: 'Сливочка', en: 'Cream', es: 'Nata' }
  }
};

const SKIN_ORDER = ['grey', 'ginger', 'white', 'night', 'siamese', 'pink', 'tuxedo', 'choco', 'peach', 'lemon', 'mint', 'lavender', 'blue', 'calico', 'cow', 'tortie', 'socks', 'cream'];
SKIN_ORDER.forEach(id => { SKINS[id].id = id; });

/* Таланты котят: талант задаёт характеристики питомца */
const CAT_TRAITS = [
  {
    id: 'classic', weight: 20, rating: { speed: 3, jump: 3, luck: 3 }, base: { speed: 1.00, jump: 1.00, luck: 1.00 },
    name: { ru: 'Спокойный', en: 'Easygoing', es: 'Tranquilo' },
    desc: {
      ru: 'Надёжный полосатый кот без слабостей: ровные скорость, прыжок и удача.',
      en: 'A reliable tabby with no weak spots: balanced speed, jump and luck.',
      es: 'Un atigrado fiable sin puntos débiles: velocidad, salto y suerte equilibrados.'
    }
  },
  {
    id: 'racer', weight: 22, rating: { speed: 5, jump: 2, luck: 3 }, base: { speed: 1.10, jump: 0.97, luck: 1.00 },
    name: { ru: 'Ветерок', en: 'Speedster', es: 'Correcaminos' },
    desc: {
      ru: 'Носится как ветер: +10% скорости, но прыгает чуть ниже.',
      en: 'Runs like the wind: +10% speed, but jumps a little lower.',
      es: 'Corre como el viento: +10 % de velocidad, pero salta algo menos.'
    }
  },
  {
    id: 'jumper', weight: 20, rating: { speed: 2, jump: 5, luck: 3 }, base: { speed: 0.97, jump: 1.12, luck: 1.00 },
    name: { ru: 'Пружинка', en: 'Springer', es: 'Resortito' },
    desc: {
      ru: 'Прыгает выше всех: +12% к прыжку, зато бежит чуть медленнее.',
      en: 'Leaps higher than anyone: +12% jump, but runs a bit slower.',
      es: 'Salta más alto que nadie: +12 % de salto, pero corre algo más lento.'
    }
  },
  {
    id: 'lucky', weight: 16, rating: { speed: 3, jump: 3, luck: 5 }, base: { speed: 1.00, jump: 1.00, luck: 1.25 },
    name: { ru: 'Счастливчик', en: 'Lucky Paws', es: 'Patas de Suerte' },
    desc: {
      ru: 'Сладости сами липнут к лапкам: +25% сладостей.',
      en: 'Sweets stick to their paws: +25% sweets.',
      es: 'Los dulces se pegan a sus patas: +25 % de dulces.'
    }
  },
  {
    id: 'allround', weight: 10, rating: { speed: 4, jump: 4, luck: 4 }, base: { speed: 1.05, jump: 1.05, luck: 1.08 },
    name: { ru: 'Звёздочка', en: 'Little Star', es: 'Estrellita' },
    desc: {
      ru: 'Редкий талант: скорость, прыжок и удача чуть выше обычного.',
      en: 'A rare talent: speed, jump and luck are all a little above average.',
      es: 'Un talento raro: velocidad, salto y suerte un poco por encima de la media.'
    }
  },
  {
    id: 'sweet', weight: 12, rating: { speed: 3, jump: 4, luck: 4 }, base: { speed: 1.01, jump: 1.07, luck: 1.12 },
    name: { ru: 'Лакомка', en: 'Sweet Tooth', es: 'Goloso' },
    desc: {
      ru: 'Любит сладкое: +7% к прыжку и +12% сладостей.',
      en: 'Loves treats: +7% jump and +12% sweets.',
      es: 'Le encantan los dulces: +7 % de salto y +12 % de dulces.'
    }
  }
];

const RARITIES = [
  { id: 'common', weight: 45, mult: 1.00, hp: 3, color: '#8b95a8' },
  { id: 'uncommon', weight: 28, mult: 1.06, hp: 3, color: '#3aa981' },
  { id: 'rare', weight: 17, mult: 1.12, hp: 3, color: '#3d8bd9' },
  { id: 'epic', weight: 8, mult: 1.18, hp: 3, color: '#8f6ae6' },
  { id: 'legendary', weight: 2, mult: 1.25, hp: 4, color: '#e09a1c' }
];
const RARITY_BY_ID = {};
RARITIES.forEach(r => { RARITY_BY_ID[r.id] = r; });

/* Имена, которые игра предлагает по умолчанию */
const CAT_NAMES = {
  ru: ['Барсик', 'Мурзик', 'Пушок', 'Снежок', 'Рыжик', 'Тишка', 'Кексик', 'Зефирка', 'Печенька', 'Сметанка', 'Лапка', 'Крошка', 'Мармеладка', 'Бублик', 'Плюшка', 'Вафелька'],
  en: ['Whiskers', 'Mittens', 'Cookie', 'Muffin', 'Peaches', 'Biscuit', 'Cupcake', 'Sprinkle', 'Toffee', 'Waffle', 'Mochi', 'Dumpling', 'Peanut', 'Crumbs', 'Nugget', 'Pudding'],
  es: ['Bigotes', 'Calcetín', 'Galleta', 'Muffin', 'Churro', 'Bizcocho', 'Nube', 'Canela', 'Chispa', 'Trufa', 'Tostada', 'Bombón', 'Pipo', 'Patata', 'Coco', 'Fresa']
};

/* Старые питомцы — только для переноса прогресса из первой версии */
const LEGACY_PETS = [
  { id: 'milk', defaultSkin: 'grey', name: { ru: 'Молоко', en: 'Milk', es: 'Leche' } },
  { id: 'pudding', defaultSkin: 'ginger', name: { ru: 'Пудинг', en: 'Pudding', es: 'Flan' } },
  { id: 'eclair', defaultSkin: 'white', name: { ru: 'Эклер', en: 'Éclair', es: 'Eclair' } },
  { id: 'marmalade', defaultSkin: 'pink', name: { ru: 'Мармелад', en: 'Marmalade', es: 'Mermelada' } },
  { id: 'nochka', defaultSkin: 'night', name: { ru: 'Ночка', en: 'Midnight', es: 'Noche' } }
];

const ICINGS = [
  { top: '#ff9fc5', dark: '#f27aab', light: '#ffd0e2', sponge: '#f6d79f', spongeDark: '#e7bd7f', cream: '#fff8ee' },
  { top: '#8fe3cf', dark: '#63c9b3', light: '#d3fbf1', sponge: '#f8dba8', spongeDark: '#e8c185', cream: '#fffaf0' },
  { top: '#c9b6ff', dark: '#a98ff0', light: '#e9e0ff', sponge: '#e9c08f', spongeDark: '#d4a573', cream: '#fff7ec' },
  { top: '#ffd67a', dark: '#f2b94e', light: '#fff0c4', sponge: '#f6d79f', spongeDark: '#e7bd7f', cream: '#fffaf0' },
  { top: '#b97a56', dark: '#96593a', light: '#d9a482', sponge: '#f3cf9a', spongeDark: '#e0b37a', cream: '#fff3e2' },
  { top: '#ff9b9b', dark: '#ef7676', light: '#ffd0d0', sponge: '#f8dba8', spongeDark: '#e8c185', cream: '#fff7ee' }
];

const SPRINKLE_COLORS = ['#ffffff', '#ffe066', '#ff6f9d', '#5ecbc0', '#8f7bff', '#ff9d5c'];
const SWEET_TYPES = {
  candy:    { value: 1, r: 14, color: '#ff7fa8' },
  lollipop: { value: 2, r: 15, color: '#7fd8cf' },
  macaron:  { value: 3, r: 15, color: '#c9b6ff' },
  donut:    { value: 5, r: 16, color: '#ffb36b' }
};

const STAGES = [
  { min: 1, scale: 0.88, acc: 'none', key: 'baby' },
  { min: 3, scale: 0.95, acc: 'bow', key: 'teen' },
  { min: 6, scale: 1.01, acc: 'chef', key: 'adult' },
  { min: 9, scale: 1.07, acc: 'crown', key: 'legend' }
];

const UPGRADES = [
  { id: 'speed', icon: '👟', max: 10, base: 18, step: 14 },
  { id: 'sweet', icon: '🍬', max: 10, base: 18, step: 14 },
  { id: 'magnet', icon: '🧲', max: 5, base: 20, step: 15 },
  { id: 'luck', icon: '🍀', max: 5, base: 20, step: 15 }
];
