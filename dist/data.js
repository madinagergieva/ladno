export const CHORDS = {
  Em: { frets: [0,2,2,0,0,0], fingers: [0,2,3,0,0,0], name: 'Ми минор' },
  Am: { frets: [-1,0,2,2,1,0], fingers: [0,0,2,3,1,0], name: 'Ля минор' },
  C: { frets: [-1,3,2,0,1,0], fingers: [0,3,2,0,1,0], name: 'До мажор' },
  G: { frets: [3,2,0,0,0,3], fingers: [2,1,0,0,0,3], name: 'Соль мажор' },
  D: { frets: [-1,-1,0,2,3,2], fingers: [0,0,0,1,3,2], name: 'Ре мажор' },
  Dm: { frets: [-1,-1,0,2,3,1], fingers: [0,0,0,2,3,1], name: 'Ре минор' },
  A: { frets: [-1,0,2,2,2,0], fingers: [0,0,1,2,3,0], name: 'Ля мажор' },
  E: { frets: [0,2,2,1,0,0], fingers: [0,2,3,1,0,0], name: 'Ми мажор' }
};

// Original practice notes; chord sets checked against the linked beginner arrangements.
// The drill is an exercise using the song's chords, not a complete song transcription.
export const SONGS = [
  { id: 'sun', videoId: 'Z4jQ4hZfk00', title: 'Звезда по имени Солнце', artist: 'Кино', lang: 'ru', genre: 'Русский рок', chords: ['Am','C','Dm','G'], drill: ['Am','C','Dm','G'], bpm: 60, minutes: 12, art: 'sun', color: '#e9b574',
    note: 'Четыре открытых аккорда и знакомая мелодия. Хороший повод подружиться с Dm.',
    tip: 'На Dm начинайте удар с четвёртой струны. Сначала переставляйте пальцы без боя, затем добавьте ровные удары.',
    arrangement: 'Открытые аккорды, без каподастра. Во вступлении оригинала есть дополнительные приёмы: начните с аккомпанемента.',
    source: 'https://akkords.pro/songs/kino/zvezda-po-imeni-solnce/', sourceName: 'AKKORDS.PRO' },
  { id: 'birds', videoId: 'HNBCVM4KbUM', title: 'Three Little Birds', artist: 'Bob Marley', lang: 'en', genre: 'Регги', chords: ['A','D','E'], drill: ['A','D','A','E'], bpm: 60, minutes: 10, art: 'birds', color: '#d8e6a3',
    note: 'Три аккорда и солнечное настроение. Начните с простого боя, а регги добавите позже.',
    tip: 'Считайте вслух до четырёх. Пока меняйте аккорд один раз за такт и сохраняйте ровное движение правой руки.',
    arrangement: 'Упрощённое сопровождение на A, D и E. Без каподастра; регги-ритм можно освоить отдельно.',
    source: 'https://goodguitarist.com/youtube-post/three-little-birds-guitar-tutorial-bob-marley/', sourceName: 'Good Guitarist' },
  { id: 'cigarettes', videoId: 'w7GTLIhNO1g', title: 'Пачка сигарет', artist: 'Кино', lang: 'ru', genre: 'Русский рок', chords: ['Am','C','D','Em'], drill: ['Am','C','D','Em'], bpm: 65, minutes: 12, art: 'night', color: '#bfc8e3',
    note: 'Знакомые открытые формы и повторяющиеся переходы. Можно сосредоточиться на ритме.',
    tip: 'Переход C–D потренируйте отдельно в течение минуты. Лучше медленно и ровно, чем быстро с остановками.',
    arrangement: 'Открытые аккорды в ми миноре, без каподастра. Схема ниже нужна для тренировки переходов.',
    source: 'https://guitardo.ru/blog/razbor-pesni-kino-pachka-sigaret/', sourceName: 'Guitardo' },
  { id: 'stand', videoId: 'b-D5yAAXYng', title: 'Stand by Me', artist: 'Ben E. King', lang: 'en', genre: 'Соул', chords: ['G','Em','C','D'], drill: ['G','Em','C','D'], bpm: 60, minutes: 10, art: 'flower', color: '#ebc6b6',
    note: 'Мягкий ритм и четыре аккорда, к которым приятно возвращаться.',
    tip: 'Отрабатывайте G–Em, не поднимая пальцы далеко от грифа. Басовую линию пока можно пропустить.',
    arrangement: 'Учебная версия в соль мажоре. Для тональности оригинала нужен каподастр на 2-м ладу.',
    source: 'https://nationalguitaracademy.com/wp-content/uploads/2016/05/How-To-Play-Acoustic-Guitar.pdf#page=23', sourceName: 'National Guitar Academy · PDF' },
  { id: 'exit', videoId: 'SDTD4pL0mLc', title: 'Выхода нет', artist: 'Сплин', lang: 'ru', genre: 'Русский рок', chords: ['Em','C','G','D'], drill: ['Em','C','G','D'], bpm: 60, minutes: 12, art: 'window', color: '#bdd8d9',
    note: 'Все формы открытые. Отличная практика переходов между четырьмя основными аккордами.',
    tip: 'Начните с одного удара на аккорд. Когда переходы станут уверенными, играйте четыре удара вниз.',
    arrangement: 'Открытые аккорды, без каподастра. Порядок аккордов в куплете и припеве отличается — смотрите разбор.',
    source: 'https://musicaccord.ru/songs/splin-vyhoda-net/', sourceName: 'Musicaccord' },
  { id: 'heaven', videoId: 'rm9coqlk8fY', title: 'Knockin’ on Heaven’s Door', artist: 'Bob Dylan', lang: 'en', genre: 'Фолк-рок', chords: ['G','D','Am','C'], drill: ['G','D','Am','Am','G','D','C','C'], bpm: 60, minutes: 12, art: 'door', color: '#d6c6e5',
    note: 'Спокойное сопровождение, четыре аккорда и достаточно времени на перестановку пальцев.',
    tip: 'Разделите упражнение на две половины. Во второй вместо Am появляется C — прислушайтесь к разнице.',
    arrangement: 'Упрощённая акустическая версия на G, D, Am и C. Без соло и дополнительных украшений.',
    source: 'https://www.andyguitar.co.uk/videos/lesson-2-knockin-on-heavens-door', sourceName: 'Andy Guitar' },
  { id: 'love', videoId: '0pGOFX1D_jg', title: 'Love Me Do', artist: 'The Beatles', lang: 'en', genre: 'Поп-рок', chords: ['A','D','E'], drill: ['A','D','A','E'], bpm: 65, minutes: 10, art: 'heart', color: '#efb4ae',
    note: 'Небольшой набор аккордов для большой классики. Удобно учить после Three Little Birds.',
    tip: 'Добавьте чуть более заметный удар на вторую долю. Акцент делайте движением руки, без лишнего напряжения.',
    arrangement: 'Учебная версия JustinGuitar на A, D и E без каподастра, в другой тональности относительно записи.',
    source: 'https://www.justinguitar.com/songs/the-beatles-love-me-do-chords-tabs-guitar-lesson-bs-108', sourceName: 'JustinGuitar' },
  { id: 'plane', videoId: 'SneCkM0bJq0', title: 'Leaving on a Jet Plane', artist: 'John Denver', lang: 'en', genre: 'Фолк', chords: ['G','C','D'], drill: ['G','C','G','C','G','C','D','D'], bpm: 60, minutes: 10, art: 'plane', color: '#bfd8eb',
    note: 'Три открытых аккорда и неторопливое начало для первого акустического репертуара.',
    tip: 'Перед переходом на C представьте форму пальцев. Первые повторы сыграйте одним ударом вниз за такт.',
    arrangement: 'Учебное сопровождение в соль мажоре. Без каподастра, с упрощённым ритмом.',
    source: 'https://www.justinguitar.com/songs/john-denver-leaving-on-a-jet-plane-chords-tabs-guitar-lesson-sg-049', sourceName: 'JustinGuitar' },
  { id: 'moon', videoId: 'h0dBzkI6Y0w', title: 'Bad Moon Rising', artist: 'Creedence Clearwater Revival', lang: 'en', genre: 'Рок', chords: ['D','A','G'], drill: ['D','A','G','D'], bpm: 60, minutes: 12, art: 'moon', color: '#cdc6eb',
    note: 'Всего три аккорда. Скорость оригинала оставим на потом — сейчас важнее чистые переходы.',
    tip: 'В оригинале аккорды меняются быстро. В упражнении держите каждый по целому такту и ускоряйтесь постепенно.',
    arrangement: 'Облегчённая версия на D, A и G. Учебный темп значительно медленнее записи.',
    source: 'https://www.simpleguitar.com/blog/howtoplaybadmoonrising', sourceName: 'Simple Guitar' }
];

