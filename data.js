/* ============ ДАННЫЕ ИГРЫ: языки, скины, таланты котят, оформление ============ */

const I18N = {
  ru: {
    brand: 'Кот и Тортики',
    tagline: 'кондитерский раннер',
    tabs: { home: 'Игра', upgrades: 'Прокачка', pets: 'Питомцы', skins: 'Скины' },
    home: {
      heroTitle: 'Беги по тортикам!',
      heroSub: 'Серый кот в очках мчится по кондитерской вселенной. Перепрыгивай пропасти, собирай сладости и расти своего котёнка.',
      play: 'Играть 🍰',
      best: 'Рекорд',
      controlsTitle: 'Управление',
      controlJump: 'Прыжок',
      controlJumpKeys: 'Пробел / ↑ / W / клик / тап',
      controlPause: 'Пауза',
      controlPauseKeys: 'P / Esc',
      tipCollect: '🍬 Сладости — валюта для прокачки и новых котят',
      tipUpgrade: '🚀 Качай скорость и дальность прыжка',
      tipPets: '🐱 Заводи котят с любым ником и меняй им скины',
      tipCupcake: '🍰 Кексик даёт ×2 сладостей на 15 секунд',
      tipFurniture: '🪑 На стул можно запрыгнуть, а стол не перепрыгнуть — береги лапки!',
      levelLabel: 'Уровень котёнка',
      stageLabel: 'Стадия',
      xpShort: '{cur} / {need} опыта'
    },
    stages: { baby: 'Котёнок', teen: 'Подросток', adult: 'Взрослый кот', legend: 'Кот-легенда' },
    up: {
      title: 'Прокачка котёнка',
      sub: 'Сладости из забегов превращаются в скорость, дальность прыжка и магнитизм.',
      growth: 'Рост котёнка',
      xpToNext: '{cur} / {need} опыта до следующего уровня',
      maxLevel: 'Максимальный уровень!',
      speedName: 'Скорость',
      speedDesc: 'Кот бежит быстрее — и дальше улетает с трамплина.',
      jumpName: 'Дальность прыжка',
      jumpDesc: 'Выше и дальше прыжок: проще перелетать широкие пропасти.',
      magnetName: 'Магнит для сладостей',
      magnetDesc: 'Сладости притягиваются к лапкам с большего расстояния.',
      now: 'Сейчас',
      next: 'После',
      levelShort: 'Ур. {n} / {max}',
      buy: 'Улучшить · {cost} 🍬',
      maxed: 'Максимум',
      kmh: '{v} км/ч',
      reach: '{v} м',
      radius: '{v} м'
    },
    stats: { speed: 'Скорость', jump: 'Прыжок', luck: 'Удача' },
    pets: {
      title: 'Мои котята',
      sub: 'Заводи новых котят за сладости и придумывай им имена. У каждого — свой талант, характер и скин.',
      adoptTitle: 'Завести котёнка',
      adoptDesc: 'Новый малыш получит случайный талант и окрас. Чем больше у тебя котов, тем выше цена.',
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
      defaultCatName: 'Молоко'
    },
    skins: {
      title: 'Гардероб котика',
      sub: 'Скин для активного питомца: {pet}. Сменить питомца можно во вкладке «Питомцы».',
      apply: 'Надеть',
      applied: 'Надето'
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
    fx: { slip: 'Ой, скользко!', x2: '×2!', boing: 'Буп!' },
    rotate: '📱 Поверни телефон горизонтально — так удобнее играть!',
    mShort: 'м',
    secShort: 'с',
    walletTitle: 'Сладости',
    soundTitle: 'Звук'
  },

  en: {
    brand: 'Cat & Cakes',
    tagline: 'pastry platform runner',
    tabs: { home: 'Play', upgrades: 'Upgrades', pets: 'Pets', skins: 'Skins' },
    home: {
      heroTitle: 'Run across the cakes!',
      heroSub: 'A grey cat in glasses dashes through a pastry universe. Leap over gaps, collect sweets and raise your kitten.',
      play: 'Play 🍰',
      best: 'Best',
      controlsTitle: 'Controls',
      controlJump: 'Jump',
      controlJumpKeys: 'Space / ↑ / W / click / tap',
      controlPause: 'Pause',
      controlPauseKeys: 'P / Esc',
      tipCollect: '🍬 Sweets are currency for upgrades and new kittens',
      tipUpgrade: '🚀 Upgrade speed and jump distance',
      tipPets: '🐱 Adopt kittens with any name and change their skins',
      tipCupcake: '🍰 A cupcake gives ×2 sweets for 15 seconds',
      tipFurniture: '🪑 You can bounce onto a chair, but a table can not be jumped over — mind your paws!',
      levelLabel: 'Kitten level',
      stageLabel: 'Stage',
      xpShort: '{cur} / {need} XP'
    },
    stages: { baby: 'Kitten', teen: 'Teen', adult: 'Grown cat', legend: 'Legend cat' },
    up: {
      title: 'Kitten upgrades',
      sub: 'Sweets from your runs turn into speed, jump distance and a sweet magnet.',
      growth: 'Kitten growth',
      xpToNext: '{cur} / {need} XP to the next level',
      maxLevel: 'Max level!',
      speedName: 'Speed',
      speedDesc: 'The cat runs faster and flies further off every jump.',
      jumpName: 'Jump distance',
      jumpDesc: 'Higher and longer jumps: wide gaps become easy.',
      magnetName: 'Sweet magnet',
      magnetDesc: 'Sweets are pulled towards the paws from further away.',
      now: 'Now',
      next: 'Next',
      levelShort: 'Lv. {n} / {max}',
      buy: 'Upgrade · {cost} 🍬',
      maxed: 'Maxed',
      kmh: '{v} km/h',
      reach: '{v} m',
      radius: '{v} m'
    },
    stats: { speed: 'Speed', jump: 'Jump', luck: 'Luck' },
    pets: {
      title: 'My kittens',
      sub: 'Adopt new kittens with sweets and give them names. Every kitten has its own talent, personality and skin.',
      adoptTitle: 'Adopt a kitten',
      adoptDesc: 'A new baby gets a random talent and coat colour. The more cats you have, the higher the price.',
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
      defaultCatName: 'Milk'
    },
    skins: {
      title: 'Cat wardrobe',
      sub: 'Skin for your active pet: {pet}. Switch pets in the “Pets” tab.',
      apply: 'Wear',
      applied: 'Wearing'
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
    fx: { slip: 'Whoops, slippery!', x2: '×2!', boing: 'Boing!' },
    rotate: '📱 Turn your phone sideways — it plays better!',
    mShort: 'm',
    secShort: 's',
    walletTitle: 'Sweets',
    soundTitle: 'Sound'
  },

  es: {
    brand: 'Gato y Pasteles',
    tagline: 'runner pastelero',
    tabs: { home: 'Jugar', upgrades: 'Mejoras', pets: 'Mascotas', skins: 'Aspectos' },
    home: {
      heroTitle: '¡Corre por los pasteles!',
      heroSub: 'Un gato gris con gafas corre por un universo de repostería. Salta los huecos, recoge dulces y cría a tu gatito.',
      play: 'Jugar 🍰',
      best: 'Récord',
      controlsTitle: 'Controles',
      controlJump: 'Saltar',
      controlJumpKeys: 'Espacio / ↑ / W / clic / toque',
      controlPause: 'Pausa',
      controlPauseKeys: 'P / Esc',
      tipCollect: '🍬 Los dulces son moneda para mejoras y nuevos gatitos',
      tipUpgrade: '🚀 Mejora la velocidad y la distancia de salto',
      tipPets: '🐱 Adopta gatitos con cualquier nombre y cámbiales el aspecto',
      tipCupcake: '🍰 Un cupcake da ×2 dulces durante 15 segundos',
      tipFurniture: '🪑 En la silla puedes rebotar, pero la mesa no se puede saltar: ¡cuida tus patas!',
      levelLabel: 'Nivel del gatito',
      stageLabel: 'Etapa',
      xpShort: '{cur} / {need} XP'
    },
    stages: { baby: 'Gatito', teen: 'Adolescente', adult: 'Gato adulto', legend: 'Gato leyenda' },
    up: {
      title: 'Mejoras del gatito',
      sub: 'Los dulces de tus carreras se convierten en velocidad, distancia de salto y magnetismo.',
      growth: 'Crecimiento del gatito',
      xpToNext: '{cur} / {need} XP para el siguiente nivel',
      maxLevel: '¡Nivel máximo!',
      speedName: 'Velocidad',
      speedDesc: 'El gato corre más rápido y vuela más lejos en cada salto.',
      jumpName: 'Distancia de salto',
      jumpDesc: 'Saltos más altos y largos: los huecos anchos se vuelven fáciles.',
      magnetName: 'Imán de dulces',
      magnetDesc: 'Los dulces se acercan a las patas desde más lejos.',
      now: 'Ahora',
      next: 'Después',
      levelShort: 'Nv. {n} / {max}',
      buy: 'Mejorar · {cost} 🍬',
      maxed: 'Máximo',
      kmh: '{v} km/h',
      reach: '{v} m',
      radius: '{v} m'
    },
    stats: { speed: 'Velocidad', jump: 'Salto', luck: 'Suerte' },
    pets: {
      title: 'Mis gatitos',
      sub: 'Adopta gatitos nuevos con dulces y ponles nombre. Cada uno tiene su talento, carácter y aspecto.',
      adoptTitle: 'Adoptar un gatito',
      adoptDesc: 'El nuevo bebé recibe un talento y un color de pelaje al azar. Cuantos más gatos tengas, mayor será el precio.',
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
      defaultCatName: 'Leche'
    },
    skins: {
      title: 'Guardarropa gatuno',
      sub: 'Aspecto para tu mascota activa: {pet}. Cambia de mascota en la pestaña «Mascotas».',
      apply: 'Poner',
      applied: 'Puesto'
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
    fx: { slip: '¡Uy, resbaladizo!', x2: '¡×2!', boing: '¡Boing!' },
    rotate: '📱 Gira el teléfono en horizontal: ¡se juega mucho mejor!',
    mShort: 'm',
    secShort: 's',
    walletTitle: 'Dulces',
    soundTitle: 'Sonido'
  }
};

const SKINS = {
  grey: {
    fur: '#8e97a8', furDark: '#737d92', stripe: '#5b6478', belly: '#e8ebf1', muzzle: '#f3f5f9',
    ear: '#f4a6b8', earOuter: '#8e97a8', eye: '#2e2545', nose: '#f28ba5', outline: '#3b2f4a',
    whisker: 'rgba(255,255,255,.95)', glasses: true,
    name: { ru: 'Серый полосатый', en: 'Grey Tabby', es: 'Atigrado gris' }
  },
  ginger: {
    fur: '#f2a65a', furDark: '#dc8a3e', stripe: '#c26a24', belly: '#fff1dc', muzzle: '#fff6e8',
    ear: '#f7b2b2', eye: '#3a2a1f', nose: '#e87a90', outline: '#4a2f26',
    whisker: 'rgba(255,255,255,.95)', glasses: false,
    name: { ru: 'Рыжик', en: 'Ginger', es: 'Naranja' }
  },
  white: {
    fur: '#f8f4ee', furDark: '#e9e1d5', stripe: '#ddd3c4', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#f7b6c2', eye: '#3f6fb5', nose: '#f28ba5', outline: '#4a4258',
    whisker: 'rgba(160,145,130,.8)', glasses: false,
    name: { ru: 'Молоко', en: 'Milky', es: 'Leche' }
  },
  night: {
    fur: '#47445f', furDark: '#35324a', stripe: '#2b283c', belly: '#f6f2ea', muzzle: '#faf7f1',
    ear: '#e98aa7', eye: '#f4c84a', nose: '#f28ba5', outline: '#231f33',
    whisker: 'rgba(255,255,255,.9)', glasses: false,
    name: { ru: 'Ночка', en: 'Midnight', es: 'Medianoche' }
  },
  siamese: {
    fur: '#f0dfc0', furDark: '#8a6648', stripe: '#8a6648', belly: '#fff6e5', muzzle: '#8a6648',
    ear: '#d9a3a3', earOuter: '#8a6648', eye: '#4d8fd6', nose: '#7a5540', outline: '#4a3828',
    whisker: 'rgba(255,255,255,.9)', glasses: false, mask: true,
    name: { ru: 'Сиам', en: 'Siamese', es: 'Siamés' }
  },
  pink: {
    fur: '#f6a8c6', furDark: '#e681aa', stripe: '#d96a95', belly: '#fff0f6', muzzle: '#fff4f9',
    ear: '#ffe0ec', eye: '#5a2a4a', nose: '#d94f82', outline: '#4a2a3a',
    whisker: 'rgba(255,255,255,.95)', glasses: false,
    name: { ru: 'Клубничка', en: 'Berry', es: 'Fresita' }
  },
  tuxedo: {
    fur: '#363346', furDark: '#2a2739', stripe: '#201d2e', belly: '#ffffff', muzzle: '#ffffff',
    ear: '#f2a0b8', earOuter: '#363346', eye: '#7ad1c2', nose: '#f28ba5', outline: '#1a1726',
    whisker: 'rgba(255,255,255,.85)', glasses: false,
    name: { ru: 'Смокинг', en: 'Tuxedo', es: 'Esmoquin' }
  },
  choco: {
    fur: '#9a6a48', furDark: '#80543a', stripe: '#663f29', belly: '#f7e6d4', muzzle: '#f9ecdd',
    ear: '#f2a6a0', earOuter: '#9a6a48', eye: '#3a2418', nose: '#f28ba5', outline: '#38241b',
    whisker: 'rgba(255,244,230,.9)', glasses: false,
    name: { ru: 'Шоколадка', en: 'Choco', es: 'Chocolatito' }
  },
  peach: {
    fur: '#ffc4a4', furDark: '#f2a986', stripe: '#e08965', belly: '#fff5ed', muzzle: '#fffaf6',
    ear: '#ffd2dc', eye: '#6a3a2a', nose: '#f27f9e', outline: '#4a3028',
    whisker: 'rgba(255,255,255,.95)', glasses: false,
    name: { ru: 'Персик', en: 'Peach', es: 'Melocotón' }
  },
  lemon: {
    fur: '#ffe28c', furDark: '#f4c962', stripe: '#dbaa3e', belly: '#fffbea', muzzle: '#fffdf4',
    ear: '#ffb6c5', earOuter: '#ffe28c', eye: '#5a3a1a', nose: '#f28ba5', outline: '#4a3820',
    whisker: 'rgba(255,255,255,.95)', glasses: true,
    name: { ru: 'Лимончик', en: 'Sunny', es: 'Limoncito' }
  },
  mint: {
    fur: '#a2e8d6', furDark: '#80d2be', stripe: '#59b8a3', belly: '#f2fffb', muzzle: '#f7fffc',
    ear: '#ffc2d4', earOuter: '#a2e8d6', eye: '#2c5a55', nose: '#f28ba5', outline: '#2c4a48',
    whisker: 'rgba(255,255,255,.95)', glasses: false,
    name: { ru: 'Мятка', en: 'Minty', es: 'Menta' }
  },
  lavender: {
    fur: '#c6b3f2', furDark: '#a891e0', stripe: '#8c72cc', belly: '#f5efff', muzzle: '#faf7ff',
    ear: '#ffc2dc', earOuter: '#c6b3f2', eye: '#4a2f7a', nose: '#e77fa3', outline: '#3a2c5a',
    whisker: 'rgba(255,255,255,.95)', glasses: false,
    name: { ru: 'Лаванда', en: 'Lavender', es: 'Lavanda' }
  }
};

const SKIN_ORDER = ['grey', 'ginger', 'white', 'night', 'siamese', 'pink', 'tuxedo', 'choco', 'peach', 'lemon', 'mint', 'lavender'];

/* Таланты котят: талант задаёт характеристики питомца */
const CAT_TRAITS = [
  {
    id: 'classic', weight: 0, rating: { speed: 3, jump: 3, luck: 3 }, base: { speed: 1.00, jump: 1.00, luck: 1.00 },
    name: { ru: 'Спокойный', en: 'Easygoing', es: 'Tranquilo' },
    desc: {
      ru: 'Надёжный полосатый кот без слабостей: ровные скорость, прыжок и удача.',
      en: 'A reliable tabby with no weak spots: balanced speed, jump and luck.',
      es: 'Un atigrado fiable sin puntos débiles: velocidad, salto y suerte equilibrados.'
    }
  },
  {
    id: 'racer', weight: 25, rating: { speed: 5, jump: 2, luck: 3 }, base: { speed: 1.10, jump: 0.97, luck: 1.00 },
    name: { ru: 'Ветерок', en: 'Speedster', es: 'Correcaminos' },
    desc: {
      ru: 'Носится как ветер: +10% скорости, но прыгает чуть ниже.',
      en: 'Runs like the wind: +10% speed, but jumps a little lower.',
      es: 'Corre como el viento: +10 % de velocidad, pero salta algo menos.'
    }
  },
  {
    id: 'jumper', weight: 25, rating: { speed: 2, jump: 5, luck: 3 }, base: { speed: 0.97, jump: 1.12, luck: 1.00 },
    name: { ru: 'Пружинка', en: 'Springer', es: 'Resortito' },
    desc: {
      ru: 'Прыгает выше всех: +12% к прыжку, зато бежит чуть медленнее.',
      en: 'Leaps higher than anyone: +12% jump, but runs a bit slower.',
      es: 'Salta más alto que nadie: +12 % de salto, pero corre algo más lento.'
    }
  },
  {
    id: 'lucky', weight: 20, rating: { speed: 3, jump: 3, luck: 5 }, base: { speed: 1.00, jump: 1.00, luck: 1.25 },
    name: { ru: 'Счастливчик', en: 'Lucky Paws', es: 'Patas de Suerte' },
    desc: {
      ru: 'Сладости сами липнут к лапкам: +25% сладостей.',
      en: 'Sweets stick to their paws: +25% sweets.',
      es: 'Los dulces se pegan a sus patas: +25 % de dulces.'
    }
  },
  {
    id: 'allround', weight: 15, rating: { speed: 4, jump: 4, luck: 4 }, base: { speed: 1.05, jump: 1.05, luck: 1.08 },
    name: { ru: 'Звёздочка', en: 'Little Star', es: 'Estrellita' },
    desc: {
      ru: 'Редкий талант: скорость, прыжок и удача чуть выше обычного.',
      en: 'A rare talent: speed, jump and luck are all a little above average.',
      es: 'Un talento raro: velocidad, salto y suerte un poco por encima de la media.'
    }
  },
  {
    id: 'sweet', weight: 15, rating: { speed: 3, jump: 4, luck: 4 }, base: { speed: 1.01, jump: 1.07, luck: 1.12 },
    name: { ru: 'Лакомка', en: 'Sweet Tooth', es: 'Goloso' },
    desc: {
      ru: 'Любит сладкое: +7% к прыжку и +12% сладостей.',
      en: 'Loves treats: +7% jump and +12% sweets.',
      es: 'Le encantan los dulces: +7 % de salto y +12 % de dulces.'
    }
  }
];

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
  { id: 'jump', icon: '🦘', max: 10, base: 18, step: 14 },
  { id: 'magnet', icon: '🧲', max: 5, base: 20, step: 15 }
];
