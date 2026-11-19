import { circle, defineTheme, oval, pupil } from '../define';

export default defineTheme('ocean', [
  // ---------------------------------------------------------------- easy
  {
    slug: 'little-fish',
    level: 'easy',
    rig: 'fish',
    title: { en: 'Little Fish', de: 'Kleiner Fisch', ja: 'ちいさな おさかな' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(470, 500, 270, 190)],
        say: {
          en: 'Draw a big oval body, like an egg!',
          de: 'Mal einen großen ovalen Bauch, wie ein Ei!',
          ja: 'たまごみたいな おおきな まるを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 214 440 Q 140 380 90 320 Q 120 500 90 680 Q 140 620 214 560'],
        say: {
          en: 'Add a pointy tail at the back!',
          de: 'Jetzt hinten eine spitze Schwanzflosse!',
          ja: 'うしろに とがった しっぽを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [circle(600, 440, 42), pupil(610, 445, 18), 'M 620 560 Q 660 595 700 560'],
        say: {
          en: 'A big round eye and a happy smile!',
          de: 'Ein großes rundes Auge und ein fröhliches Lächeln!',
          ja: 'まるい めと にっこり くちを かいてね！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 380 321 Q 400 230 470 240 Q 520 250 540 316',
          'M 430 520 Q 480 590 410 620 Q 390 570 430 520 Z',
          circle(820, 340, 28),
        ],
        say: {
          en: 'Now two little fins and a bubble!',
          de: 'Jetzt zwei kleine Flossen und eine Blase!',
          ja: 'ちいさな ひれと あわを かいてね！',
        },
      },
    ],
    anchors: {
      eyes: [[600, 440]],
      tail: [110, 500],
      fins: [[470, 260], [420, 575]],
    },
  },
  {
    slug: 'crab',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Happy Crab', de: 'Fröhliche Krabbe', ja: 'にこにこ カニ' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 560, 280, 180)],
        say: {
          en: 'Draw a wide oval body, nice and big!',
          de: 'Mal einen breiten, großen ovalen Körper!',
          ja: 'よこながの おおきな まるを かこう！',
        },
      },
      {
        hint: 'loop',
        strokes: [
          'M 420 387 L 420 307 A 45 45 0 1 1 420 217 A 45 45 0 1 1 420 307 ' + pupil(426, 265, 20),
          'M 580 387 L 580 307 A 45 45 0 1 1 580 217 A 45 45 0 1 1 580 307 ' + pupil(574, 265, 20),
          'M 420 580 Q 500 650 580 580',
        ],
        say: {
          en: 'Two eyes on little sticks and a big smile!',
          de: 'Zwei Augen auf kleinen Stielen und ein großes Lächeln!',
          ja: 'ぼうの さきに めを ふたつ、にっこり くち！',
        },
      },
      {
        hint: 'zigzag',
        strokes: [
          'M 224 590 L 140 635 L 249 640 L 170 705 L 285 675 L 220 765 L 334 705',
          'M 776 590 L 860 635 L 751 640 L 830 705 L 715 675 L 780 765 L 666 705',
        ],
        say: {
          en: 'Zig-zag legs on both sides!',
          de: 'Zickzack-Beinchen auf beiden Seiten!',
          ja: 'りょうがわに ぎざぎざの あしを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 235 502 L 138 394 A 85 85 0 0 1 144 243 L 180 300 L 216 243 A 85 85 0 0 1 222 394 L 260 467',
          'M 765 502 L 862 394 A 85 85 0 0 0 856 243 L 820 300 L 784 243 A 85 85 0 0 0 778 394 L 740 467',
        ],
        say: {
          en: 'Now two big pinchy claws. Snip snap!',
          de: 'Jetzt zwei große Zwickscheren. Schnipp schnapp!',
          ja: 'おおきな はさみを ふたつ。ちょきちょき！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 262], [580, 262]],
      arms: [[180, 320], [820, 320]],
      feet: [[200, 740], [800, 740]],
    },
  },
  {
    slug: 'jellyfish',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Wobbly Jellyfish', de: 'Wackelqualle', ja: 'ゆらゆら クラゲ' },
    steps: [
      {
        hint: 'curve',
        strokes: [
          'M 250 480 C 250 140 750 140 750 480 Q 700 520 650 480 Q 600 520 550 480 Q 500 520 450 480 Q 400 520 350 480 Q 300 520 250 480 Z',
        ],
        say: {
          en: 'Draw a round dome with a wavy bottom!',
          de: 'Mal eine runde Kuppel mit welligem Rand!',
          ja: 'すそが なみなみの まるい かさを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(420, 380, 24), pupil(580, 380, 24), 'M 450 430 Q 500 465 550 430'],
        say: {
          en: 'Two dot eyes and a sweet smile!',
          de: 'Zwei Punktaugen und ein süßes Lächeln!',
          ja: 'てんの めと にっこり くちを かいてね！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 400 500 Q 370 550 400 600 Q 430 650 400 700 Q 370 750 400 800',
          'M 500 500 Q 470 550 500 600 Q 530 650 500 700 Q 470 750 500 800 Q 530 850 500 880',
          'M 600 500 Q 570 550 600 600 Q 630 650 600 700 Q 570 750 600 800',
        ],
        say: {
          en: 'Draw three long wavy lines hanging down!',
          de: 'Jetzt drei lange Wellenlinien nach unten!',
          ja: 'ながい なみなみの せんを みっつ かこう！',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 300 500 Q 260 560 290 620 Q 320 680 280 740',
          'M 700 500 Q 740 560 710 620 Q 680 680 720 740',
        ],
        say: {
          en: 'Two more wiggly arms at the sides!',
          de: 'Noch zwei wackelige Arme an den Seiten!',
          ja: 'よこにも くねくねの てを ふたつ！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 380], [580, 380]],
      arms: [[285, 700], [715, 700]],
      feet: [[400, 800], [600, 800]],
    },
  },
  {
    slug: 'starfish',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Smiley Starfish', de: 'Lachender Seestern', ja: 'にっこり ヒトデ' },
    steps: [
      {
        hint: 'triangle',
        strokes: [
          'M 477 212 Q 500 160 523 212 L 587 363 Q 603 398 642 402 L 805 417 Q 861 423 819 460 L 696 568 Q 666 594 675 632 L 711 792 Q 723 847 674 818 L 534 735 Q 500 715 466 735 L 326 818 Q 277 847 289 792 L 325 632 Q 334 594 304 568 L 181 460 Q 139 423 195 417 L 358 402 Q 397 398 413 363 Z',
        ],
        say: {
          en: 'Draw a big star with five round arms!',
          de: 'Mal einen großen Stern mit fünf runden Armen!',
          ja: 'てが いつつの おおきな ほしを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(450, 500, 22), pupil(550, 500, 22)],
        say: {
          en: 'Two dot eyes in the middle!',
          de: 'Zwei Punktaugen in die Mitte!',
          ja: 'まんなかに てんの めを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 445 570 Q 500 615 555 570', circle(370, 710, 22), circle(630, 710, 22)],
        say: {
          en: 'A happy smile and two little spots!',
          de: 'Ein fröhliches Lächeln und zwei kleine Tupfen!',
          ja: 'にっこり くちと まるい もようを ふたつ！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 300, 22), circle(260, 450, 22), circle(740, 450, 22)],
        say: {
          en: 'Three more spots on the top arms!',
          de: 'Noch drei Tupfen auf die oberen Arme!',
          ja: 'うえの てにも もようを みっつ！',
        },
      },
    ],
    anchors: {
      eyes: [[450, 500], [550, 500]],
      arms: [[200, 440], [800, 440]],
      feet: [[310, 800], [690, 800]],
    },
  },
  // ---------------------------------------------------------------- medium
  {
    slug: 'octopus',
    level: 'medium',
    rig: 'blob',
    title: { en: 'Silly Octopus', de: 'Lustiger Oktopus', ja: 'おちゃめな タコ' },
    steps: [
      {
        hint: 'oval',
        strokes: [oval(500, 400, 240, 230)],
        say: {
          en: 'Draw a big round head, like a balloon!',
          de: 'Mal einen großen runden Kopf, wie einen Ballon!',
          ja: 'ふうせんみたいな まるい あたまを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(420, 400, 48), circle(580, 400, 48)],
        say: {
          en: 'Add two big round eyes!',
          de: 'Jetzt zwei große runde Augen!',
          ja: 'おおきな まるい めを ふたつ かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(428, 408, 22), pupil(588, 408, 22), 'M 450 500 Q 500 540 550 500'],
        say: {
          en: 'Dot the eyes and add a smile!',
          de: 'Punkte in die Augen und ein Lächeln!',
          ja: 'めに てんを うって にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 278 487 Q 260 557 260 568 Q 261 579 260 589 Q 258 600 251 612 Q 244 625 231 640 Q 218 655 203 671 Q 187 688 174 706 Q 161 723 151 740 L 141 757 Q 123 782 142 796 Q 162 810 180 784 Q 204 758 218 745 Q 232 733 249 720 Q 266 706 284 691 Q 302 676 318 659 Q 333 641 342 622 Q 352 602 356 583 Q 361 564 352 569 L 343 574',
          'M 350 580 Q 345 622 343 637 Q 341 651 338 668 Q 336 685 337 702 Q 337 719 339 733 Q 340 747 340 758 Q 340 769 334 781 Q 329 793 315 808 L 301 822 Q 280 843 295 860 Q 311 876 333 856 Q 368 825 380 807 Q 392 789 396 770 Q 400 751 401 735 Q 402 719 403 706 Q 405 693 409 680 Q 413 667 418 651 Q 422 636 423 627 L 424 618',
          'M 431 620 Q 434 655 435 669 Q 437 682 437 693 Q 438 705 435 717 Q 433 729 427 743 Q 422 756 418 773 Q 413 789 413 807 Q 413 824 417 840 L 422 856 Q 430 883 451 878 Q 472 872 465 844 Q 459 819 460 809 Q 462 799 466 787 Q 471 775 478 761 Q 484 746 489 730 Q 494 714 496 697 Q 497 681 497 666 Q 496 651 496 641 L 496 630',
        ],
        say: {
          en: 'Three wiggly arms on this side!',
          de: 'Drei wackelige Arme auf diese Seite!',
          ja: 'くねくねの あしを みっつ かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 722 487 Q 740 557 740 568 Q 739 579 740 589 Q 742 600 749 612 Q 756 625 769 640 Q 782 655 797 671 Q 813 688 826 706 Q 839 723 849 740 L 859 757 Q 877 782 858 796 Q 838 810 820 784 Q 796 758 782 745 Q 768 733 751 720 Q 734 706 716 691 Q 698 676 682 659 Q 667 641 658 622 Q 648 602 644 583 Q 639 564 648 569 L 657 574',
          'M 650 580 Q 655 622 657 637 Q 659 651 662 668 Q 664 685 663 702 Q 663 719 661 733 Q 660 747 660 758 Q 660 769 666 781 Q 671 793 685 808 L 699 822 Q 720 843 705 860 Q 689 876 667 856 Q 632 825 620 807 Q 608 789 604 770 Q 600 751 599 735 Q 598 719 597 706 Q 595 693 591 680 Q 587 667 582 651 Q 578 636 577 627 L 576 618',
          'M 569 620 Q 566 655 565 669 Q 563 682 563 693 Q 562 705 565 717 Q 567 729 573 743 Q 578 756 582 773 Q 587 789 587 807 Q 587 824 583 840 L 578 856 Q 570 883 549 878 Q 528 872 535 844 Q 541 819 540 809 Q 538 799 534 787 Q 529 775 522 761 Q 516 746 511 730 Q 506 714 504 697 Q 503 681 503 666 Q 504 651 504 641 L 504 630',
        ],
        say: {
          en: 'Three more wiggly arms on the other side!',
          de: 'Noch drei wackelige Arme auf die andere Seite!',
          ja: 'はんたいがわにも あしを みっつ！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(400, 260, 24), circle(500, 225, 18), circle(605, 255, 26)],
        say: {
          en: 'Little round spots on the head!',
          de: 'Kleine runde Tupfen auf den Kopf!',
          ja: 'あたまに まるい もようを かいてね！',
        },
      },
    ],
    anchors: {
      eyes: [[420, 400], [580, 400]],
      arms: [[190, 700], [810, 700]],
      feet: [[370, 850], [630, 850]],
    },
  },
  {
    slug: 'whale',
    level: 'medium',
    rig: 'fish',
    title: { en: 'Big Blue Whale', de: 'Großer Blauwal', ja: 'おおきな クジラ' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          'M 270 470 C 330 300 520 260 650 275 C 800 295 870 420 860 540 C 850 690 720 760 560 760 C 420 760 320 700 270 560 Q 255 515 270 470 Z',
        ],
        say: {
          en: 'Draw a big round body, like a bean!',
          de: 'Mal einen großen runden Körper, wie eine Bohne!',
          ja: 'おまめみたいな おおきな からだを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 270 470 Q 220 430 205 370 Q 240 300 220 220 Q 160 260 165 320 Q 110 270 50 280 Q 90 350 150 380 Q 200 500 270 560',
        ],
        say: {
          en: 'Add a tail with two flappy ends!',
          de: 'Jetzt eine Schwanzflosse mit zwei Enden!',
          ja: 'ふたつに わかれた しっぽを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(720, 460, 22), 'M 690 560 Q 760 610 830 570'],
        say: {
          en: 'A dot eye and a long happy smile!',
          de: 'Ein Punktauge und ein langes Lächeln!',
          ja: 'てんの めと ながい にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 470 560 Q 560 535 590 610 Q 500 625 470 560 Z'],
        say: {
          en: 'Draw a little flipper on its side!',
          de: 'Mal eine kleine Flosse an die Seite!',
          ja: 'よこに ちいさな ひれを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 650 275 Q 630 190 560 170', 'M 650 275 L 650 160', 'M 650 275 Q 670 190 740 170'],
        say: {
          en: 'Whoosh! Three water lines on top!',
          de: 'Wusch! Drei Wasserstrahlen oben drauf!',
          ja: 'ぴゅー！ うえに みずの せんを みっつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 330 667 Q 560 620 800 679', circle(795, 520, 20)],
        say: {
          en: 'A curvy tummy line and a rosy cheek!',
          de: 'Eine runde Bauchlinie und eine rosige Wange!',
          ja: 'おなかの せんと ほっぺを かいてね！',
        },
      },
    ],
    anchors: {
      eyes: [[720, 460]],
      tail: [150, 300],
      fins: [[530, 585]],
    },
  },
  {
    slug: 'turtle',
    level: 'medium',
    rig: 'quadruped',
    title: { en: 'Tiny Turtle', de: 'Kleine Schildkröte', ja: 'ちいさな カメ' },
    steps: [
      {
        hint: 'curve',
        strokes: ['M 220 600 C 220 280 780 280 780 600 Q 500 640 220 600 Z'],
        say: {
          en: 'Draw a big dome, like half a ball!',
          de: 'Mal eine große Kuppel, wie einen halben Ball!',
          ja: 'はんぶんの ボールみたいな やまを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: ['M 737 464 A 95 95 0 1 1 777 559'],
        say: {
          en: 'Add a round head peeking out!',
          de: 'Jetzt schaut ein runder Kopf heraus!',
          ja: 'まるい あたまが ひょっこり！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(850, 455, 18), 'M 840 515 Q 870 535 900 510'],
        say: {
          en: 'A dot eye and a happy smile!',
          de: 'Ein Punktauge und ein fröhliches Lächeln!',
          ja: 'てんの めと にっこり くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 290 609 Q 280 700 340 700 Q 400 700 390 617',
          'M 610 617 Q 600 700 660 700 Q 720 700 710 609',
        ],
        say: {
          en: 'Two short legs below, like little bumps!',
          de: 'Zwei kurze Beinchen unten, wie kleine Bögen!',
          ja: 'したに みじかい あしを ふたつ！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 227 540 L 150 585 L 222 569', 'M 320 612 C 330 440 670 440 680 612'],
        say: {
          en: 'A tiny pointy tail and a rainbow line!',
          de: 'Ein kleiner spitzer Schwanz und ein Regenbogen!',
          ja: 'とがった しっぽと にじの せん！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(500, 530, 28), circle(410, 578, 22), circle(590, 578, 22)],
        say: {
          en: 'Three round spots on the shell!',
          de: 'Drei runde Flecken auf den Panzer!',
          ja: 'こうらに まるい もようを みっつ！',
        },
      },
    ],
    anchors: {
      eyes: [[850, 455]],
      tail: [165, 580],
      feet: [[340, 690], [660, 690]],
    },
  },
  {
    slug: 'pufferfish',
    level: 'medium',
    rig: 'fish',
    title: { en: 'Puffy Pufferfish', de: 'Kleiner Kugelfisch', ja: 'ぷくぷく フグ' },
    steps: [
      {
        hint: 'circle',
        strokes: [circle(480, 500, 260)],
        say: {
          en: 'Draw a big round body, like a ball!',
          de: 'Mal einen großen runden Körper, wie einen Ball!',
          ja: 'ボールみたいな まるい からだを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 225 450 Q 160 380 110 390 Q 140 500 110 610 Q 160 620 225 550'],
        say: {
          en: 'Add a little fan tail at the back!',
          de: 'Hinten eine kleine Fächerflosse dazu!',
          ja: 'うしろに ちいさな しっぽを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(570, 430, 50), pupil(582, 436, 22), 'M 630 570 Q 675 605 715 565'],
        say: {
          en: 'A big round eye and a smile!',
          de: 'Ein großes rundes Auge und ein Lächeln!',
          ja: 'おおきな まるい めと にっこり くち！',
        },
      },
      {
        hint: 'oval',
        strokes: ['M 430 540 Q 520 550 510 630 Q 430 620 430 540 Z', circle(650, 505, 22)],
        say: {
          en: 'A little fin and a rosy cheek!',
          de: 'Eine kleine Flosse und eine rosige Wange!',
          ja: 'ちいさな ひれと ほっぺを かいてね！',
        },
      },
      {
        hint: 'zigzag',
        strokes: [
          'M 236 411 L 212 345 L 281 333 L 281 263 L 350 275 L 374 209 L 435 244 L 480 190 L 525 244 L 586 209 L 610 275 L 679 263 L 679 333 L 748 345 L 724 411',
        ],
        say: {
          en: 'Puff! Zig-zag spikes all along the top!',
          de: 'Puff! Zickzack-Stacheln oben herum!',
          ja: 'ぷくっ！ うえに ぎざぎざを かこう！',
        },
      },
      {
        hint: 'zigzag',
        strokes: [
          'M 724 589 L 748 655 L 679 667 L 679 737 L 610 725 L 586 791 L 525 756 L 480 810 L 435 756 L 374 791 L 350 725 L 281 737 L 281 667 L 212 655 L 236 589',
        ],
        say: {
          en: 'More zig-zag spikes along the bottom!',
          de: 'Noch mehr Zickzack-Stacheln unten herum!',
          ja: 'したにも ぎざぎざを かこう！',
        },
      },
    ],
    anchors: {
      eyes: [[570, 430]],
      tail: [130, 500],
      fins: [[470, 585]],
    },
  },
  // ---------------------------------------------------------------- tricky
  {
    slug: 'friendly-shark',
    level: 'tricky',
    rig: 'fish',
    title: { en: 'Friendly Shark', de: 'Freundlicher Hai', ja: 'やさしい サメ' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          'M 240 470 C 330 360 520 320 680 340 C 800 355 880 420 880 490 C 880 560 800 620 660 630 C 500 640 340 610 240 550 Q 225 510 240 470 Z',
        ],
        say: {
          en: 'Draw a long body, like a big pickle!',
          de: 'Mal einen langen Körper, wie eine große Gurke!',
          ja: 'きゅうりみたいな ながい からだを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 240 470 Q 240 380 140 290 Q 150 420 175 505 Q 150 590 150 690 Q 230 630 240 550'],
        say: {
          en: 'Add a tail shaped like a moon!',
          de: 'Jetzt eine Schwanzflosse wie ein Mond!',
          ja: 'おつきさまの かたちの しっぽ！',
        },
      },
      {
        hint: 'circle',
        strokes: [circle(750, 430, 34), pupil(756, 432, 16)],
        say: {
          en: 'Draw a round eye with a dot inside!',
          de: 'Mal ein rundes Auge mit Punkt darin!',
          ja: 'まるの なかに てんを うって めに！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 700 530 Q 790 590 859 549', circle(820, 500, 18)],
        say: {
          en: 'A big friendly smile and a cheek!',
          de: 'Ein großes, freundliches Lächeln und eine Wange!',
          ja: 'おおきな にっこり くちと ほっぺ！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 460 350 Q 490 280 490 220 Q 500 205 515 220 Q 560 280 600 335'],
        say: {
          en: 'A pointy fin on its back!',
          de: 'Eine spitze Flosse auf den Rücken!',
          ja: 'せなかに とがった ひれを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 520 629 Q 470 720 450 740 Q 540 730 600 632', 'M 360 600 Q 340 650 330 660 Q 380 650 420 615'],
        say: {
          en: 'Two little fins underneath!',
          de: 'Zwei kleine Flossen unten dran!',
          ja: 'したに ちいさな ひれを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 240 550 Q 480 580 700 530'],
        say: {
          en: 'A curvy line for its white tummy!',
          de: 'Eine runde Linie für den hellen Bauch!',
          ja: 'しろい おなかの せんを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 610 425 Q 625 455 610 485', 'M 640 420 Q 655 450 640 480', 'M 670 420 Q 685 450 670 480'],
        say: {
          en: 'Three little gill lines. Hello, shark!',
          de: 'Drei kleine Kiemenstriche. Hallo, Hai!',
          ja: 'えらの せんを みっつ。やあ、サメさん！',
        },
      },
    ],
    anchors: {
      eyes: [[750, 430]],
      tail: [170, 500],
      fins: [[505, 240], [480, 700]],
    },
  },
  {
    slug: 'narwhal',
    level: 'tricky',
    rig: 'fish',
    title: { en: 'Sweet Narwhal', de: 'Süßer Narwal', ja: 'かわいい イッカク' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          'M 760 480 C 710 330 560 290 440 300 C 300 315 230 420 230 540 C 230 680 340 760 500 760 C 630 760 720 700 760 570 Q 775 525 760 480 Z',
        ],
        say: {
          en: 'Draw a chubby body, like a big bean!',
          de: 'Mal einen dicken Körper, wie eine große Bohne!',
          ja: 'ぽっちゃりした おまめの かたちを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 760 480 Q 800 455 825 405 Q 790 340 815 270 Q 865 310 870 365 Q 915 330 965 335 Q 940 400 885 430 Q 880 530 760 570',
        ],
        say: {
          en: 'Add a tail with two round flaps!',
          de: 'Jetzt eine Schwanzflosse mit zwei Lappen!',
          ja: 'ふたつに わかれた しっぽを かこう！',
        },
      },
      {
        hint: 'dot',
        strokes: [pupil(340, 470, 22), 'M 270 560 Q 310 610 370 590'],
        say: {
          en: 'A dot eye and a happy smile!',
          de: 'Ein Punktauge und ein fröhliches Lächeln!',
          ja: 'てんの めと にっこり くち！',
        },
      },
      {
        hint: 'triangle',
        strokes: ['M 290 372 L 190 110 L 350 326'],
        say: {
          en: 'Draw a long pointy horn on top!',
          de: 'Mal ein langes spitzes Horn oben drauf!',
          ja: 'あたまに ながい つのを かこう！',
        },
      },
      {
        hint: 'line',
        strokes: ['M 265 307 L 297 255', 'M 240 241 L 257 201', 'M 220 189 L 225 158'],
        say: {
          en: 'Swirly lines across the horn!',
          de: 'Kringel-Linien quer über das Horn!',
          ja: 'つのに ななめの せんを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 520 570 Q 610 550 640 620 Q 550 635 520 570 Z', circle(405, 555, 20)],
        say: {
          en: 'A little flipper and a rosy cheek!',
          de: 'Eine kleine Flosse und eine rosige Wange!',
          ja: 'ちいさな ひれと ほっぺを かいてね！',
        },
      },
      {
        hint: 'curve',
        strokes: ['M 270 667 Q 480 640 700 681'],
        say: {
          en: 'A curvy line for the tummy!',
          de: 'Eine runde Linie für den Bauch!',
          ja: 'おなかに まるい せんを かこう！',
        },
      },
      {
        hint: 'oval',
        strokes: [oval(500, 370, 22, 16), oval(580, 385, 20, 15), oval(655, 420, 18, 13)],
        say: {
          en: 'Spots on its back. So sparkly!',
          de: 'Tupfen auf den Rücken. So hübsch!',
          ja: 'せなかに もようを かいたら できあがり！',
        },
      },
    ],
    anchors: {
      eyes: [[340, 470]],
      tail: [880, 380],
      fins: [[580, 595]],
    },
  },
]);
