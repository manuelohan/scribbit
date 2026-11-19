import { circle, defineTheme, oval, pupil } from '../define';

// Point on an ellipse at an angle in degrees (0 = right, 90 = down), rounded to integers.
function at(cx: number, cy: number, rx: number, ry: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
}

// Fuzzy zig-zag ring: `n` corners alternating between the outer and inner radius, starting at the top.
function zigzagRing(cx: number, cy: number, rOut: number, rIn: number, n: number): string {
  const pts: string[] = [];
  for (let k = 0; k < n; k++) {
    const r = k % 2 === 0 ? rOut : rIn;
    const [x, y] = at(cx, cy, r, r, -90 + (k * 360) / n);
    pts.push(`${x} ${y}`);
  }
  return `M ${pts[0]} ${pts.slice(1).map((p) => `L ${p}`).join(' ')} Z`;
}
function zigzagCorner(cx: number, cy: number, rOut: number, rIn: number, n: number, k: number): [number, number] {
  const r = k % 2 === 0 ? rOut : rIn;
  return at(cx, cy, r, r, -90 + (k * 360) / n);
}

// Cloud-like fluffy oval: `n` outward bumps joining corners on the ellipse, starting at the top.
function scallopOval(cx: number, cy: number, rx: number, ry: number, n: number, bulge: number): string {
  const step = 360 / n;
  let d = `M ${at(cx, cy, rx, ry, -90).join(' ')}`;
  for (let k = 0; k < n; k++) {
    const c = at(cx, cy, rx * bulge, ry * bulge, -90 + (k + 0.5) * step);
    const e = at(cx, cy, rx, ry, -90 + (k + 1) * step);
    d += ` Q ${c.join(' ')} ${e.join(' ')}`;
  }
  return `${d} Z`;
}

// Fuzzy monster ring.
const FZ = { cx: 500, cy: 430, ro: 290, ri: 250, n: 32 } as const;
const fz = (k: number) => zigzagCorner(FZ.cx, FZ.cy, FZ.ro, FZ.ri, FZ.n, k).join(' ');

// Yeti fur.
const YT = { cx: 500, cy: 510, rx: 250, ry: 300, n: 16, b: 1.1 } as const;
const yt = (k: number) => at(YT.cx, YT.cy, YT.rx, YT.ry, -90 + (k * 360) / YT.n).join(' ');

