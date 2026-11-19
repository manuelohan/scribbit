import { circle, defineTheme, oval, pupil, type LessonSource } from '../define';

// Local path helpers. All output uses absolute M L Q A Z with integer coordinates.

/** Rounded rectangle as one closed stroke, starting at the top-left. */
function rrect(x1: number, y1: number, x2: number, y2: number, r: number): string {
  return `M ${x1 + r} ${y1} L ${x2 - r} ${y1} Q ${x2} ${y1} ${x2} ${y1 + r} L ${x2} ${y2 - r} Q ${x2} ${y2} ${x2 - r} ${y2} L ${x1 + r} ${y2} Q ${x1} ${y2} ${x1} ${y2 - r} L ${x1} ${y1 + r} Q ${x1} ${y1} ${x1 + r} ${y1} Z`;
}

/** The visible part of a wheel hanging below a body line: a U-curve that starts and ends on the line. */
function wheel(cx: number, lineY: number, r: number, drop: number): string {
  const dx = Math.round(Math.sqrt(r * r - drop * drop));
  return `M ${cx - dx} ${lineY} A ${r} ${r} 0 1 0 ${cx + dx} ${lineY}`;
}

/** Moves a whole lesson (strokes and anchors) so the drawing sits centred. */
function move(lesson: LessonSource, dx: number, dy: number): LessonSource {
  const shiftPath = (d: string): string => {
    const tokens = d.match(/[MLQCAZ]|-?\d+(?:\.\d+)?/g) ?? [];
    const out: string[] = [];
    let cmd = '';
    let arg = 0;
    for (const t of tokens) {
      if (/[MLQCAZ]/.test(t)) {
        cmd = t;
        arg = 0;
        out.push(t);
        continue;
      }
      const n = Number(t);
      let v = n;
      if (cmd === 'A') {
        const k = arg % 7;
        if (k === 5) v = n + dx;
        if (k === 6) v = n + dy;
      } else {
        v = arg % 2 === 0 ? n + dx : n + dy;
      }
      arg++;
      out.push(String(Math.round(v)));
    }
    return out.join(' ');
  };
  const pt = ([x, y]: [number, number]): [number, number] => [x + dx, y + dy];
  const a = lesson.anchors;
  return {
    ...lesson,
    steps: lesson.steps.map((s) => ({ ...s, strokes: s.strokes.map(shiftPath) })),
    anchors: {
      eyes: a.eyes.map(pt),
      ...(a.ears ? { ears: a.ears.map(pt) } : {}),
      ...(a.tail ? { tail: pt(a.tail) } : {}),
      ...(a.feet ? { feet: a.feet.map(pt) } : {}),
      ...(a.fins ? { fins: a.fins.map(pt) } : {}),
      ...(a.wheels ? { wheels: a.wheels.map(pt) } : {}),
      ...(a.flame ? { flame: pt(a.flame) } : {}),
      ...(a.arms ? { arms: a.arms.map(pt) } : {}),
    },
  };
}

