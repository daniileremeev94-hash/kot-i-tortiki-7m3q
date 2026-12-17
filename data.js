/* ============ ДАННЫЕ ИГРЫ: языки, скины, питомцы, оформление ============ */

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
      tipCollect: '🍬 Сладости — валюта для прокачки и новых котов',
      tipUpgrade: '🚀 Качай скорость и дальность прыжка',
      tipPets: '🐱 Заводи питомцев и меняй им скины',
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
      title: 'Твои питомцы',
      sub: 'У каждого кота свой характер и бонусы. Заведи нового друга за сладости — а скин ему можно сменить в любой момент.',
      active: 'Бежит сейчас',
      choose: 'Выбрать',
      adopt: 'Завести · {cost} 🍬',
      poor: 'Нужно ещё {n} 🍬',
      skinsBtn: 'Скины',
      bonus: 'Бонусы'
    },
    skins: {
      title: 'Гардероб котика',
      sub: 'Скин для активного питомца: {pet}. Сменить питомца можно во вкладке «Питомцы».',
      apply: 'Надеть',
      applied: 'Надето'
    },
    over: {
      title: 'Ой! Котик наелся тортиков и упал 🙀',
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
    rotate: '📱 Поверни телефон горизонтально — так удобнее играть!',
    mShort: 'м',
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
      tipCollect: '🍬 Sweets are currency for upgrades and new cats',
      tipUpgrade: '🚀 Upgrade speed and jump distance',
      tipPets: '🐱 Adopt pets and change their skins',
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
      title: 'Your pets',
      sub: 'Every cat has a personality and bonuses. Adopt a new friend with sweets — and change their skin whenever you like.',
      active: 'Running now',
      choose: 'Choose',
      adopt: 'Adopt · {cost} 🍬',
      poor: 'Need {n} more 🍬',
      skinsBtn: 'Skins',
      bonus: 'Bonuses'
    },
    skins: {
      title: 'Cat wardrobe',
      sub: 'Skin for your active pet: {pet}. Switch pets in the “Pets” tab.',
      apply: 'Wear',
      applied: 'Wearing'
    },
    over: {
      title: 'Oops! The cat got full of cake and fell 🙀',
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
    rotate: '📱 Turn your phone sideways — it plays better!',
    mShort: 'm',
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
      tipCollect: '🍬 Los dulces son moneda para mejoras y nuevos gatos',
      tipUpgrade: '🚀 Mejora la velocidad y la distancia de salto',
      tipPets: '🐱 Adopta mascotas y cámbiales el aspecto',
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
      title: 'Tus mascotas',
      sub: 'Cada gato tiene su carácter y sus ventajas. Adopta un nuevo amigo con dulces y cámbiale el aspecto cuando quieras.',
      active: 'Corriendo ahora',
      choose: 'Elegir',
      adopt: 'Adoptar · {cost} 🍬',
      poor: 'Faltan {n} 🍬',
      skinsBtn: 'Aspectos',
      bonus: 'Ventajas'
    },
    skins: {
      title: 'Guardarropa gatuno',
      sub: 'Aspecto para tu mascota activa: {pet}. Cambia de mascota en la pestaña «Mascotas».',
      apply: 'Poner',
      applied: 'Puesto'
    },
    over: {
      title: '¡Uy! El gato se llenó de pastel y se cayó 🙀',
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
    rotate: '📱 Gira el teléfono en horizontal: ¡se juega mucho mejor!',
    mShort: 'm',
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
  }
};

const SKIN_ORDER = ['grey', 'ginger', 'white', 'night', 'siamese', 'pink'];

const PETS = [
  {
    id: 'milk', cost: 0, defaultSkin: 'grey',
    base: { speed: 1.00, jump: 1.00, luck: 1.00 },
    rating: { speed: 3, jump: 3, luck: 3 },
    name: { ru: 'Молоко', en: 'Milk', es: 'Leche' },
    desc: {
      ru: 'Спокойный и надёжный серый полосатый кот. Любит очки и тортики.',
      en: 'A calm, reliable grey tabby who loves glasses and cake.',
      es: 'Un gato atigrado tranquilo y fiable al que le encantan las gafas y los pasteles.'
    }
  },
  {
    id: 'pudding', cost: 60, defaultSkin: 'ginger',
    base: { speed: 1.08, jump: 0.96, luck: 1.00 },
    rating: { speed: 4, jump: 2, luck: 3 },
    name: { ru: 'Пудинг', en: 'Pudding', es: 'Flan' },
    desc: {
      ru: 'Быстрый рыжий сладкоежка. Прыгает чуть ниже, зато несётся как ветер.',
      en: 'A speedy ginger sweet-tooth. Jumps a bit lower, but runs like the wind.',
      es: 'Un goloso naranja muy rápido. Salta un poco menos, pero corre como el viento.'
    }
  },
  {
    id: 'eclair', cost: 150, defaultSkin: 'white',
    base: { speed: 0.96, jump: 1.14, luck: 1.00 },
    rating: { speed: 2, jump: 4, luck: 3 },
    name: { ru: 'Эклер', en: 'Éclair', es: 'Eclair' },
    desc: {
      ru: 'Белоснежный прыгун. Прыгает выше всех, но бежит чуть медленнее.',
      en: 'A snow-white jumper. Leaps higher than anyone, but runs a little slower.',
      es: 'Un saltador blanco como la nieve. Salta más alto que nadie, pero corre algo más lento.'
    }
  },
  {
    id: 'marmalade', cost: 280, defaultSkin: 'pink',
    base: { speed: 1.00, jump: 1.00, luck: 1.25 },
    rating: { speed: 3, jump: 3, luck: 5 },
    name: { ru: 'Мармелад', en: 'Marmalade', es: 'Mermelada' },
    desc: {
      ru: 'Душа компании и счастливчик: сладости сами липнут к лапкам (+25% сладостей).',
      en: 'A lucky charmer: sweets stick to their paws (+25% sweets).',
      es: 'Un encantador con suerte: los dulces se pegan a sus patas (+25 % de dulces).'
    }
  },
  {
    id: 'nochka', cost: 450, defaultSkin: 'night',
    base: { speed: 1.09, jump: 1.08, luck: 1.04 },
    rating: { speed: 5, jump: 4, luck: 4 },
    name: { ru: 'Ночка', en: 'Midnight', es: 'Noche' },
    desc: {
      ru: 'Ночной аристократ в смокинге. Быстрый, прыгучий и с лёгкой хитринкой.',
      en: 'A nocturnal aristocrat in a tuxedo. Fast, bouncy and a little sly.',
      es: 'Un aristócrata nocturno de esmoquin. Rápido, saltarín y algo astuto.'
    }
  }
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
  candy:   { value: 1, r: 14, color: '#ff7fa8' },
  lollipop:{ value: 2, r: 15, color: '#7fd8cf' },
  macaron: { value: 3, r: 15, color: '#c9b6ff' },
  donut:   { value: 5, r: 16, color: '#ffb36b' }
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
