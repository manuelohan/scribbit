import { circle, defineTheme, oval, pupil } from '../define';

const r = Math.round;

/** A polygon with softly rounded corners, as one closed stroke (used for the star). */
function roundedPolygon(pts: [number, number][], radii: number[]): string {
  const n = pts.length;
  const toward = (a: [number, number], b: [number, number], d: number): [number, number] => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [r(a[0] + ((b[0] - a[0]) * d) / len), r(a[1] + ((b[1] - a[1]) * d) / len)];
  };
  const corner = (k: number) => {
    const v = pts[k]!;
    const prev = pts[(k + n - 1) % n]!;
    const next = pts[(k + 1) % n]!;
    return { a: toward(v, prev, radii[k]!), v: [r(v[0]), r(v[1])], b: toward(v, next, radii[k]!) };
  };
  const c0 = corner(0);
  let d = `M ${c0.b[0]} ${c0.b[1]}`;
  for (let k = 1; k <= n; k++) {
    const c = corner(k % n);
    d += ` L ${c.a[0]} ${c.a[1]} Q ${c.v[0]} ${c.v[1]} ${c.b[0]} ${c.b[1]}`;
  }
  return `${d} Z`;
}

/** Five-pointed puffy star centred on (cx, cy). */
function puffyStar(cx: number, cy: number, outer: number, inner: number): string {
  const pts: [number, number][] = [];
  const radii: number[] = [];
  for (let i = 0; i < 10; i++) {
    const ang = ((-90 + i * 36) * Math.PI) / 180;
    const rad = i % 2 === 0 ? outer : inner;
    pts.push([cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]);
    radii.push(i % 2 === 0 ? 60 : 24);
  }
  return roundedPolygon(pts, radii);
}

/** A four-pointed twinkle: four little inward curves in one loop. */
function twinkle(cx: number, cy: number, s: number): string {
  const k = r(s * 0.18);
  return `M ${cx} ${cy - s} Q ${cx + k} ${cy - k} ${cx + s} ${cy} Q ${cx + k} ${cy + k} ${cx} ${cy + s} Q ${cx - k} ${cy + k} ${cx - s} ${cy} Q ${cx - k} ${cy - k} ${cx} ${cy - s} Z`;
}

/** A stalk that ends in a little ball: one pencil movement (line, then a loop). */
function stalkBall(from: [number, number], ctrl: [number, number], bx: number, by: number, br: number): string {
  const dx = from[0] - bx;
  const dy = from[1] - by;
  const len = Math.hypot(dx, dy);
  const ex = r(bx + (dx / len) * br);
  const ey = r(by + (dy / len) * br);
  const ox = r(bx - (dx / len) * br);
  const oy = r(by - (dy / len) * br);
  return `M ${from[0]} ${from[1]} Q ${ctrl[0]} ${ctrl[1]} ${ex} ${ey} A ${br} ${br} 0 1 1 ${ox} ${oy} A ${br} ${br} 0 1 1 ${ex} ${ey}`;
}