export default defineTheme('vehicles', [
  // ───────────── easy ─────────────
  move(
    {
      slug: 'little-car',
      level: 'easy',
      rig: 'vehicle',
      title: { en: 'Little Car', de: 'Kleines Auto', ja: 'ちいさな くるま' },
      steps: [
        {
          hint: 'curve',
          strokes: [
            'M 150 640 L 850 640 Q 870 520 790 500 L 720 490 Q 660 330 520 330 Q 380 330 330 490 L 230 500 Q 140 520 150 640 Z',
          ],
          say: {
            en: 'Draw a long, bumpy car body, like a loaf of bread!',
            de: 'Mal einen langen, runden Autobauch, wie ein Brot!',
            ja: 'パンみたいな くるまの からだを かこう！',
          },
        },
        {
          hint: 'curve',
          strokes: [wheel(300, 640, 80, 10), wheel(700, 640, 80, 10)],
          say: {
            en: 'Add two round wheels underneath, like big smiles!',
            de: 'Unten kommen zwei runde Räder dran, wie zwei Lächeln!',
            ja: 'したに まるい タイヤを ふたつ かこう！',
          },
        },
        {
          hint: 'dot',
          strokes: ['M 385 480 Q 405 378 520 378 Q 635 378 668 480 Z', pupil(475, 438, 22), pupil(575, 438, 22)],
          say: {
            en: 'Draw a round window with two dot eyes inside!',
            de: 'Ein rundes Fenster mit zwei Punktaugen darin!',
            ja: 'まどを かいて、てんの めを ふたつ！',
          },
        },
        {
          hint: 'curve',
          strokes: ['M 470 545 Q 520 590 570 545', circle(300, 682, 18), circle(700, 682, 18)],
          say: {
            en: 'Give it a happy smile and dots on the wheels!',
            de: 'Noch ein Lächeln und Kreise auf die Räder!',
            ja: 'にっこり くちと タイヤの まるを かこう！',
          },
        },
      ],
      anchors: {
        eyes: [[475, 438], [575, 438]],
        wheels: [[300, 660], [700, 660]],
      },
    },
    0,
    -30,
  ),
  {
    slug: 'sailboat',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Little Sailboat', de: 'Kleines Segelboot', ja: 'ちいさな ヨット' },
    steps: [
      {
        hint: 'curve',
        strokes: ['M 180 620 L 820 620 Q 770 800 500 800 Q 230 800 180 620 Z'],
        say: {
          en: 'Draw a boat shape, like a big round bowl!',
          de: 'Mal ein Boot, wie eine große runde Schüssel!',
          ja: 'おわんみたいな ふねを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(420, 685, 20), pupil(580, 685, 20), 'M 450 725 Q 500 760 550 725'],
        say: {
          en: 'Add two dot eyes and a happy smile!',
          de: 'Zwei Punktaugen und ein fröhliches Lächeln dazu!',
          ja: 'てんの めと にっこり くちを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 500 620 L 500 120',
          'M 504 185 Q 690 370 780 590 L 504 590',
          'M 496 250 Q 360 420 290 590 L 496 590',
        ],
        say: {
          en: 'Draw a tall mast and two triangle sails!',
          de: 'Jetzt ein hoher Mast und zwei Dreiecksegel!',
          ja: 'ながい ぼうと さんかくの ほを かこう！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 500 120 L 580 145 L 500 170',
          'M 120 840 Q 165 810 210 840 Q 255 870 300 840 Q 345 810 390 840 Q 435 870 480 840 Q 525 810 570 840 Q 615 870 660 840 Q 705 810 750 840 Q 795 870 840 840 Q 860 828 880 836',
        ],
        say: {
          en: 'Add a little flag and wavy water. Splash!',
          de: 'Ein kleines Fähnchen und welliges Wasser. Platsch!',
          ja: 'はたと なみなみの うみを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 685], [580, 685]],
      tail: [560, 145],
    },
  },
  {
    slug: 'hot-air-balloon',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Happy Balloon', de: 'Fröhlicher Ballon', ja: 'にこにこ ききゅう' },
    steps: [
      {
        hint: 'circle',
        strokes: ['M 500 120 C 840 120 800 520 590 640 L 410 640 C 200 520 160 120 500 120 Z'],
        say: {
          en: 'Draw a giant balloon shape, round on top!',
          de: 'Mal einen riesigen Ballon, oben schön rund!',
          ja: 'おおきな ふうせんの かたちを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 360, 24), pupil(570, 360, 24), 'M 440 440 Q 500 490 560 440'],
        say: {
          en: 'Give your balloon two dot eyes and a smile!',
          de: 'Dein Ballon bekommt zwei Punktaugen und ein Lächeln!',
          ja: 'てんの めと にっこり くちを かいてね！',
        },
      },
      {
        hint: 'rectangle',
        strokes: ['M 425 640 L 435 760', 'M 575 640 L 565 760', 'M 400 760 L 600 760 L 580 880 L 420 880 Z'],
        say: {
          en: 'Draw two little ropes and a square basket!',
          de: 'Zwei kleine Seile und ein eckiger Korb!',
          ja: 'ひもと しかくい かごを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 410 640 Q 210 380 500 120', 'M 590 640 Q 790 380 500 120', 'M 407 800 L 593 800'],
        say: {
          en: 'Add curvy stripes and a line on the basket!',
          de: 'Noch geschwungene Streifen und ein Strich am Korb!',
          ja: 'カーブの もようと かごの せんを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 360], [570, 360]],
      tail: [500, 840],
    },
  },
  move(
    {
      slug: 'digger',
      level: 'easy',
      rig: 'vehicle',
      title: { en: 'Busy Digger', de: 'Fleißiger Bagger', ja: 'はたらく ショベルカー' },
      steps: [
        {
          hint: 'rectangle',
          strokes: ['M 200 680 L 200 300 Q 200 280 220 280 L 440 280 Q 460 280 460 300 L 460 520 L 620 520 L 620 680 Z'],
          say: {
            en: 'Draw a tall box and a long box together!',
            de: 'Mal ein hohes und ein langes Kästchen zusammen!',
            ja: 'たかい しかくと ながい しかくを かこう！',
          },
        },
        {
          hint: 'oval',
          strokes: [
            'M 200 680 L 150 680 A 70 70 0 0 0 150 820 L 670 820 A 70 70 0 0 0 670 680 L 620 680',
            circle(250, 750, 45),
            circle(570, 750, 45),
          ],
          say: {
            en: 'Add a long rolling track with two round wheels!',
            de: 'Jetzt die lange Kette mit zwei runden Rädern!',
            ja: 'ながい わっかと まるい タイヤを かこう！',
          },
        },
        {
          hint: 'dot',
          strokes: [rrect(235, 315, 425, 470, 16), pupil(295, 392, 22), pupil(365, 392, 22)],
          say: {
            en: 'Draw a window with two dot eyes peeking out!',
            de: 'Ein Fenster mit zwei neugierigen Punktaugen!',
            ja: 'まどと のぞいてる てんの めを かこう！',
          },
        },
        {
          hint: 'curve',
          strokes: [
            'M 620 540 Q 740 280 860 470 L 820 490 Q 740 360 620 590',
            'M 860 470 Q 935 620 790 650 Q 770 560 820 490',
            'M 290 560 Q 330 595 370 560',
          ],
          say: {
            en: 'Add a long bendy arm, a scoop and a smile!',
            de: 'Ein langer Knickarm, eine Schaufel und ein Lächeln!',
            ja: 'ながい うでと シャベルと にっこり くち！',
          },
        },
      ],
      anchors: {
        eyes: [[295, 392], [365, 392]],
        wheels: [[250, 750], [570, 750]],
        arms: [[860, 560]],
      },
    },
    0,
    -40,
  ),

  // ───────────── medium ─────────────
  {
    slug: 'school-bus',
    level: 'medium',
    rig: 'vehicle',
    title: { en: 'School Bus', de: 'Schulbus', ja: 'スクールバス' },
    steps: [
      {
        hint: 'rectangle',
        strokes: [rrect(110, 270, 890, 650, 30)],
        say: {
          en: 'Draw a long box with round corners for the bus!',
          de: 'Mal ein langes Kästchen mit runden Ecken!',
          ja: 'かどが まるい ながい しかくを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [wheel(260, 650, 70, 10), wheel(740, 650, 70, 10)],
        say: {
          en: 'Add two round wheels underneath!',
          de: 'Unten kommen zwei runde Räder dran!',
          ja: 'したに まるい タイヤを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [rrect(720, 300, 860, 450, 16), pupil(760, 375, 20), pupil(822, 375, 20)],
        say: {
          en: 'Draw a big front window with two dot eyes!',
          de: 'Ein großes Fenster vorne mit zwei Punktaugen!',
          ja: 'まえの まどと てんの めを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 745 530 Q 790 565 835 530', circle(860, 600, 14)],
        say: {
          en: 'Give it a big smile and a round light!',
          de: 'Jetzt ein großes Lächeln und eine runde Lampe!',
          ja: 'にっこり くちと まるい ライトを かこう！',
        },
      },
      {
        hint: 'rectangle',
        strokes: [rrect(160, 310, 300, 430, 12), rrect(340, 310, 480, 430, 12), rrect(520, 310, 660, 430, 12)],
        say: {
          en: 'Draw three square windows for your friends!',
          de: 'Drei eckige Fenster für deine Freunde!',
          ja: 'おともだちの まどを みっつ かこう！',
        },
      },
      {
        hint: 'line',
        strokes: ['M 110 490 L 890 490', circle(260, 692, 16), circle(740, 692, 16)],
        say: {
          en: 'Add a long line and circles on the wheels. Beep!',
          de: 'Ein langer Strich und Kreise auf die Räder. Tut!',
          ja: 'ながい せんと タイヤの まる。ブッブー！',
        },
      },
    ],
    anchors: {
      eyes: [[760, 375], [822, 375]],
      wheels: [[260, 670], [740, 670]],
    },
  },
  {
    slug: 'fire-truck',
    level: 'medium',
    rig: 'vehicle',
    title: { en: 'Brave Fire Truck', de: 'Mutiges Feuerwehrauto', ja: 'ゆうかんな しょうぼうしゃ' },
    steps: [
      {
        hint: 'rectangle',
        strokes: [
          'M 120 680 L 120 420 Q 120 400 140 400 L 600 400 L 600 330 Q 600 300 630 300 L 800 300 Q 850 300 865 400 L 880 650 Q 880 680 850 680 Z',
        ],
        say: {
          en: 'Draw the truck body, tall in front, long behind!',
          de: 'Mal das Auto: vorne hoch, hinten lang!',
          ja: 'まえが たかくて うしろが ながい からだ！',
        },
      },
      {
        hint: 'curve',
        strokes: [wheel(260, 680, 70, 10), wheel(740, 680, 70, 10)],
        say: {
          en: 'Two round wheels go underneath. Vroom!',
          de: 'Zwei runde Räder unten dran. Brumm!',
          ja: 'まるい タイヤを ふたつ かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: ['M 640 330 L 790 330 Q 820 330 830 420 L 640 420 Z', pupil(690, 375, 18), pupil(765, 375, 18)],
        say: {
          en: 'Draw a window with two dot eyes!',
          de: 'Ein Fenster mit zwei Punktaugen!',
          ja: 'まどと てんの めを ふたつ かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 700 480 Q 745 515 790 480', circle(845, 575, 16), 'M 680 300 Q 680 250 715 250 Q 750 250 750 300'],
        say: {
          en: 'Add a smile, a round light and a siren!',
          de: 'Ein Lächeln, eine Lampe und oben das Blaulicht!',
          ja: 'にっこり くち、ライト、サイレンを かこう！',
        },
      },
      {
        hint: 'zigzag',
        strokes: [
          'M 150 400 L 150 352 Q 150 340 162 340 L 548 340 Q 560 340 560 352 L 560 400',
          'M 160 400 L 199 340 L 238 400 L 277 340 L 316 400 L 355 340 L 394 400 L 433 340 L 472 400 L 511 340 L 550 400',
        ],
        say: {
          en: 'Draw a long ladder with a zig-zag inside!',
          de: 'Eine lange Leiter mit Zickzack in der Mitte!',
          ja: 'ながい はしごと ギザギザを かこう！',
        },
      },
      {
        hint: 'rectangle',
        strokes: [rrect(160, 450, 320, 620, 14), rrect(370, 450, 530, 620, 14)],
        say: {
          en: 'Add two square boxes on the side. Nee-naw!',
          de: 'Zwei eckige Kästen an der Seite. Tatü-tata!',
          ja: 'よこに しかくい はこを ふたつ。ウーウー！',
        },
      },
    ],
    anchors: {
      eyes: [[690, 375], [765, 375]],
      wheels: [[260, 700], [740, 700]],
    },
  },
  {
    slug: 'airplane',
    level: 'medium',
    rig: 'vehicle',
    title: { en: 'Little Airplane', de: 'Kleines Flugzeug', ja: 'ちいさな ひこうき' },
    steps: [
      {
        hint: 'oval',
        strokes: ['M 220 420 L 680 420 Q 880 420 880 510 Q 880 600 680 600 L 260 600 Q 180 600 150 520 Z'],
        say: {
          en: 'Draw a long round body, like a fat sausage!',
          de: 'Mal einen langen runden Bauch, wie eine Wurst!',
          ja: 'ソーセージみたいな ながい からだ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(740, 480, 20), pupil(808, 480, 20), 'M 742 540 Q 776 568 810 540'],
        say: {
          en: 'Add two dot eyes and a smile at the front!',
          de: 'Vorne zwei Punktaugen und ein Lächeln!',
          ja: 'まえに てんの めと にっこり くち！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 190 463 L 150 280 Q 148 250 178 262 L 320 420'],
        say: {
          en: 'Draw a tall tail fin at the back!',
          de: 'Hinten kommt eine hohe Heckflosse dran!',
          ja: 'うしろに たかい しっぽを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 420 600 L 380 740 Q 375 770 405 765 L 600 600'],
        say: {
          en: 'Add a big wing underneath, like a slide!',
          de: 'Unten ein großer Flügel, wie eine Rutsche!',
          ja: 'したに おおきな つばさを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(340, 495, 26), circle(450, 495, 26), circle(560, 495, 26)],
        say: {
          en: 'Draw three round windows in a row!',
          de: 'Drei runde Fenster in einer Reihe!',
          ja: 'まるい まどを みっつ ならべよう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(300, 630, 30), circle(690, 630, 30)],
        say: {
          en: 'Add two little wheels. Ready for takeoff!',
          de: 'Zwei kleine Räder. Bereit zum Abheben!',
          ja: 'ちいさな タイヤを ふたつ。しゅっぱつ！',
        },
      },
    ],
    anchors: {
      eyes: [[740, 480], [808, 480]],
      wheels: [[300, 630], [690, 630]],
      tail: [170, 290],
    },
  },
  move(
    {
      slug: 'helicopter',
      level: 'medium',
      rig: 'rocket',
      title: { en: 'Happy Helicopter', de: 'Fröhlicher Hubschrauber', ja: 'にこにこ ヘリコプター' },
      steps: [
        {
          hint: 'oval',
          strokes: [oval(450, 520, 220, 180)],
          say: {
            en: 'Draw a big round body, like an egg!',
            de: 'Mal einen großen runden Bauch, wie ein Ei!',
            ja: 'たまごみたいな まるい からだ！',
          },
        },
        {
          hint: 'dot',
          strokes: [oval(560, 470, 90, 70), pupil(527, 470, 20), pupil(595, 470, 20)],
          say: {
            en: 'Draw a round window with two dot eyes!',
            de: 'Ein rundes Fenster mit zwei Punktaugen!',
            ja: 'まるい まどと てんの めを かこう！',
          },
        },
        {
          hint: 'curve',
          strokes: ['M 520 580 Q 565 615 610 580', 'M 236 480 L 110 470 L 110 520 L 239 570'],
          say: {
            en: 'Add a smile and a long skinny tail!',
            de: 'Ein Lächeln und ein langer, dünner Schwanz!',
            ja: 'にっこり くちと ほそい しっぽ！',
          },
        },
        {
          hint: 'oval',
          strokes: ['M 450 340 L 450 300', oval(450, 284, 300, 16)],
          say: {
            en: 'Draw a little stick and a long flat blade!',
            de: 'Ein kleiner Stab und ein langer, flacher Propeller!',
            ja: 'ちいさな ぼうと ながい はねを かこう！',
          },
        },
        {
          hint: 'line',
          strokes: ['M 380 691 L 365 760', 'M 540 684 L 555 760', 'M 250 760 L 660 760 Q 700 760 705 725'],
          say: {
            en: 'Add two legs and a long skid to land!',
            de: 'Zwei Beine und eine lange Kufe zum Landen!',
            ja: 'あしと ながい そりを かこう！',
          },
        },
        {
          hint: 'triangle',
          strokes: ['M 110 470 L 80 380 Q 85 355 110 370 L 170 475', circle(330, 505, 38)],
          say: {
            en: 'Draw a tail fin and a round side window!',
            de: 'Eine Schwanzflosse und ein rundes Fenster!',
            ja: 'しっぽの はねと まるい まどを かこう！',
          },
        },
      ],
      anchors: {
        eyes: [[527, 470], [595, 470]],
        tail: [100, 395],
      },
    },
    80,
    0,
  ),

  // ───────────── tricky ─────────────
  move(
    {
      slug: 'tractor',
      level: 'tricky',
      rig: 'vehicle',
      title: { en: 'Friendly Tractor', de: 'Freundlicher Traktor', ja: 'なかよし トラクター' },
      steps: [
        {
          hint: 'circle',
          strokes: [circle(330, 650, 170)],
          say: {
            en: 'Draw a giant round wheel, like a big cookie!',
            de: 'Mal ein riesiges rundes Rad, wie einen Keks!',
            ja: 'クッキーみたいな おおきな タイヤ！',
          },
        },
        {
          hint: 'curve',
          strokes: ['M 210 530 L 210 300 Q 210 270 240 270 L 430 270 Q 460 270 460 300 L 460 541'],
          say: {
            en: 'Draw the cab on top, like an upside-down U!',
            de: 'Oben drauf die Kabine, wie ein umgedrehtes U!',
            ja: 'さかさまの Uで うんてんせきを かこう！',
          },
        },
        {
          hint: 'dot',
          strokes: [rrect(240, 300, 430, 420, 14), pupil(300, 360, 20), pupil(370, 360, 20)],
          say: {
            en: 'Add a window with two dot eyes inside!',
            de: 'Ein Fenster mit zwei Punktaugen darin!',
            ja: 'まどと てんの めを ふたつ かこう！',
          },
        },
        {
          hint: 'rectangle',
          strokes: ['M 460 430 L 760 430 Q 800 430 800 470 L 800 600 L 493 600', 'M 600 500 Q 660 545 720 500'],
          say: {
            en: 'Draw the long front and a happy smile!',
            de: 'Vorne die lange Motorhaube und ein Lächeln!',
            ja: 'ながい ボンネットと にっこり くち！',
          },
        },
        {
          hint: 'circle',
          strokes: [circle(690, 710, 110)],
          say: {
            en: 'Add a smaller round wheel at the front!',
            de: 'Vorne kommt ein kleineres rundes Rad!',
            ja: 'まえに ちいさい タイヤを かこう！',
          },
        },
        {
          hint: 'circle',
          strokes: [circle(330, 650, 60), circle(690, 710, 40)],
          say: {
            en: 'Draw a circle inside each wheel!',
            de: 'In jedes Rad kommt ein kleiner Kreis!',
            ja: 'タイヤの なかに まるを かこう！',
          },
        },
        {
          hint: 'loop',
          strokes: ['M 560 430 L 560 340 L 590 340 L 590 430', circle(590, 300, 40)],
          say: {
            en: 'Add a chimney pipe with a puff of smoke!',
            de: 'Ein Auspuffrohr mit einer kleinen Rauchwolke!',
            ja: 'えんとつと ぽわっと けむり！',
          },
        },
        {
          hint: 'wave',
          strokes: [
            circle(768, 472, 20),
            'M 120 845 Q 160 825 200 845 Q 240 865 280 845 Q 320 825 360 845 Q 400 865 440 845 Q 480 825 520 845 Q 560 865 600 845 Q 640 825 680 845 Q 720 865 760 845 Q 800 825 840 845 Q 860 855 880 845',
          ],
          say: {
            en: 'Draw a round light and wavy grass. Brrm!',
            de: 'Eine runde Lampe und welliges Gras. Brumm!',
            ja: 'ライトと なみなみの くさ。ブルル！',
          },
        },
      ],
      anchors: {
        eyes: [[300, 360], [370, 360]],
        wheels: [[330, 650], [690, 710]],
        tail: [590, 300],
      },
    },
    0,
    -60,
  ),
  move(
    {
      slug: 'steam-train',
      level: 'tricky',
      rig: 'vehicle',
      title: { en: 'Puffy Steam Train', de: 'Kleine Dampflok', ja: 'ぽっぽ きかんしゃ' },
      steps: [
        {
          hint: 'rectangle',
          strokes: ['M 160 640 L 160 270 L 130 270 Q 280 190 430 270 L 400 270 L 400 640 Z'],
          say: {
            en: 'Draw a tall box with a curvy roof!',
            de: 'Mal ein hohes Kästchen mit rundem Dach!',
            ja: 'まるい やねの たかい しかくを かこう！',
          },
        },
        {
          hint: 'circle',
          strokes: [circle(780, 520, 120), 'M 400 400 L 780 400', 'M 400 640 L 780 640'],
          say: {
            en: 'Draw a big circle and two long lines!',
            de: 'Ein großer Kreis und zwei lange Striche!',
            ja: 'おおきな まると ながい せんを ふたつ！',
          },
        },
        {
          hint: 'dot',
          strokes: [pupil(735, 495, 22), pupil(825, 495, 22), 'M 735 565 Q 780 600 825 565'],
          say: {
            en: 'Give the circle two dot eyes and a smile!',
            de: 'Der Kreis bekommt zwei Punktaugen und ein Lächeln!',
            ja: 'まるに てんの めと にっこり くち！',
          },
        },
        {
          hint: 'rectangle',
          strokes: ['M 520 400 L 495 290 L 605 290 L 580 400', 'M 640 400 Q 640 345 680 345 Q 720 345 720 400'],
          say: {
            en: 'Add a tall chimney and a little round bump!',
            de: 'Ein hoher Schornstein und ein kleiner runder Hügel!',
            ja: 'えんとつと まるい でっぱりを かこう！',
          },
        },
        {
          hint: 'circle',
          strokes: [wheel(280, 640, 70, 40), wheel(520, 640, 70, 40), wheel(700, 640, 70, 40)],
          say: {
            en: 'Draw three round wheels underneath!',
            de: 'Unten kommen drei runde Räder dran!',
            ja: 'まるい しゃりんを みっつ かこう！',
          },
        },
        {
          hint: 'dot',
          strokes: [circle(280, 690, 16), circle(520, 690, 16), circle(700, 690, 16)],
          say: {
            en: 'Put a little circle in each wheel!',
            de: 'In jedes Rad kommt ein kleiner Kreis!',
            ja: 'しゃりんの まんなかに まるを かこう！',
          },
        },
        {
          hint: 'line',
          strokes: [rrect(200, 310, 360, 440, 14), 'M 130 750 L 890 750'],
          say: {
            en: 'Draw a window and a long track line!',
            de: 'Ein Fenster und eine lange Schiene!',
            ja: 'まどと ながい せんろを かこう！',
          },
        },
        {
          hint: 'loop',
          strokes: [circle(560, 245, 40), circle(650, 160, 52)],
          say: {
            en: 'Add puffy smoke clouds. Choo choo!',
            de: 'Noch dicke Rauchwolken. Tschu-tschu!',
            ja: 'もくもく けむりを かこう。ぽっぽー！',
          },
        },
      ],
      anchors: {
        eyes: [[735, 495], [825, 495]],
        wheels: [[280, 680], [520, 680], [700, 680]],
        tail: [650, 160],
      },
    },
    0,
    70,
  ),
]);
