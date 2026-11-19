import { circle, defineTheme, oval, pupil, type LessonSource } from '../define';

/** Moves a finished lesson (strokes and anchors) by whole units, so it can be centred after drawing. */
function shifted(lesson: LessonSource, dx: number, dy: number): LessonSource {
  const move = (d: string) =>
    d.replace(/([MLQCAZ])([^MLQCAZ]*)/g, (_, cmd: string, args: string) => {
      const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
      if (cmd === 'A') return `A ${n.slice(0, 5).join(' ')} ${n[5]! + dx} ${n[6]! + dy} `;
      return `${cmd} ${n.map((v, i) => (i % 2 === 0 ? v + dx : v + dy)).join(' ')} `;
    }).trim();
  const pt = ([x, y]: [number, number]): [number, number] => [x + dx, y + dy];
  const a = lesson.anchors;
  return {
    ...lesson,
    steps: lesson.steps.map((s) => ({ ...s, strokes: s.strokes.map(move) })),
    anchors: {
      eyes: a.eyes.map(pt),
      ...(a.ears && { ears: a.ears.map(pt) }),
      ...(a.feet && { feet: a.feet.map(pt) }),
      ...(a.arms && { arms: a.arms.map(pt) }),
      ...(a.tail && { tail: pt(a.tail) }),
    },
  };
}

