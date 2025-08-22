const isUpper = (word: string): boolean => {
  return (
    Boolean(word) &&
    word.split('').every(char => char === char.toUpperCase()) &&
    word.toLowerCase() !== word.toUpperCase()
  );
};

const toLatinWord = (word: string): string => {
  if (typeof word !== 'string') {
    return '';
  }

  if (isUpper(word)) {
    return toLatinWord(word.toLowerCase()).toUpperCase();
  }
  const chars = {
    А: 'A',
    а: 'a',
    Б: 'B',
    б: 'b',
    В: 'V',
    в: 'v',
    Г: 'G',
    г: 'g',
    Д: 'D',
    д: 'd',
    Е: 'Ye',
    е: 'e',
    Ё: 'Yо',
    ё: 'yo',
    Ж: 'J',
    ж: 'j',
    З: 'Z',
    з: 'z',
    И: 'I',
    и: 'i',
    Ы: 'I',
    ы: 'i',
    Й: 'Y',
    й: 'y',
    К: 'K',
    к: 'k',
    Л: 'L',
    л: 'l',
    М: 'M',
    м: 'm',
    Н: 'N',
    н: 'n',
    О: 'O',
    о: 'o',
    П: 'P',
    п: 'p',
    Р: 'R',
    р: 'r',
    С: 'S',
    с: 's',
    Т: 'T',
    т: 't',
    У: 'U',
    у: 'u',
    Ф: 'F',
    ф: 'f',
    Х: 'X',
    х: 'x',
    Ц: 'TS',
    ц: 'ts',
    Ч: 'Ch',
    ч: 'ch',
    Ш: 'Sh',
    ш: 'sh',
    Ъ: 'ʼ',
    ъ: 'ʼ',
    Ь: '',
    ь: '',
    Э: 'E',
    э: 'e',
    Ю: 'Yu',
    ю: 'yu',
    Я: 'Ya',
    я: 'ya',
    Ў: 'Oʻ',
    ў: 'oʻ',
    Қ: 'Q',
    қ: 'q',
    Ғ: 'Gʼ',
    ғ: 'gʼ',
    Ҳ: 'H',
    ҳ: 'h'
  };
  let answer = '';
  const textChars = word.split('') as (keyof typeof chars)[];
  textChars.forEach((el, index) => {
    if (el == 'е' && index == 0) {
      answer += 'ye';
    } else if (el == 'Е' && index == 0) {
      answer += 'Ye';
    } else if (chars[el]) {
      answer += chars[el];
    } else {
      answer += el;
    }
  });
  return answer;
};

const toLatin = (text: string): string => {
  if (typeof text !== 'string') {
    return '';
  }

  const words = text.split(' ');

  return words.map(word => toLatinWord(word)).join(' ');
};

const toCyrillWord = (word: string): string => {
  if (typeof word !== 'string') return '';

  // Agar hamma harflar katta bo‘lsa, pastga tushirib, keyin katta qilib qaytaramiz
  if (isUpper(word)) {
    return toCyrillWord(word.toLowerCase()).toUpperCase();
  }

  const chars: Record<string, string> = {
    A: 'А',
    a: 'а',
    B: 'Б',
    b: 'б',
    D: 'Д',
    d: 'д',
    E: 'Е',
    e: 'е',
    F: 'Ф',
    f: 'ф',
    G: 'Г',
    g: 'г',
    H: 'Ҳ',
    h: 'ҳ',
    I: 'И',
    i: 'и',
    J: 'Ж',
    j: 'ж',
    K: 'К',
    k: 'к',
    L: 'Л',
    l: 'л',
    M: 'М',
    m: 'м',
    N: 'Н',
    n: 'н',
    O: 'О',
    o: 'о',
    P: 'П',
    p: 'п',
    Q: 'Қ',
    q: 'қ',
    R: 'Р',
    r: 'р',
    S: 'С',
    s: 'с',
    T: 'Т',
    t: 'т',
    U: 'У',
    u: 'у',
    V: 'В',
    v: 'в',
    X: 'Х',
    x: 'х',
    Y: 'Й',
    y: 'й',
    Z: 'З',
    z: 'з',
    // maxsus harflar (ikki belgili yoki aksentli)
    ch: 'ч',
    Ch: 'Ч',
    CH: 'Ч',
    sh: 'ш',
    Sh: 'Ш',
    SH: 'Ш',
    ye: 'е',
    Ye: 'Е',
    YE: 'Е',
    yo: 'ё',
    Yo: 'Ё',
    YO: 'Ё',
    ts: 'ц',
    Ts: 'Ц',
    TS: 'Ц',
    ya: 'я',
    Ya: 'Я',
    YA: 'Я',
    yu: 'ю',
    Yu: 'Ю',
    YU: 'Ю',
    "g'": 'ғ',
    "G'": 'Ғ',
    'g`': 'ғ',
    'G`': 'Ғ',
    'g‘': 'ғ',
    'G‘': 'Ғ',
    gʼ: 'ғ',
    Gʼ: 'Ғ',
    gʻ: 'ғ',
    Gʻ: 'Ғ',
    "o'": 'ў',
    "O'": 'Ў',
    'o`': 'ў',
    'O`': 'Ў',
    'o‘': 'ў',
    'O‘': 'Ў',
    oʼ: 'ў',
    Oʼ: 'Ў',
    oʻ: 'ў',
    Oʻ: 'Ў',
    '’': 'ъ',
    "'": 'ъ',
    '`': 'ъ',
    ʻ: 'ъ',
    ʼ: 'ъ'
  };

  const exceptions = Object.keys(chars).filter(k => k.length > 1);
  const charsArr = word.split('');
  let answer = '';

  for (let i = 0; i < charsArr.length; i++) {
    const curr = charsArr[i];
    const next = charsArr[i + 1] || '';
    const pair = curr + next;

    // 2-belgili maxsus harflarni tekshirish (masalan: ch, sh, g‘, o‘)
    if (exceptions.includes(pair)) {
      answer += chars[pair];
      i++; // 2 ta harfni o‘qib bo‘ldi
    }
    // e boshida bo‘lsa "э"
    else if (curr === 'e' && i === 0) {
      answer += 'э';
    } else if (curr === 'E' && i === 0) {
      answer += 'Э';
    }
    // stop belgilar (ʼ, ', `, ʽ, etc.)
    else if (chars[curr]) {
      answer += chars[curr];
    } else {
      answer += curr; // xarita topilmasa, asl harfni yoz
    }
  }

  return answer;
};

const toCyrill = (text: string): string => {
  if (typeof text !== 'string') {
    return '';
  }

  const words = text.split(' ');

  return words.map(word => toCyrillWord(word)).join(' ');
};

export { toLatin, toCyrill };