export const TIPS = [
  ['Медленнее — тоже музыка', 'Начните с 60 ударов в минуту. Чистый переход между двумя аккордами полезнее, чем целая песня с остановками.'],
  ['Одна минута на переход', 'Выберите два аккорда и спокойно меняйте их в течение минуты. Завтра повторите — пальцам нужно время.'],
  ['Сначала настройтесь', 'Перед занятием настройте гитару тюнером: E–A–D–G–B–E от толстой струны к тонкой.'],
  ['Пусть звучит каждая струна', 'Зажмите аккорд и проведите по струнам по одной. Если звук глухой, придвиньте палец ближе к металлическому порожку.'],
  ['Небольшие шаги работают', 'Не обязательно разучивать всё сразу. Сегодня достаточно пары уверенных переходов и любимого припева.']
];

// Traditional melodies, simplified accompaniment in open positions.
SONGS.push({
  id:'birch',title:'Во поле берёза стояла',artist:'Русская народная песня',lang:'ru',genre:'Народная',
  chords:['Am','G','C','E'],drill:['Am','G','C','E','Am'],bpm:70,minutes:10,art:'flower',color:'#d2e3b6',
  note:'Сначала спойте первую строку и сыграйте по одному удару на каждую смену.',
  tip:'Оставляйте первый палец рядом с грифом при переходе с E на Am.',
  arrangement:'Учебный вариант в ля миноре.',source:'https://ru.wikipedia.org/wiki/Во_поле_берёза_стояла',sourceName:'О песне',
  sheet:`# Куплет 1
[Am]Во поле бе[G]рёза сто[C]яла,
[Am]Во поле ку[G]дрявая сто[C]яла.
[Am]Люли, [E]люли, сто[Am]яла,
[Am]Люли, [E]люли, сто[Am]яла.

# Куплет 2
[Am]Некому бе[G]рёзу зало[C]мати,
[Am]Некому ку[G]дряву зало[C]мати.
[Am]Люли, [E]люли, зало[Am]мати,
[Am]Люли, [E]люли, зало[Am]мати.

# Куплет 3
[Am]Я ж пойду, по[G]гуляю, по[C]гуляю,
[Am]Белую бе[G]рёзу зало[C]маю.
[Am]Люли, [E]люли, зало[Am]маю,
[Am]Люли, [E]люли, зало[Am]маю.`
},{
  id:'clementine', title:'Oh My Darling, Clementine',artist:'Американская народная песня',lang:'en',genre:'Фолк',
  chords:['G','D','C'],drill:['G','D','G','C','G','D','G'],bpm:72,minutes:10,art:'sun',color:'#f5cb92',
  note:'Попробуйте напевать мелодию и считать до трёх. В упражнении отдельно отработайте формы на четыре счёта.',
  tip:'Переходите с G на D без спешки, сначала поставьте указательный палец.',
  arrangement:'Короткая версия в соль мажоре, размер песни 3/4.',source:'https://en.wikipedia.org/wiki/Oh_My_Darling,_Clementine',sourceName:'О песне',
  sheet:`# Куплет 1
In a [G]cavern, in a canyon,
Excavating for a [D]mine,
Dwelt a [G]miner, forty-[C]niner,
And his [G]daughter [D]Clemen[G]tine.

# Припев · после каждого куплета
Oh my [G]darling, oh my darling,
Oh my darling Clemen[D]tine!
You are [G]lost and gone for[C]ever,
Dreadful [G]sorry, [D]Clemen[G]tine.

# Куплет 2
Light she [G]was and like a fairy,
And her shoes were number [D]nine,
Herring [G]boxes without [C]topses,
Sandals [G]were for [D]Clemen[G]tine.`
});