export default defineTheme('animals', [
  // ───────────── easy (4 steps) ─────────────
  {
    slug: 'happy-cat',
    level: 'easy',
    rig: 'quadruped',
    title: { en: 'Happy Cat', de: 'Fröhliche Katze', ja: 'にこにこネコ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 360, 200)],
        say: {
          en: 'Draw a big round head, like a ball!',
          de: 'Mal einen großen runden Kopf, wie einen Ball!',
          ja: 'まるくて大きなあたまをかこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 330 250 Q 318 160 350 96 Q 410 130 452 170',
          'M 670 250 Q 682 160 650 96 Q 590 130 548 170',
        ],
        say: {
          en: 'Add two pointy ears on top!',
          de: 'Jetzt zwei spitze Ohren oben drauf!',
          ja: 'あたまに とがったみみを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(425, 345, 22),
          pupil(575, 345, 22),
          'M 482 412 Q 500 402 518 412 Q 506 432 500 434 Q 494 432 482 412 Z M 500 434 Q 494 468 462 462 M 500 434 Q 506 468 538 462',
        ],
        say: {
          en: 'Two dot eyes, a little nose and a smile!',
          de: 'Zwei Punktaugen, eine kleine Nase und ein Lächeln!',
          ja: 'てんの め、ちいさな はな、にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 390 527 Q 330 700 340 870 Q 500 905 660 870 Q 670 700 610 527',
          'M 660 830 Q 800 820 795 690 Q 790 630 745 640',
        ],
        say: {
          en: 'Now a round body and a curly tail!',
          de: 'Jetzt ein runder Bauch und ein Ringelschwanz!',
          ja: 'まるい からだと くるんとした しっぽ！',
        },
      },
    ],
    anchors: {
      eyes: [[425, 345], [575, 345]],
      ears: [[350, 120], [650, 120]],
      tail: [770, 700],
      feet: [[420, 875], [580, 875]],
    },
  },
  {
    slug: 'little-chick',
    level: 'easy',
    rig: 'biped',
    title: { en: 'Little Chick', de: 'Kleines Küken', ja: 'ちいさなヒヨコ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 520, 260)],
        say: {
          en: 'Draw a big round circle for the body!',
          de: 'Mal einen großen Kreis für den Körper!',
          ja: '大きな まるを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(420, 450, 24),
          pupil(580, 450, 24),
          'M 460 500 Q 500 472 540 500 Q 500 548 460 500 Z',
        ],
        say: {
          en: 'Two dot eyes and a pointy little beak!',
          de: 'Zwei Punktaugen und ein kleiner spitzer Schnabel!',
          ja: 'てんの めと とがった くちばし！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 250 450 Q 140 560 260 620', 'M 750 450 Q 860 560 740 620'],
        say: {
          en: 'Add two little wings, one on each side!',
          de: 'Jetzt zwei kleine Flügel, links und rechts!',
          ja: 'よこに ちいさな はねを ふたつ！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 400 760 L 370 845 Q 420 865 470 845 L 440 773',
          'M 600 760 L 630 845 Q 580 865 530 845 L 560 773',
          'M 485 261 Q 460 200 500 180 Q 520 220 515 261',
        ],
        say: {
          en: 'Two little feet and a fluffy curl on top!',
          de: 'Zwei kleine Füße und oben eine Federlocke!',
          ja: 'あしと あたまの ふわふわ けを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 450], [580, 450]],
      arms: [[215, 540], [785, 540]],
      feet: [[420, 845], [580, 845]],
    },
  },
  {
    slug: 'smiley-pig',
    level: 'easy',
    rig: 'quadruped',
    title: { en: 'Smiley Pig', de: 'Lachendes Schwein', ja: 'にっこりブタ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 380, 210)],
        say: {
          en: 'Draw a big round head, like a bubble!',
          de: 'Mal einen großen runden Kopf, wie eine Blase!',
          ja: 'まあるい あたまを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 318 275 Q 262 205 280 158 Q 296 132 330 145 Q 390 160 428 183',
          'M 682 275 Q 738 205 720 158 Q 704 132 670 145 Q 610 160 572 183',
        ],
        say: {
          en: 'Add two floppy triangle ears!',
          de: 'Jetzt zwei Dreiecksohren oben dran!',
          ja: 'さんかくの みみを ふたつ つけよう！',
        },
      },
      {
        hint: 'oval',
        strokes: [
          pupil(420, 330, 22),
          pupil(580, 330, 22),
          `${oval(500, 440, 85, 58)} ${oval(470, 440, 12, 20)} ${oval(530, 440, 12, 20)}`,
        ],
        say: {
          en: 'Two dot eyes and a big oval nose!',
          de: 'Zwei Punktaugen und eine große ovale Nase!',
          ja: 'てんの めと まるい はなを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 379 552 Q 300 700 330 840 Q 500 880 670 840 Q 700 700 621 552',
          'M 678 755 Q 760 765 780 715 Q 795 665 750 665 Q 712 670 728 710 Q 750 750 810 720',
          'M 450 530 Q 500 565 550 530',
        ],
        say: {
          en: 'A big smile, a round body and a curly tail!',
          de: 'Ein Lächeln, ein runder Bauch und ein Ringelschwanz!',
          ja: 'えがおと からだと くるくる しっぽ！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 330], [580, 330]],
      ears: [[318, 170], [682, 170]],
      tail: [775, 700],
      feet: [[410, 855], [590, 855]],
    },
  },
  {
    slug: 'round-owl',
    level: 'easy',
    rig: 'biped',
    title: { en: 'Round Owl', de: 'Runde Eule', ja: 'まんまるフクロウ' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 520, 230, 290)],
        say: {
          en: 'Draw a big tall oval, like an egg!',
          de: 'Mal ein großes Oval, wie ein Ei!',
          ja: 'たまごみたいな 大きな まるを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [
          `${circle(415, 430, 75)} ${pupil(428, 440, 26)}`,
          `${circle(585, 430, 75)} ${pupil(572, 440, 26)}`,
          'M 470 495 Q 500 485 530 495 Q 512 540 500 548 Q 488 540 470 495 Z',
        ],
        say: {
          en: 'Two big round eyes and a tiny beak!',
          de: 'Zwei große runde Augen und ein kleiner Schnabel!',
          ja: 'まんまるの めと ちいさな くちばし！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 385 269 Q 360 210 350 170 Q 410 195 460 234',
          'M 615 269 Q 640 210 650 170 Q 590 195 540 234',
        ],
        say: {
          en: 'Add two pointy tufts on top!',
          de: 'Jetzt zwei spitze Federohren oben drauf!',
          ja: 'あたまに とがった はねを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 272 560 Q 360 620 371 760',
          'M 728 560 Q 640 620 629 760',
          'M 420 793 Q 420 845 447 830 Q 475 850 478 808 M 580 793 Q 580 845 553 830 Q 525 850 522 808',
        ],
        say: {
          en: 'Two curvy wings and two little feet!',
          de: 'Zwei runde Flügel und zwei kleine Füße!',
          ja: 'まるい はねと ちいさな あしを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[415, 430], [585, 430]],
      ears: [[355, 185], [645, 185]],
      arms: [[300, 640], [700, 640]],
      feet: [[450, 835], [550, 835]],
    },
  },

  // ───────────── medium (6 steps) ─────────────
  shifted(
    {
      slug: 'sleepy-fox',
      level: 'medium',
      rig: 'quadruped',
      title: { en: 'Sleepy Fox', de: 'Schläfriger Fuchs', ja: 'ねむいキツネ' },
      steps: [
        {
          hint: 'oval',
          strokes: [
            'M 500 170 C 630 170 700 230 700 320 C 700 400 590 460 500 495 C 410 460 300 400 300 320 C 300 230 370 170 500 170 Z',
          ],
          say: {
            en: 'Draw a round head with a pointy chin!',
            de: 'Mal einen runden Kopf mit spitzem Kinn!',
            ja: 'あごが とがった まるい あたまを かこう！',
          },
        },
        {
          hint: 'triangle',
          strokes: [
            'M 330 232 Q 285 150 305 85 Q 390 110 440 175',
            'M 670 232 Q 715 150 695 85 Q 610 110 560 175',
          ],
          say: {
            en: 'Add two tall pointy ears!',
            de: 'Jetzt zwei hohe, spitze Ohren!',
            ja: 'ながくて とがった みみを ふたつ！',
          },
        },
        {
          hint: 'curve',
          strokes: [
            'M 395 320 Q 430 352 465 320',
            'M 535 320 Q 570 352 605 320',
            'M 478 392 Q 500 380 522 392 Q 512 416 500 418 Q 488 416 478 392 Z',
          ],
          say: {
            en: 'Sleepy eyes are little smiles. Add a nose!',
            de: 'Schlafaugen sind kleine Bögen. Dazu eine Nase!',
            ja: 'ねむってる めと ちいさな はな！',
          },
        },
        {
          hint: 'zigzag',
          strokes: [
            'M 305 349 L 252 392 L 310 402 L 285 445 L 360 420',
            'M 695 349 L 748 392 L 690 402 L 715 445 L 640 420',
          ],
          say: {
            en: 'Zig-zag fluffy cheeks on both sides!',
            de: 'Flauschige Zickzack-Backen auf beiden Seiten!',
            ja: 'ほっぺに ギザギザの ふわふわ！',
          },
        },
        {
          hint: 'curve',
          strokes: [
            'M 420 459 Q 330 600 340 760 Q 350 840 500 840 Q 650 840 660 760 Q 670 600 580 459',
            'M 455 690 Q 445 790 455 838',
            'M 545 690 Q 555 790 545 838',
          ],
          say: {
            en: 'A round body and two front legs!',
            de: 'Ein runder Körper und zwei Vorderbeine!',
            ja: 'まるい からだと まえあしを かこう！',
          },
        },
        {
          hint: 'curve',
          strokes: [
            'M 641 801 C 760 840 900 780 900 640 C 900 560 870 520 840 500 C 800 560 760 620 657 667',
            'M 900 640 L 868 600 L 850 640 L 818 600 L 795 638 L 754 605',
            'M 740 170 L 790 170 L 740 220 L 790 220',
          ],
          say: {
            en: 'A big fluffy tail, and a little Z for snoring!',
            de: 'Ein dicker Schwanz und ein kleines Z zum Schnarchen!',
            ja: 'ふさふさ しっぽと すやすやの Z！',
          },
        },
      ],
      anchors: {
        eyes: [[430, 330], [570, 330]],
        ears: [[310, 110], [690, 110]],
        tail: [860, 560],
        feet: [[455, 838], [545, 838]],
      },
    },
    -80,
    20,
  ),
  {
    slug: 'puppy',
    level: 'medium',
    rig: 'quadruped',
    title: { en: 'Happy Puppy', de: 'Fröhlicher Welpe', ja: 'にこにこワンちゃん' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 330, 190, 165)],
        say: {
          en: 'Draw a big round head!',
          de: 'Mal einen großen runden Kopf!',
          ja: '大きな まるい あたまを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 355 224 Q 240 215 248 380 Q 255 480 300 475 Q 340 465 316 373',
          'M 645 224 Q 760 215 752 380 Q 745 480 700 475 Q 660 465 684 373',
        ],
        say: {
          en: 'Two long floppy ears, one on each side!',
          de: 'Zwei lange Schlappohren, links und rechts!',
          ja: 'たれた ながい みみを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(430, 310, 22), pupil(570, 310, 22), `${oval(500, 385, 34, 23)} ${oval(500, 382, 16, 9)}`],
        say: {
          en: 'Two dot eyes and a round nose!',
          de: 'Zwei Punktaugen und eine runde Nase!',
          ja: 'てんの めと まるい はな！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 500 408 Q 497 440 465 438 M 500 408 Q 503 440 535 438',
          'M 485 436 Q 485 475 500 475 Q 515 475 515 436',
          'M 535 300 Q 535 245 585 250 Q 640 260 632 315 Q 625 360 575 355 Q 535 350 535 300 Z',
        ],
        say: {
          en: 'A smile, a little tongue and a spot!',
          de: 'Ein Lächeln, eine kleine Zunge und ein Fleck!',
          ja: 'くちと したと もようを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 420 480 Q 335 600 345 760 Q 355 840 500 840 Q 645 840 655 760 Q 665 600 580 480',
          'M 455 690 Q 445 790 455 838',
          'M 545 690 Q 555 790 545 838',
        ],
        say: {
          en: 'A round body and two front legs!',
          de: 'Ein runder Körper und zwei Vorderbeine!',
          ja: 'まるい からだと まえあしを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 656 713 Q 760 700 790 590 Q 795 565 775 572 Q 740 650 652 668',
          'M 390 530 Q 500 560 610 530',
          circle(500, 566, 20),
        ],
        say: {
          en: 'A waggy tail, a collar and a round tag!',
          de: 'Ein Wedelschwanz, ein Halsband und eine Marke!',
          ja: 'ふりふり しっぽと くびわを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 310], [570, 310]],
      ears: [[262, 420], [738, 420]],
      tail: [780, 590],
      feet: [[455, 838], [545, 838]],
    },
  },
  {
    slug: 'teddy-bear',
    level: 'medium',
    rig: 'quadruped',
    title: { en: 'Cuddly Bear', de: 'Kuschelbär', ja: 'ふわふわクマ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 320, 170)],
        say: {
          en: 'Draw a big round head, like a ball!',
          de: 'Mal einen großen runden Kopf, wie einen Ball!',
          ja: 'ボールみたいな まるい あたま！',
        },
      },
      {
        hint: 'circle',
        strokes: ['M 348 244 A 65 65 0 1 1 424 168', 'M 576 168 A 65 65 0 1 1 652 244'],
        say: {
          en: 'Add two round ears on top!',
          de: 'Jetzt zwei runde Ohren oben drauf!',
          ja: 'まるい みみを ふたつ つけよう！',
        },
      },
      {
        hint: 'oval',
        strokes: [pupil(440, 290, 20), pupil(560, 290, 20), oval(500, 385, 72, 52)],
        say: {
          en: 'Two dot eyes and an oval for the snout!',
          de: 'Zwei Punktaugen und ein Oval für die Schnauze!',
          ja: 'てんの めと まるい はなさき！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 475 362 Q 500 348 525 362 Q 512 384 500 386 Q 488 384 475 362 Z',
          'M 500 386 Q 495 414 472 410 M 500 386 Q 505 414 528 410',
        ],
        say: {
          en: 'A little nose and a happy smile!',
          de: 'Eine kleine Nase und ein fröhliches Lächeln!',
          ja: 'ちいさな はなと にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 415 467 C 320 520 290 700 340 800 Q 500 860 660 800 C 710 700 680 520 585 467',
          'M 360 807 Q 325 885 405 888 Q 465 888 455 828',
          'M 640 807 Q 675 885 595 888 Q 535 888 545 828',
        ],
        say: {
          en: 'A round tummy and two big feet!',
          de: 'Ein runder Bauch und zwei große Füße!',
          ja: 'まるい からだと 大きな あし！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 366 512 Q 260 540 255 610 Q 260 650 323 616',
          'M 634 512 Q 740 540 745 610 Q 740 650 677 616',
          oval(500, 670, 95, 105),
        ],
        say: {
          en: 'Two arms for hugs and a round belly!',
          de: 'Zwei Arme zum Kuscheln und ein runder Bauch!',
          ja: 'ぎゅっと する うでと おなか！',
        },
      },
    ],
    anchors: {
      eyes: [[440, 290], [560, 290]],
      ears: [[355, 150], [645, 150]],
      arms: [[270, 600], [730, 600]],
      feet: [[400, 870], [600, 870]],
    },
  },
  {
    slug: 'jumpy-frog',
    level: 'medium',
    rig: 'quadruped',
    title: { en: 'Jumpy Frog', de: 'Hüpfender Frosch', ja: 'ぴょんぴょんカエル' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 540, 290, 195)],
        say: {
          en: 'Draw a big wide oval, like a jelly bean!',
          de: 'Mal ein großes, breites Oval, wie eine Bohne!',
          ja: 'よこに ながい 大きな まるを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: ['M 315 390 A 78 78 0 1 1 463 347', 'M 537 347 A 78 78 0 1 1 685 390'],
        say: {
          en: 'Two round bumps on top for the eyes!',
          de: 'Oben zwei runde Hügel für die Augen!',
          ja: 'うえに まるい めだまを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [pupil(385, 345, 28), pupil(615, 345, 28), 'M 360 560 Q 500 650 640 560'],
        say: {
          en: 'Two dot eyes and a great big smile!',
          de: 'Zwei Punktaugen und ein riesiges Lächeln!',
          ja: 'てんの めと 大きな にっこり くち！',
        },
      },
      {
        hint: 'dot',
        strokes: [oval(310, 560, 34, 24), oval(690, 560, 34, 24), `${circle(475, 495, 7)} ${circle(525, 495, 7)}`],
        say: {
          en: 'Rosy cheeks and two tiny nose dots!',
          de: 'Rosige Bäckchen und zwei kleine Nasenpunkte!',
          ja: 'ほっぺと ちいさな はなの てん！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 249 638 C 160 680 170 790 260 790 Q 330 790 380 718', 'M 751 638 C 840 680 830 790 740 790 Q 670 790 620 718'],
        say: {
          en: 'Two bent back legs on the sides!',
          de: 'Zwei gebeugte Hinterbeine an den Seiten!',
          ja: 'よこに まがった うしろあし！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 410 725 L 400 790 Q 415 808 430 792 Q 445 808 460 792 Q 475 806 480 785 L 470 734',
          'M 590 725 L 600 790 Q 585 808 570 792 Q 555 808 540 792 Q 525 806 520 785 L 530 734',
        ],
        say: {
          en: 'Two front feet with wiggly toes!',
          de: 'Zwei Vorderfüße mit wackeligen Zehen!',
          ja: 'まえあしに くねくね ゆびを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[385, 345], [615, 345]],
      feet: [[440, 795], [560, 795]],
      arms: [[210, 740], [790, 740]],
    },
  },

  // ───────────── tricky (8 steps) ─────────────
  {
    slug: 'brave-lion',
    level: 'tricky',
    rig: 'quadruped',
    title: { en: 'Brave Lion', de: 'Mutiger Löwe', ja: 'ゆうかんライオン' },
    steps: [
      {
        hint: 'wave',
        strokes: [
          'M 500 135 Q 574 75 608 164 Q 702 148 686 243 Q 775 276 715 350 Q 775 424 686 458 Q 702 552 608 536 Q 574 625 500 565 Q 426 625 393 536 Q 298 552 314 458 Q 225 424 285 350 Q 225 276 314 242 Q 298 148 392 164 Q 426 75 500 135 Z',
        ],
        say: {
          en: 'Draw a big bumpy cloud for the mane!',
          de: 'Mal eine große, wellige Wolke für die Mähne!',
          ja: 'もこもこの たてがみを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 350, 150)],
        say: {
          en: 'Now a round face in the middle!',
          de: 'Jetzt ein rundes Gesicht in die Mitte!',
          ja: 'まんなかに まるい かおを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: ['M 375 267 A 40 40 0 1 1 435 215', 'M 565 215 A 40 40 0 1 1 625 267'],
        say: {
          en: 'Two little round ears on the face!',
          de: 'Zwei kleine runde Ohren an das Gesicht!',
          ja: 'ちいさな まるい みみを ふたつ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(445, 335, 20), pupil(555, 335, 20)],
        say: {
          en: 'Two shiny dot eyes!',
          de: 'Zwei glänzende Punktaugen!',
          ja: 'きらきらの てんの め！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 470 392 Q 500 377 530 392 Q 512 422 500 425 Q 488 422 470 392 Z',
          'M 500 425 Q 492 460 460 454 M 500 425 Q 508 460 540 454',
        ],
        say: {
          en: 'A triangle nose and a happy smile!',
          de: 'Eine Dreiecksnase und ein fröhliches Lächeln!',
          ja: 'さんかくの はなと にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 346 536 C 320 640 320 780 350 850 Q 500 880 650 850 C 680 780 680 640 654 536'],
        say: {
          en: 'A round body under the mane!',
          de: 'Ein runder Körper unter der Mähne!',
          ja: 'たてがみの したに からだを かこう！',
        },
      },
      {
        hint: 'line',
        strokes: ['M 445 650 Q 435 760 440 863', 'M 555 650 Q 565 760 560 863'],
        say: {
          en: 'Two front legs, straight down!',
          de: 'Zwei Vorderbeine, gerade nach unten!',
          ja: 'まっすぐな まえあしを ふたつ！',
        },
      },
      {
        hint: 'loop',
        strokes: ['M 669 771 C 760 780 800 720 790 640', 'M 790 640 Q 745 600 790 555 Q 835 600 790 640 Z'],
        say: {
          en: 'A long tail with a fluffy tip!',
          de: 'Ein langer Schwanz mit Puschel am Ende!',
          ja: 'ながい しっぽに ふさふさを つけよう！',
        },
      },
    ],
    anchors: {
      eyes: [[445, 335], [555, 335]],
      ears: [[400, 225], [600, 225]],
      tail: [790, 600],
      feet: [[440, 860], [560, 860]],
    },
  },
  {
    slug: 'baby-elephant',
    level: 'tricky',
    rig: 'quadruped',
    title: { en: 'Baby Elephant', de: 'Kleiner Elefant', ja: 'こどものゾウ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(500, 330, 165)],
        say: {
          en: 'Draw a big round head!',
          de: 'Mal einen großen runden Kopf!',
          ja: '大きな まるい あたまを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 383 213 C 230 120 130 260 160 400 C 185 520 320 540 383 447',
          'M 617 213 C 770 120 870 260 840 400 C 815 520 680 540 617 447',
        ],
        say: {
          en: 'Two giant floppy ears, like big leaves!',
          de: 'Zwei riesige Ohren, wie große Blätter!',
          ja: 'はっぱみたいな 大きな みみ！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(440, 300, 20), pupil(560, 300, 20)],
        say: {
          en: 'Two little dot eyes!',
          de: 'Zwei kleine Punktaugen!',
          ja: 'ちいさな てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 457 489 C 450 600 470 700 540 705 C 590 708 620 670 615 635 Q 590 625 575 645 C 560 668 530 665 528 620 C 526 570 535 530 543 489',
        ],
        say: {
          en: 'A long trunk that curls up at the end!',
          de: 'Ein langer Rüssel, der sich unten einrollt!',
          ja: 'ながい はなを くるんと かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 357 247 C 260 200 200 300 220 380 C 240 450 310 460 357 412',
          'M 643 247 C 740 200 800 300 780 380 C 760 450 690 460 643 412',
        ],
        say: {
          en: 'A curvy line inside each ear!',
          de: 'Eine runde Linie in jedes Ohr!',
          ja: 'みみの なかに まるい せんを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 285 505 C 250 600 260 700 300 750 Q 500 780 700 750 C 740 700 750 600 715 505'],
        say: {
          en: 'A big round body under the head!',
          de: 'Ein großer runder Körper unter dem Kopf!',
          ja: 'あたまの したに 大きな からだ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 330 754 L 325 880 Q 385 905 445 880 L 440 764', 'M 670 754 L 675 880 Q 615 905 555 880 L 560 764'],
        say: {
          en: 'Two strong legs, like little drums!',
          de: 'Zwei starke Beine, wie kleine Trommeln!',
          ja: 'たいこみたいな ふとい あし！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 340 885 Q 356 845 372 892 Q 388 845 405 891 Q 420 848 430 886',
          'M 660 885 Q 644 845 628 892 Q 612 845 595 891 Q 580 848 570 886',
          'M 720 714 Q 775 712 790 655',
        ],
        say: {
          en: 'Little toenails and a tiny tail!',
          de: 'Kleine Zehennägel und ein winziger Schwanz!',
          ja: 'あしの つめと ちいさな しっぽ！',
        },
      },
    ],
    anchors: {
      eyes: [[440, 300], [560, 300]],
      ears: [[190, 360], [810, 360]],
      tail: [785, 668],
      feet: [[385, 885], [615, 885]],
    },
  },
]);