export default defineTheme('monsters', [
  // ───────────────────────────── easy ─────────────────────────────
  {
    slug: 'one-eye-blob',
    level: 'easy',
    rig: 'blob',
    title: { en: 'One-Eye Blob', de: 'Einauge-Klecks', ja: 'ひとつめ ぷにぷに' },
    steps: [
      {
        hint: 'oval',
        strokes: ['M 500 170 C 690 170 780 340 790 560 C 800 760 740 850 500 850 C 260 850 200 760 210 560 C 220 340 310 170 500 170 Z'],
        say: {
          en: 'Draw a big round blob, like a gumdrop!',
          de: 'Mal einen großen runden Klecks, wie ein Gummibonbon!',
          ja: 'ぷっくり まるい からだを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 410, 115), pupil(500, 425, 42)],
        say: {
          en: 'Now one giant eye in the middle!',
          de: 'Jetzt ein riesiges Auge in die Mitte!',
          ja: 'まんなかに 大きな めを ひとつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 410 610 Q 500 690 590 610',
          'M 212 600 C 130 600 80 500 105 440 C 140 410 190 480 212 520',
          'M 788 600 C 870 600 920 500 895 440 C 860 410 810 480 788 520',
        ],
        say: {
          en: 'A big smile and two waving arms!',
          de: 'Ein breites Lächeln und zwei winkende Arme!',
          ja: 'にっこり くちと ふりふり うで！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 363 837 Q 340 910 400 912 Q 450 912 445 850',
          'M 555 850 Q 550 912 600 912 Q 660 910 637 837',
        ],
        say: {
          en: 'Two little round feet. Hello, blob!',
          de: 'Zwei kleine runde Füße. Hallo, Klecks!',
          ja: 'ちいさな まるい あしを ふたつ！',
        },
      },
    ],
    anchors: {
      eyes: [[500, 420]],
      arms: [[115, 460], [885, 460]],
      feet: [[400, 895], [600, 895]],
    },
  },
  {
    slug: 'friendly-ghost',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Friendly Ghost', de: 'Freundliches Gespenst', ja: 'なかよし おばけ' },
    steps: [
      {
        hint: 'wave',
        strokes: ['M 290 520 C 290 300 380 160 500 160 C 620 160 710 300 710 520 L 710 790 Q 657 870 605 790 Q 552 870 500 790 Q 447 870 395 790 Q 342 870 290 790 Z'],
        say: {
          en: 'Draw a tall round ghost with a wavy bottom!',
          de: 'Mal ein rundes Gespenst mit welligem Saum!',
          ja: 'すそが なみなみの おばけを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(435, 400, 30), pupil(565, 400, 30)],
        say: {
          en: 'Add two round dot eyes!',
          de: 'Jetzt zwei runde Punktaugen!',
          ja: 'まるい てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 455 490 Q 500 540 545 490', circle(380, 475, 22), circle(620, 475, 22)],
        say: {
          en: 'A happy smile and two rosy cheeks!',
          de: 'Ein fröhliches Lächeln und zwei rosa Bäckchen!',
          ja: 'にっこり くちと ほっぺを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 290 580 C 210 570 160 520 170 450 C 210 440 250 500 290 520',
          'M 710 580 C 790 570 840 520 830 450 C 790 440 750 500 710 520',
        ],
        say: {
          en: 'Two little arms saying boo-hoo hello!',
          de: 'Zwei kleine Arme, die Hallo winken!',
          ja: 'ちいさな うでで こんにちは！',
        },
      },
    ],
    anchors: {
      eyes: [[435, 400], [565, 400]],
      arms: [[180, 465], [820, 465]],
    },
  },
  {
    slug: 'fuzzy-monster',
    level: 'easy',
    rig: 'biped',
    title: { en: 'Fuzzy Monster', de: 'Flauschmonster', ja: 'もこもこ モンスター' },
    steps: [
      {
        hint: 'zigzag',
        strokes: [zigzagRing(FZ.cx, FZ.cy, FZ.ro, FZ.ri, FZ.n)],
        say: {
          en: 'Draw a big fuzzy circle with zig-zags all around!',
          de: 'Mal einen großen Zickzack-Kreis, ganz flauschig!',
          ja: 'ギザギザの もこもこ まるを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(420, 390, 38), pupil(580, 390, 38)],
        say: {
          en: 'Two big round eyes!',
          de: 'Zwei große runde Augen!',
          ja: '大きな まるい めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 400 500 Q 500 630 600 500 Z', 'M 450 549 Q 500 500 550 549'],
        say: {
          en: 'A big open smile with a little tongue!',
          de: 'Ein großer, offener Mund mit kleiner Zunge!',
          ja: 'あーんと くちと ちいさな した！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          `M ${fz(19)} C 320 730 330 800 400 800 C 460 800 470 740 ${fz(17)}`,
          `M ${fz(15)} C 530 740 540 800 600 800 C 670 800 680 730 ${fz(13)}`,
        ],
        say: {
          en: 'Two short legs, and your fuzzy friend is done!',
          de: 'Zwei kurze Beine, fertig ist dein Flauschfreund!',
          ja: 'みじかい あしで できあがり！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 390], [580, 390]],
      feet: [[400, 785], [600, 785]],
    },
  },
  {
    slug: 'jelly-monster',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Jelly Monster', de: 'Wackelpudding-Monster', ja: 'ぷるぷる ゼリー' },
    steps: [
      {
        hint: 'wave',
        strokes: ['M 200 780 C 190 640 250 560 280 460 C 310 300 390 220 500 220 C 610 220 690 300 720 460 C 750 560 810 640 800 780 Q 700 830 600 790 Q 500 840 400 790 Q 300 830 200 780 Z'],
        say: {
          en: 'Draw a wobbly jelly shape, like a bouncy hill!',
          de: 'Mal eine wackelige Form, wie ein Puddingberg!',
          ja: 'ぷるぷるの おやまを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 450, 34), pupil(570, 450, 34)],
        say: {
          en: 'Two shiny dot eyes!',
          de: 'Zwei glänzende Punktaugen!',
          ja: 'きらきら てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 425 550 Q 500 620 575 550', 'M 330 440 Q 340 360 390 320'],
        say: {
          en: 'A wide smile and a little shiny line!',
          de: 'Ein breites Lächeln und ein kleiner Glanzstrich!',
          ja: 'にっこり くちと ぴかっと せん！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(330, 650, 26), circle(660, 620, 20), circle(610, 710, 14)],
        say: {
          en: 'Now some tiny bubbles inside. Wobble wobble!',
          de: 'Jetzt kleine Blubberblasen hinein. Wackel, wackel!',
          ja: 'ちいさな あわを ぽこぽこ！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 450], [570, 450]],
    },
  },

  // ───────────────────────────── medium ─────────────────────────────
  {
    slug: 'horn-monster',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Little Horns', de: 'Hörnermonster', ja: 'つのつの モンスター' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 370, 200)],
        say: {
          en: 'Draw a big round head, like a ball!',
          de: 'Mal einen großen runden Kopf, wie einen Ball!',
          ja: 'まるくて 大きな あたまを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 347 241 C 280 200 270 120 320 70 C 320 130 360 170 415 189', 'M 653 241 C 720 200 730 120 680 70 C 680 130 640 170 585 189'],
        say: {
          en: 'Two curly horns on top!',
          de: 'Zwei gebogene Hörner oben drauf!',
          ja: 'あたまに くるんと つのを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 350, 32), pupil(570, 350, 32)],
        say: {
          en: 'Now two round dot eyes!',
          de: 'Jetzt zwei runde Punktaugen!',
          ja: 'まるい てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 420 450 Q 500 520 580 450', circle(365, 440, 22), circle(635, 440, 22)],
        say: {
          en: 'A happy smile and two round cheeks!',
          de: 'Ein fröhliches Lächeln und zwei runde Bäckchen!',
          ja: 'にっこり くちと まるい ほっぺ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 400 543 C 320 600 310 780 380 820 Q 500 850 620 820 C 690 780 680 600 600 543',
          'M 341 641 C 260 620 220 690 250 730 C 275 755 310 720 330 705',
          'M 659 641 C 740 620 780 690 750 730 C 725 755 690 720 670 705',
        ],
        say: {
          en: 'A small round body and two stubby arms!',
          de: 'Ein kleiner runder Bauch und zwei kurze Arme!',
          ja: 'ちいさな からだと みじかい うで！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 400 827 Q 380 890 435 892 Q 480 892 470 834', 'M 530 834 Q 520 892 565 892 Q 620 890 600 827'],
        say: {
          en: 'Two little feet. Stomp, stomp!',
          de: 'Zwei kleine Füße. Stampf, stampf!',
          ja: 'ちいさな あしで どしどし！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 350], [570, 350]],
      ears: [[318, 95], [682, 95]],
      arms: [[255, 715], [745, 715]],
      feet: [[435, 875], [565, 875]],
    },
  },
  {
    slug: 'three-eyes',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Three-Eyed Pip', de: 'Dreiauge Pip', ja: 'みつめの ピップ' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 470, 250, 300)],
        say: {
          en: 'Draw a big egg shape for the body!',
          de: 'Mal ein großes Ei für den Körper!',
          ja: '大きな たまごの かたちを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(400, 380, 36), pupil(500, 310, 36), pupil(600, 380, 36)],
        say: {
          en: 'One, two, three round eyes!',
          de: 'Eins, zwei, drei runde Augen!',
          ja: 'いち、に、さん！ まるい めを みっつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 400 480 Q 500 570 600 480'],
        say: {
          en: 'Now a big happy smile!',
          de: 'Jetzt ein großes, fröhliches Lächeln!',
          ja: '大きく にっこり わらった くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 254 522 C 180 520 150 590 180 610 C 210 625 240 600 273 597',
          'M 746 522 C 820 520 850 590 820 610 C 790 625 760 600 727 597',
        ],
        say: {
          en: 'Two little arms on the sides!',
          de: 'Zwei kleine Arme an die Seiten!',
          ja: 'よこに ちいさな うでを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 375 730 Q 340 840 410 845 Q 465 845 457 765', 'M 543 765 Q 535 845 590 845 Q 660 840 625 730'],
        say: {
          en: 'Two round feet at the bottom!',
          de: 'Zwei runde Füße nach unten!',
          ja: 'したに まるい あしを ふたつ！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(440, 640, 24), circle(560, 660, 18), circle(500, 710, 14)],
        say: {
          en: 'Some round spots on the tummy. So silly!',
          de: 'Ein paar runde Punkte auf den Bauch. Wie lustig!',
          ja: 'おなかに まるい もようを ぽんぽん！',
        },
      },
    ],
    anchors: {
      eyes: [[400, 380], [500, 310], [600, 380]],
      arms: [[180, 590], [820, 590]],
      feet: [[410, 830], [590, 830]],
    },
  },
  {
    slug: 'bat-wing-monster',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Flappy Bat Monster', de: 'Flatter-Monster', ja: 'パタパタ モンスター' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 520, 190)],
        say: {
          en: 'Draw a big round body, like a ball!',
          de: 'Mal einen großen runden Körper, wie einen Ball!',
          ja: 'まるくて 大きな からだを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 366 386 Q 340 300 350 240 Q 410 270 451 336', 'M 634 386 Q 660 300 650 240 Q 590 270 549 336'],
        say: {
          en: 'Two pointy ears on top!',
          de: 'Zwei spitze Ohren oben drauf!',
          ja: 'うえに とがった みみを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(435, 500, 30), pupil(565, 500, 30)],
        say: {
          en: 'Now two round dot eyes!',
          de: 'Jetzt zwei runde Punktaugen!',
          ja: 'まるい てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 450 590 Q 500 630 550 590', circle(390, 580, 20), circle(610, 580, 20)],
        say: {
          en: 'A little smile and two rosy cheeks!',
          de: 'Ein kleines Lächeln und zwei rosa Bäckchen!',
          ja: 'にっこり くちと ほっぺ！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 316 471 Q 220 400 120 370 Q 130 440 175 455 Q 185 510 235 515 Q 255 560 316 569',
          'M 684 471 Q 780 400 880 370 Q 870 440 825 455 Q 815 510 765 515 Q 745 560 684 569',
        ],
        say: {
          en: 'Two bumpy bat wings. Flap, flap!',
          de: 'Zwei wellige Flügel. Flatter, flatter!',
          ja: 'でこぼこの はねで パタパタ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 391 676 Q 370 760 420 765 Q 460 765 451 704', 'M 549 704 Q 540 765 580 765 Q 630 760 609 676'],
        say: {
          en: 'Two tiny feet, and off it flies!',
          de: 'Zwei kleine Füße, und los geht der Flug!',
          ja: 'ちいさな あしで とんでいこう！',
        },
      },
    ],
    anchors: {
      eyes: [[435, 500], [565, 500]],
      ears: [[355, 260], [645, 260]],
      arms: [[150, 400], [850, 400]],
      feet: [[420, 750], [580, 750]],
    },
  },
  {
    slug: 'tooth-monster',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Toothy Grin', de: 'Zahnmonster', ja: 'でっぱ モンスター' },
    steps: [
      {
        hint: 'oval',
        strokes: ['M 500 180 C 700 180 780 300 780 480 C 780 680 690 780 500 780 C 310 780 220 680 220 480 C 220 300 300 180 500 180 Z'],
        say: {
          en: 'Draw a big chubby body, nice and round!',
          de: 'Mal einen großen, runden, pummeligen Körper!',
          ja: 'まんまるで ぽっちゃりの からだ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(415, 370, 36), pupil(585, 370, 36)],
        say: {
          en: 'Two big round eyes!',
          de: 'Zwei große runde Augen!',
          ja: '大きな まるい めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 360 500 Q 500 690 640 500 Z'],
        say: {
          en: 'A giant open smile, like a slice of melon!',
          de: 'Ein riesiger, offener Mund, wie ein Melonenstück!',
          ja: 'メロンみたいな 大きな くち！',
        },
      },
      {
        hint: 'rectangle',
        strokes: ['M 465 500 L 465 555 Q 465 575 485 575 L 515 575 Q 535 575 535 555 L 535 500'],
        say: {
          en: 'Now one big goofy tooth. Hee hee!',
          de: 'Jetzt ein großer, lustiger Zahn. Hihi!',
          ja: 'でっかい はを ひとつ！ えへへ',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 228 560 C 160 540 130 600 150 630 C 170 655 210 630 235 615',
          'M 772 560 C 840 540 870 600 850 630 C 830 655 790 630 765 615',
        ],
        say: {
          en: 'Two little arms on the sides!',
          de: 'Zwei kleine Arme an die Seiten!',
          ja: 'よこに ちいさな うでを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 392 767 Q 370 850 425 852 Q 470 852 462 779', 'M 538 779 Q 530 852 575 852 Q 630 850 608 767'],
        say: {
          en: 'Two round feet. What a happy grin!',
          de: 'Zwei runde Füße. Was für ein Grinsen!',
          ja: 'まるい あしで できあがり！',
        },
      },
    ],
    anchors: {
      eyes: [[415, 370], [585, 370]],
      arms: [[150, 610], [850, 610]],
      feet: [[425, 835], [575, 835]],
    },
  },

  // ───────────────────────────── tricky ─────────────────────────────
  {
    slug: 'friendly-dragon',
    level: 'tricky',
    rig: 'biped',
    title: { en: 'Friendly Dragon', de: 'Lieber Drache', ja: 'なかよし ドラゴン' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 320, 190, 150)],
        say: {
          en: 'Draw a big wide oval for the head!',
          de: 'Mal ein großes, breites Oval für den Kopf!',
          ja: 'よこながの まるで あたまを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 321 269 C 290 240 270 210 260 160 C 300 172 330 195 354 224', 'M 679 269 C 710 240 730 210 740 160 C 700 172 670 195 646 224'],
        say: {
          en: 'Two little horns on the sides!',
          de: 'Zwei kleine Hörner an die Seiten!',
          ja: 'よこに ちいさな つのを ふたつ！',
        },
      },
      {
        hint: 'zigzag',
        strokes: ['M 410 188 L 435 105 L 470 172 L 500 90 L 530 172 L 565 105 L 590 188'],
        say: {
          en: 'A zig-zag of spikes on top!',
          de: 'Ein Zickzack aus Zacken oben drauf!',
          ja: 'うえに ギザギザの とげを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 295, 32), pupil(570, 295, 32)],
        say: {
          en: 'Two round dot eyes!',
          de: 'Zwei runde Punktaugen!',
          ja: 'まるい てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [circle(470, 365, 9), circle(530, 365, 9), 'M 415 400 Q 500 455 585 400'],
        say: {
          en: 'Two little nose holes and a big smile!',
          de: 'Zwei kleine Nasenlöcher und ein breites Lächeln!',
          ja: 'はなの あなと にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 420 456 C 330 520 320 700 360 800 Q 500 840 640 800 C 680 700 670 520 580 456',
          'M 400 810 Q 380 880 435 882 Q 480 882 470 819',
          'M 530 819 Q 520 882 565 882 Q 620 880 600 810',
        ],
        say: {
          en: 'A round pear body and two little feet!',
          de: 'Ein runder Birnenbauch und zwei kleine Füße!',
          ja: 'ようなしの からだと ちいさな あし！',
        },
      },
      {
        hint: 'oval',
        strokes: [oval(500, 660, 90, 120), 'M 415 620 Q 500 640 585 620', 'M 415 700 Q 500 720 585 700'],
        say: {
          en: 'An oval tummy with two stripes!',
          de: 'Ein ovaler Bauch mit zwei Streifen!',
          ja: 'おなかに だえんと しまを ふたつ！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 351 560 Q 270 460 160 420 Q 170 490 215 505 Q 220 565 265 575 Q 280 625 337 640',
          'M 649 560 Q 730 460 840 420 Q 830 490 785 505 Q 780 565 735 575 Q 720 625 663 640',
          'M 657 740 C 740 750 790 720 805 660 L 770 650 L 825 580 L 860 668 L 822 662 C 805 750 750 795 646 789',
        ],
        say: {
          en: 'Bumpy wings and a pointy tail. Hello, dragon!',
          de: 'Wellige Flügel und ein spitzer Schwanz. Hallo, Drache!',
          ja: 'はねと しっぽで できあがり！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 295], [570, 295]],
      ears: [[268, 175], [732, 175]],
      arms: [[180, 440], [820, 440]],
      tail: [815, 640],
      feet: [[435, 865], [565, 865]],
    },
  },
  {
    slug: 'snow-yeti',
    level: 'tricky',
    rig: 'biped',
    title: { en: 'Snowy Yeti', de: 'Kuscheliger Yeti', ja: 'もふもふ イエティ' },
    steps: [
      {
        hint: 'wave',
        strokes: [scallopOval(YT.cx, YT.cy, YT.rx, YT.ry, YT.n, YT.b)],
        say: {
          en: 'Draw a big fluffy body with bumpy edges!',
          de: 'Mal einen großen, flauschigen Körper mit Wellenrand!',
          ja: 'ふわふわの 大きな からだを かこう！',
        },
      },
      {
        hint: 'oval',
        strokes: [oval(500, 400, 140, 115)],
        say: {
          en: 'An oval for the face, up high!',
          de: 'Ein Oval oben für das Gesicht!',
          ja: 'うえの ほうに かおの まるを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(450, 380, 26), pupil(550, 380, 26)],
        say: {
          en: 'Two round dot eyes in the face!',
          de: 'Zwei runde Punktaugen ins Gesicht!',
          ja: 'かおに まるい めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [oval(500, 428, 22, 14), 'M 450 460 Q 500 500 550 460'],
        say: {
          en: 'A little nose and a sweet smile!',
          de: 'Eine kleine Nase und ein süßes Lächeln!',
          ja: 'ちいさな はなと にっこり くち！',
        },
      },
      {
        hint: 'triangle',
        strokes: [`M ${yt(14)} C 260 250 250 170 300 120 C 300 180 340 220 ${yt(15)}`, `M ${yt(2)} C 740 250 750 170 700 120 C 700 180 660 220 ${yt(1)}`],
        say: {
          en: 'Two curvy horns on top!',
          de: 'Zwei gebogene Hörner oben drauf!',
          ja: 'うえに くるんと つのを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          `M ${yt(13)} C 170 420 140 600 170 660 C 200 710 250 680 ${yt(11)}`,
          `M ${yt(3)} C 830 420 860 600 830 660 C 800 710 750 680 ${yt(5)}`,
        ],
        say: {
          en: 'Two long fluffy arms hanging down!',
          de: 'Zwei lange, flauschige Arme nach unten!',
          ja: 'ながい もふもふの うでを ふたつ！',
        },
      },
      {
        hint: 'oval',
        strokes: [
          `M ${yt(10)} C 270 820 290 880 370 880 C 430 880 430 840 ${yt(9)}`,
          `M ${yt(7)} C 570 840 570 880 630 880 C 710 880 730 820 ${yt(6)}`,
        ],
        say: {
          en: 'Two big round feet for stomping in snow!',
          de: 'Zwei große Füße zum Stapfen im Schnee!',
          ja: 'ゆきを ふむ 大きな あしを ふたつ！',
        },
      },
      {
        hint: 'zigzag',
        strokes: [
          'M 420 600 L 435 625 L 450 600 L 465 625 L 480 600',
          'M 520 650 L 535 675 L 550 650 L 565 675 L 580 650',
          'M 440 720 L 455 745 L 470 720 L 485 745 L 500 720',
        ],
        say: {
          en: 'Little zig-zags for fluffy fur. So cozy!',
          de: 'Kleine Zickzacks für flauschiges Fell. Kuschelig!',
          ja: 'ギザギザで けを かこう！ ぽかぽか',
        },
      },
    ],
    anchors: {
      eyes: [[450, 380], [550, 380]],
      ears: [[300, 140], [700, 140]],
      arms: [[175, 650], [825, 650]],
      feet: [[370, 865], [630, 865]],
    },
  },
]);