export default defineTheme('space', [
  // ---------------------------------------------------------------- easy
  {
    slug: 'rocket',
    level: 'easy',
    rig: 'rocket',
    title: { en: 'Happy Rocket', de: 'Fröhliche Rakete', ja: 'にこにこロケット' },
    steps: [
      {
        hint: 'oval',
        strokes: ['M 500 140 C 640 240 620 520 600 700 Q 500 725 400 700 C 380 520 360 240 500 140 Z'],
        say: {
          en: 'Draw a tall rocket shape with a pointy top!',
          de: 'Mal eine lange Rakete mit spitzer Nase!',
          ja: 'とんがった ながい ロケットを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 390, 80)],
        say: {
          en: 'Add a big round window in the middle!',
          de: 'Jetzt ein großes rundes Fenster in die Mitte!',
          ja: 'まんなかに まあるい まどを かいてね',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(470, 378, 18), pupil(530, 378, 18), 'M 472 414 Q 500 438 528 414'],
        say: {
          en: 'Two dot eyes and a happy smile in the window!',
          de: 'Zwei Punktaugen und ein Lächeln ins Fenster!',
          ja: 'まどに てんの めと にっこり くち！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 388 551 Q 300 610 296 760 Q 340 720 400 700',
          'M 612 551 Q 700 610 704 760 Q 660 720 600 700',
          'M 440 708 Q 420 800 468 850 Q 480 820 500 880 Q 520 820 532 850 Q 580 800 560 708',
        ],
        say: {
          en: 'Add two fins and a wiggly flame. Blast off!',
          de: 'Zwei kleine Flügel und eine Zackenflamme. Und los!',
          ja: 'はねと ほのおを かいて、はっしゃ！',
        },
      },
    ],
    anchors: {
      eyes: [[470, 378], [530, 378]],
      fins: [[320, 700], [680, 700]],
      flame: [500, 820],
    },
  },
  {
    slug: 'ringed-planet',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Ring Planet', de: 'Ringplanet', ja: 'わっかの ほし' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 480, 250)],
        say: {
          en: 'Draw a big round planet, like a ball!',
          de: 'Mal einen großen runden Planeten, wie einen Ball!',
          ja: 'まあるい おおきな ほしを かこう！',
        },
      },
      {
        hint: 'oval',
        strokes: ['M 254 433 A 400 110 0 1 0 746 433'],
        say: {
          en: 'Swoop a long ring around its tummy!',
          de: 'Schwing einen langen Ring um seinen Bauch!',
          ja: 'おなかに ながい わっかを ぐるり！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 400, 26), pupil(570, 400, 26), 'M 450 470 Q 500 510 550 470'],
        say: {
          en: 'Two dot eyes and a big smile!',
          de: 'Zwei Punktaugen und ein breites Lächeln!',
          ja: 'てんの めと にっこり くちを かこう',
        },
      },
      {
        hint: 'circle',
        strokes: [oval(395, 315, 36, 24), circle(615, 300, 22), circle(860, 230, 45)],
        say: {
          en: 'Add some round spots and a tiny moon!',
          de: 'Noch ein paar runde Flecken und ein kleiner Mond!',
          ja: 'まるい もようと ちいさな つき！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 400], [570, 400]],
    },
  },
  {
    slug: 'star-friend',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Star Friend', de: 'Sternenfreund', ja: 'ほしの おともだち' },
    steps: [
      {
        hint: 'triangle',
        strokes: [puffyStar(500, 520, 360, 170)],
        say: {
          en: 'Draw a big puffy star with five points!',
          de: 'Mal einen großen, runden Stern mit fünf Zacken!',
          ja: 'とんがりが いつつの ほしを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(450, 485, 22), pupil(550, 485, 22)],
        say: {
          en: 'Now two dot eyes in the middle!',
          de: 'Jetzt zwei Punktaugen in die Mitte!',
          ja: 'まんなかに てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 460 555 Q 500 595 540 555', oval(400, 550, 24, 15), oval(600, 550, 24, 15)],
        say: {
          en: 'Add a happy smile and rosy cheeks!',
          de: 'Dazu ein fröhliches Lächeln und rote Bäckchen!',
          ja: 'にっこり くちと ほっぺを かいてね',
        },
      },
      {
        hint: 'curve',
        strokes: [twinkle(190, 210, 50), twinkle(820, 190, 40), twinkle(850, 720, 36)],
        say: {
          en: 'Add tiny twinkles all around!',
          de: 'Noch kleine Funkelsterne rundherum!',
          ja: 'まわりに きらきらを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[450, 485], [550, 485]],
      arms: [[200, 420], [800, 420]],
      feet: [[300, 780], [700, 780]],
    },
  },
  {
    slug: 'sleepy-moon',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Sleepy Moon', de: 'Schläfriger Mond', ja: 'ねむい おつきさま' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 540, 260)],
        say: {
          en: 'Draw a big round moon!',
          de: 'Mal einen großen runden Mond!',
          ja: 'まあるい おつきさまを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 301 373 C 320 150 620 60 760 200 Q 830 270 850 420 Q 770 320 699 373', circle(860, 457, 38)],
        say: {
          en: 'Give it a floppy sleepy hat with a pom-pom!',
          de: 'Setz ihm eine Schlafmütze mit Bommel auf!',
          ja: 'ぽんぽんの ついた ぼうしを かぶせてね',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 520, 20), pupil(570, 520, 20), 'M 468 590 Q 500 614 532 590'],
        say: {
          en: 'Two little dot eyes and a sleepy smile.',
          de: 'Zwei kleine Punktaugen und ein müdes Lächeln.',
          ja: 'てんの めと ねむそうな くち',
        },
      },
      {
        hint: 'zigzag',
        strokes: [oval(380, 650, 40, 28), circle(640, 690, 26), 'M 850 110 L 920 110 L 850 180 L 920 180'],
        say: {
          en: 'Add two round craters and a big sleepy Z!',
          de: 'Noch zwei runde Krater und ein großes Z!',
          ja: 'まるい あなを ふたつと Zを かこう',
        },
      },
    ],
    anchors: {
      eyes: [[430, 520], [570, 520]],
      ears: [[860, 457]],
    },
  },

  // -------------------------------------------------------------- medium
  {
    slug: 'little-alien',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Little Alien', de: 'Kleines Alien', ja: 'ちいさな うちゅうじん' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 360, 220, 180)],
        say: {
          en: 'Draw a big wide oval for the head!',
          de: 'Mal ein großes, breites Oval für den Kopf!',
          ja: 'よこながの おおきな まるを かこう！',
        },
      },
      {
        hint: 'loop',
        strokes: [stalkBall([420, 192], [395, 140], 336, 84, 28), stalkBall([580, 192], [605, 140], 664, 84, 28)],
        say: {
          en: 'Add two feelers with little balls on top!',
          de: 'Zwei Fühler mit kleinen Kugeln oben drauf!',
          ja: 'まるの ついた アンテナを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(420, 350, 32), pupil(580, 350, 32), 'M 445 440 Q 500 485 555 440'],
        say: {
          en: 'Two big dot eyes and a happy smile!',
          de: 'Zwei große Punktaugen und ein fröhliches Lächeln!',
          ja: 'おおきな てんの めと にっこり くち',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 400 520 Q 330 680 400 760 Q 500 790 600 760 Q 670 680 600 520'],
        say: {
          en: 'Now a small round body under the head!',
          de: 'Jetzt einen kleinen runden Bauch unter den Kopf!',
          ja: 'あたまの したに ちいさな からだ',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 371 609 Q 320 590 300 520 Q 280 470 250 490 Q 230 520 260 580 Q 300 650 365 672',
          'M 629 609 Q 680 590 700 520 Q 720 470 750 490 Q 770 520 740 580 Q 700 650 635 672',
        ],
        say: {
          en: 'Two noodle arms, waving hello!',
          de: 'Zwei Nudelarme, die Hallo winken!',
          ja: 'くねくね うでで こんにちは！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 420 765 Q 400 835 455 835 Q 495 835 480 774', 'M 580 765 Q 600 835 545 835 Q 505 835 520 774'],
        say: {
          en: 'Finish with two round little feet!',
          de: 'Zum Schluss zwei runde kleine Füße!',
          ja: 'さいごに まるい あしを ふたつ！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 350], [580, 350]],
      ears: [[336, 84], [664, 84]],
      arms: [[262, 510], [738, 510]],
      feet: [[455, 820], [545, 820]],
    },
  },
  {
    slug: 'ufo',
    level: 'medium',
    rig: 'rocket',
    title: { en: 'Friendly UFO', de: 'Freundliches Ufo', ja: 'にこにこ ユーフォー' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 560, 330, 110)],
        say: {
          en: 'Draw a big flat oval, like a plate!',
          de: 'Mal ein großes, flaches Oval, wie einen Teller!',
          ja: 'おさらみたいな ひらたい まるを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 340 464 C 340 200 660 200 660 464'],
        say: {
          en: 'Add a round dome on top, like a bubble!',
          de: 'Oben drauf eine runde Kuppel, wie eine Blase!',
          ja: 'うえに まあるい ドームを のせてね',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(450, 370, 22), pupil(550, 370, 22), 'M 462 420 Q 500 452 538 420'],
        say: {
          en: 'Two dot eyes and a smile in the dome!',
          de: 'Zwei Punktaugen und ein Lächeln in die Kuppel!',
          ja: 'ドームに てんの めと にっこり くち',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 173 575 Q 500 680 827 575'],
        say: {
          en: 'Draw a smiley curve across the plate!',
          de: 'Mal einen Bogen quer über den Teller!',
          ja: 'おさらに にっこり せんを ひこう',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(280, 545, 24), circle(500, 560, 24), circle(720, 545, 24)],
        say: {
          en: 'Add three little round lights!',
          de: 'Noch drei kleine runde Lichter!',
          ja: 'ちいさな まるい ライトを みっつ！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 420 667 L 340 860 Q 500 900 660 860 L 580 667'],
        say: {
          en: 'Shine a big light beam down below!',
          de: 'Lass unten einen hellen Lichtstrahl leuchten!',
          ja: 'したに ひかりの ビームを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[450, 370], [550, 370]],
      flame: [500, 800],
    },
  },
  {
    slug: 'astronaut',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Little Astronaut', de: 'Kleiner Astronaut', ja: 'ちびっこ うちゅうひこうし' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 330, 190)],
        say: {
          en: 'Draw a big round helmet, like a bubble!',
          de: 'Mal einen großen runden Helm, wie eine Blase!',
          ja: 'まあるい ヘルメットを かこう！',
        },
      },
      {
        hint: 'oval',
        strokes: [oval(500, 340, 135, 105)],
        say: {
          en: 'Add a wide oval window for the face!',
          de: 'Ein breites Oval als Fenster für das Gesicht!',
          ja: 'かおの まどを よこながの まるで',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(452, 330, 20), pupil(548, 330, 20), 'M 466 378 Q 500 404 534 378'],
        say: {
          en: 'Two dot eyes and a happy smile!',
          de: 'Zwei Punktaugen und ein fröhliches Lächeln!',
          ja: 'てんの めと にっこり くちを かいてね',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 390 485 Q 340 620 380 740 Q 500 770 620 740 Q 660 620 610 485'],
        say: {
          en: 'Now a puffy space suit body!',
          de: 'Jetzt einen dicken Raumanzug-Bauch!',
          ja: 'ふっくら うちゅうふくの からだ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 368 565 Q 270 580 250 680 Q 280 720 320 690 Q 330 650 362 629',
          'M 632 565 Q 730 580 750 680 Q 720 720 680 690 Q 670 650 638 629',
        ],
        say: {
          en: 'Two puffy arms, one on each side!',
          de: 'Zwei dicke Arme, an jeder Seite einen!',
          ja: 'りょうがわに ふっくら うでを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 400 745 Q 390 840 400 860 Q 460 875 480 855 Q 485 800 482 755',
          'M 600 745 Q 610 840 600 860 Q 540 875 520 855 Q 515 800 518 755',
        ],
        say: {
          en: 'Finish with two big moon boots!',
          de: 'Zum Schluss zwei große Mondstiefel!',
          ja: 'さいごに おおきな ブーツを ふたつ！',
        },
      },
    ],
    anchors: {
      eyes: [[452, 330], [548, 330]],
      arms: [[260, 680], [740, 680]],
      feet: [[440, 850], [560, 850]],
    },
  },
  {
    slug: 'moon-rover',
    level: 'medium',
    rig: 'vehicle',
    title: { en: 'Moon Rover', de: 'Mondauto', ja: 'つきの くるま' },
    steps: [
      {
        hint: 'rectangle',
        strokes: ['M 200 420 Q 200 380 240 380 L 760 380 Q 800 380 800 420 L 800 590 Q 800 620 770 620 L 230 620 Q 200 620 200 590 Z'],
        say: {
          en: 'Draw a big box with round corners!',
          de: 'Mal eine große Kiste mit runden Ecken!',
          ja: 'かどの まるい しかくを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(300, 700, 80), circle(500, 700, 80), circle(700, 700, 80)],
        say: {
          en: 'Add three round wheels underneath!',
          de: 'Drunter kommen drei runde Räder!',
          ja: 'したに まるい タイヤを みっつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 480, 24), pupil(570, 480, 24), 'M 450 545 Q 500 580 550 545'],
        say: {
          en: 'Two dot eyes and a big smile!',
          de: 'Zwei Punktaugen und ein breites Lächeln!',
          ja: 'てんの めと にっこり くちを かこう',
        },
      },
      {
        hint: 'loop',
        strokes: [stalkBall([690, 380], [700, 320], 742, 246, 26)],
        say: {
          en: 'Add an antenna with a ball on top!',
          de: 'Eine Antenne mit einer Kugel oben drauf!',
          ja: 'まるの ついた アンテナを かこう',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 300 380 L 300 200 L 420 235 L 300 270'],
        say: {
          en: 'Plant a little flag on the roof!',
          de: 'Steck eine kleine Fahne aufs Dach!',
          ja: 'やねに ちいさな はたを たてよう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(300, 700, 24), circle(500, 700, 24), circle(700, 700, 24)],
        say: {
          en: 'Put a little circle in each wheel!',
          de: 'Mal in jedes Rad einen kleinen Kreis!',
          ja: 'タイヤに ちいさな まるを かいてね',
        },
      },
    ],
    anchors: {
      eyes: [[430, 480], [570, 480]],
      ears: [[742, 246]],
      wheels: [[300, 700], [500, 700], [700, 700]],
    },
  },

  // -------------------------------------------------------------- tricky
  {
    slug: 'space-cat',
    level: 'tricky',
    rig: 'quadruped',
    title: { en: 'Space Cat', de: 'Weltraumkatze', ja: 'うちゅうネコ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 360, 250)],
        say: {
          en: 'Draw a giant round bubble helmet!',
          de: 'Mal einen riesigen runden Blasenhelm!',
          ja: 'おおきな まあるい ヘルメット！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 400, 150)],
        say: {
          en: 'Draw a round cat head inside!',
          de: 'Mal einen runden Katzenkopf hinein!',
          ja: 'なかに まるい ネコの あたま',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 380 312 Q 370 230 395 200 Q 440 230 462 255', 'M 620 312 Q 630 230 605 200 Q 560 230 538 255'],
        say: {
          en: 'Add two pointy ears on top!',
          de: 'Jetzt zwei spitze Ohren oben drauf!',
          ja: 'とがった みみを ふたつ かこう',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(445, 390, 22),
          pupil(555, 390, 22),
          'M 482 445 Q 500 435 518 445 Q 506 465 500 467 Q 494 465 482 445 Z M 500 467 Q 494 500 462 494 M 500 467 Q 506 500 538 494',
        ],
        say: {
          en: 'Two dot eyes, a little nose and a smile!',
          de: 'Zwei Punktaugen, eine kleine Nase und ein Lächeln!',
          ja: 'てんの め、はな、にっこり くち！',
        },
      },
      {
        hint: 'line',
        strokes: ['M 300 410 L 352 440 L 300 470', 'M 700 410 L 648 440 L 700 470'],
        say: {
          en: 'Add whiskers on both cheeks!',
          de: 'Schnurrhaare an beide Backen!',
          ja: 'りょうほうに ひげを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 400 589 Q 350 720 370 850 Q 500 880 630 850 Q 650 720 600 589'],
        say: {
          en: 'Now a round body under the helmet!',
          de: 'Jetzt einen runden Bauch unter den Helm!',
          ja: 'ヘルメットの したに からだ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 635 798 Q 780 800 790 690 Q 790 640 745 650',
          'M 430 860 Q 425 905 462 905 Q 495 905 495 865',
          'M 505 865 Q 505 905 538 905 Q 575 905 570 860',
        ],
        say: {
          en: 'A curly tail and two little paws!',
          de: 'Ein Ringelschwanz und zwei kleine Pfoten!',
          ja: 'くるんと しっぽと ちいさな あし',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 409 555 A 215 215 0 0 1 335 498', circle(500, 740, 36)],
        say: {
          en: 'Add a shiny line and a badge. Ready to fly!',
          de: 'Ein Glanzstrich und ein Abzeichen. Bereit zum Fliegen!',
          ja: 'ぴかっと せんと バッジで できあがり！',
        },
      },
    ],
    anchors: {
      eyes: [[445, 390], [555, 390]],
      ears: [[398, 220], [602, 220]],
      tail: [780, 700],
      feet: [[462, 895], [538, 895]],
    },
  },
  {
    slug: 'rocket-launch',
    level: 'tricky',
    rig: 'rocket',
    title: { en: 'Rocket Blast-Off', de: 'Raketenstart', ja: 'ロケット はっしゃ！' },
    steps: [
      {
        hint: 'oval',
        strokes: ['M 500 90 C 640 190 625 450 600 620 Q 500 645 400 620 C 375 450 360 190 500 90 Z'],
        say: {
          en: 'Draw a tall rocket with a pointy nose!',
          de: 'Mal eine hohe Rakete mit spitzer Nase!',
          ja: 'とんがった ながい ロケットを かこう',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 340, 78)],
        say: {
          en: 'Add a big round window!',
          de: 'Ein großes rundes Fenster dazu!',
          ja: 'まあるい まどを かいてね',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(472, 328, 14), pupil(528, 328, 14), 'M 474 364 Q 500 386 526 364'],
        say: {
          en: 'Two dot eyes and a smile in the window!',
          de: 'Zwei Punktaugen und ein Lächeln ins Fenster!',
          ja: 'まどに てんの めと にっこり くち',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 433 167 Q 500 200 567 167'],
        say: {
          en: 'Draw a curve across the pointy top!',
          de: 'Mal einen Bogen über die Spitze!',
          ja: 'とんがりに カーブの せんを ひこう',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 385 480 Q 300 540 296 690 Q 340 650 400 620', 'M 615 480 Q 700 540 704 690 Q 660 650 600 620'],
        say: {
          en: 'Add a fin on each side!',
          de: 'An jede Seite einen Flügel!',
          ja: 'りょうがわに はねを かこう',
        },
      },
      {
        hint: 'zigzag',
        strokes: ['M 440 628 Q 420 710 465 760 Q 478 735 500 790 Q 522 735 535 760 Q 580 710 560 628'],
        say: {
          en: 'Now a big wiggly flame at the bottom!',
          de: 'Jetzt unten eine große Zackenflamme!',
          ja: 'したに おおきな ほのおを かこう！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 200 880 Q 150 860 180 820 Q 170 770 230 770 Q 260 720 320 750 Q 370 730 390 780 Q 440 790 430 840 Q 450 880 400 880 Z',
          'M 800 880 Q 850 860 820 820 Q 830 770 770 770 Q 740 720 680 750 Q 630 730 610 780 Q 560 790 570 840 Q 550 880 600 880 Z',
        ],
        say: {
          en: 'Puff, puff! Draw two fluffy clouds!',
          de: 'Puff, puff! Mal zwei flauschige Wolken!',
          ja: 'もくもく くもを ふたつ かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [twinkle(200, 230, 50), twinkle(810, 200, 42), twinkle(820, 520, 34)],
        say: {
          en: 'Add twinkly stars. Three, two, one, blast off!',
          de: 'Noch Funkelsterne. Drei, zwei, eins, los!',
          ja: 'きらきら ほし！ さん、に、いち、はっしゃ！',
        },
      },
    ],
    anchors: {
      eyes: [[472, 328], [528, 328]],
      fins: [[320, 650], [680, 650]],
      flame: [500, 720],
    },
  },
]);
