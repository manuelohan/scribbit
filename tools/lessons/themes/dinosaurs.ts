import { circle, defineTheme, oval, pupil } from '../define';

// Dinosaurs: friendly, round, never scary. Junction points were computed so lines meet.
export default defineTheme('dinosaurs', [
  {
    slug: 'hatchling',
    level: 'easy',
    rig: 'blob',
    title: { en: 'Hello Hatchling', de: 'Hallo, Dino-Baby', ja: 'たまごの あかちゃん' },
    steps: [
      {
        hint: 'zigzag',
        strokes: [
          'M 260 580 L 320 530 L 380 590 L 440 530 L 500 590 L 560 530 L 620 590 L 680 530 L 740 580 C 760 760 670 900 500 900 C 330 900 240 760 260 580 Z',
        ],
        say: {
          en: 'Draw a big egg with a zig-zag top!',
          de: 'Mal ein großes Ei mit Zickzack oben!',
          ja: 'ギザギザの おおきな たまごを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 320 530 A 206 206 0 1 1 680 530',
        ],
        say: {
          en: 'Now a round head peeking out!',
          de: 'Jetzt schaut ein runder Kopf heraus!',
          ja: 'まるい あたまが ひょっこり！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(428, 412, 30),
          pupil(572, 412, 30),
          'M 445 485 Q 500 530 555 485',
        ],
        say: {
          en: 'Two dot eyes and a happy smile!',
          de: 'Zwei Punktaugen und ein fröhliches Lächeln!',
          ja: 'てんの めと にっこり くちを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 345 555 Q 335 495 380 497 Q 425 495 415 555',
          'M 585 555 Q 575 495 620 497 Q 665 495 655 555',
          'M 410 245 Q 400 120 457 229 Q 500 60 543 229 Q 600 120 590 245',
        ],
        say: {
          en: 'Add little hands and bumpy spikes on top!',
          de: 'Noch kleine Hände und Zacken oben drauf!',
          ja: 'ちいさな てと あたまに トゲトゲ！',
        },
      },
    ],
    anchors: {
      eyes: [[430, 415], [570, 415]],
      arms: [[380, 515], [620, 515]],
    },
  },
  {
    slug: 'long-neck',
    level: 'easy',
    rig: 'quadruped',
    title: { en: 'Long-Neck Dino', de: 'Langhals-Dino', ja: 'くびながの きょうりゅう' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          oval(502, 620, 220, 140),
        ],
        say: {
          en: 'Draw a big oval for the body!',
          de: 'Mal ein großes Oval für den Bauch!',
          ja: 'おおきな たまごがたの からだを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          oval(252, 240, 115, 90),
          'M 195 318 Q 207 500 295 572',
          'M 310 318 Q 314 450 392 499',
        ],
        say: {
          en: 'Add a long neck and a little head!',
          de: 'Dazu ein langer Hals und ein kleiner Kopf!',
          ja: 'ながい くびと ちいさな あたま！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(214, 228, 18),
          pupil(290, 228, 18),
          'M 207 280 Q 252 308 297 280',
        ],
        say: {
          en: 'Two dot eyes and a sweet smile!',
          de: 'Zwei Punktaugen und ein süßes Lächeln!',
          ja: 'てんの めと にこにこ くち！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 327 705 L 327 830 Q 354 851 380 830 L 380 775 Q 395 745 410 775 L 410 830 Q 437 851 463 830 L 463 758',
          'M 544 757 L 544 830 Q 571 851 597 830 L 597 775 Q 612 745 627 775 L 627 830 Q 654 851 680 830 L 680 702',
          'M 715 584 Q 802 580 862 495 Q 827 620 715 656',
        ],
        say: {
          en: 'Four chunky legs and a swishy tail!',
          de: 'Vier dicke Beine und ein Schwanz zum Wedeln!',
          ja: 'あしを よっつと ゆらゆら しっぽ！',
        },
      },
    ],
    anchors: {
      eyes: [[214, 228], [290, 228]],
      feet: [[353, 830], [437, 830], [570, 830], [654, 830]],
      tail: [847, 515],
    },
  },
  {
    slug: 'stegosaurus',
    level: 'easy',
    rig: 'quadruped',
    title: { en: 'Friendly Stego', de: 'Freundlicher Stego', ja: 'なかよし ステゴ' },
    steps: [
      {
        hint: 'curve',
        strokes: [
          'M 294 520 C 378 340 648 340 738 520 Q 798 580 898 570 Q 828 670 648 670 Q 448 680 288 647',
        ],
        say: {
          en: 'Draw a big hill body with a pointy tail!',
          de: 'Mal einen Hügel-Bauch mit spitzem Schwanz!',
          ja: 'おやまの からだと とがった しっぽ！',
        },
      },
      {
        hint: 'circle',
        strokes: [
          circle(208, 580, 105),
        ],
        say: {
          en: 'Add a round head, like a ball!',
          de: 'Jetzt ein runder Kopf, wie ein Ball!',
          ja: 'ボールみたいな まるい あたま！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(170, 562, 18),
          pupil(240, 562, 18),
          'M 160 620 Q 203 652 246 620',
        ],
        say: {
          en: 'Two dot eyes and a big smile!',
          de: 'Zwei Punktaugen und ein breites Lächeln!',
          ja: 'てんの めと にっこり くち！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 364 433 L 367 327 L 450 393 L 492 295 L 546 387 L 621 311 L 638 416 L 732 370 L 706 471',
          'M 328 655 L 328 770 Q 353 790 378 770 L 378 725 Q 393 695 408 725 L 408 770 Q 433 790 458 770 L 458 669',
          'M 528 672 L 528 770 Q 553 790 578 770 L 578 725 Q 591 695 603 725 L 603 770 Q 626 788 648 770 L 648 670',
        ],
        say: {
          en: 'Pointy plates on the back and four short legs!',
          de: 'Spitze Zacken auf den Rücken und vier kurze Beine!',
          ja: 'せなかに さんかく、みじかい あしも！',
        },
      },
    ],
    anchors: {
      eyes: [[170, 562], [240, 562]],
      feet: [[353, 770], [433, 770], [553, 770], [626, 770]],
      tail: [878, 580],
    },
  },
  {
    slug: 'ankylosaurus',
    level: 'easy',
    rig: 'quadruped',
    title: { en: 'Bumpy Ankylo', de: 'Huckel-Ankylo', ja: 'でこぼこ アンキロ' },
    steps: [
      {
        hint: 'wave',
        strokes: [
          'M 723 553 Q 724 491 669 464 Q 639 410 578 414 Q 527 375 470 405 Q 406 389 365 440 Q 298 454 283 520 Q 223 573 245 650 Q 485 680 723 648',
        ],
        say: {
          en: 'Draw a big bumpy dome, like a hill!',
          de: 'Mal eine große, hubbelige Kuppel wie einen Hügel!',
          ja: 'でこぼこの おやまを かこう！',
        },
      },
      {
        hint: 'circle',
        strokes: [
          circle(805, 600, 95),
        ],
        say: {
          en: 'Add a round head at the front!',
          de: 'Vorne kommt ein runder Kopf dran!',
          ja: 'まえに まるい あたまを かこう',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(773, 580, 17),
          pupil(840, 580, 17),
          'M 767 632 Q 807 662 847 632',
        ],
        say: {
          en: 'Two dot eyes and a happy smile!',
          de: 'Zwei Punktaugen und ein fröhliches Lächeln!',
          ja: 'てんの めと にっこり くち！',
        },
      },
      {
        hint: 'loop',
        strokes: [
          'M 283 520 Q 215 560 178 546 A 55 55 0 1 0 170 592 Q 210 628 245 650',
          'M 305 657 L 305 765 Q 330 785 355 765 L 355 720 Q 368 690 380 720 L 380 765 Q 405 785 430 765 L 430 664',
          'M 545 663 L 545 765 Q 570 785 595 765 L 595 720 Q 608 690 620 720 L 620 765 Q 645 785 670 765 L 670 654',
        ],
        say: {
          en: 'A tail with a round club, and four legs!',
          de: 'Ein Schwanz mit Keule und vier kurze Beine!',
          ja: 'まるい こぶの しっぽと あし！',
        },
      },
    ],
    anchors: {
      eyes: [[773, 580], [840, 580]],
      feet: [[330, 765], [405, 765], [570, 765], [645, 765]],
      tail: [130, 560],
    },
  },
  {
    slug: 't-rex',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Smiley T-Rex', de: 'Lächelnder T-Rex', ja: 'にこにこ ティラノ' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          oval(695, 285, 190, 125),
        ],
        say: {
          en: 'Draw a big long head, like a bean!',
          de: 'Mal einen großen, langen Kopf wie eine Bohne!',
          ja: 'おまめみたいな ながい あたまを かこう',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(665, 240, 30),
          'M 655 340 Q 775 410 873 315',
          circle(845, 230, 9),
        ],
        say: {
          en: 'One big eye and a wide happy grin!',
          de: 'Ein großes Auge und ein breites, fröhliches Grinsen!',
          ja: 'おおきな めと ひろい にっこり くち',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 530 348 C 385 395 345 605 465 690 C 575 760 695 595 662 408',
        ],
        say: {
          en: 'Add a chunky body, leaning forward!',
          de: 'Dazu ein dicker Körper, nach vorne gebeugt!',
          ja: 'まえに かたむいた ふとい からだ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 398 505 Q 255 515 120 610 Q 285 655 424 648',
        ],
        say: {
          en: 'A thick tail that gets pointy!',
          de: 'Ein dicker Schwanz, der spitz wird!',
          ja: 'ふとくて さきが とがった しっぽ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 423 646 L 423 795 Q 423 825 453 825 L 532 825 Q 558 825 550 803 Q 542 789 510 789 L 510 706',
          'M 545 702 L 545 795 Q 545 825 575 825 L 647 825 Q 673 825 665 803 Q 657 789 625 789 L 625 633',
        ],
        say: {
          en: 'Two strong legs with big feet!',
          de: 'Zwei starke Beine mit großen Füßen!',
          ja: 'つよい あしを ふたつ かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 665 516 Q 715 508 727 538 Q 735 566 715 568 Q 697 499 667 485',
          'M 649 583 Q 699 575 711 605 Q 719 633 699 635 Q 687 569 657 555',
          'M 594 391 Q 525 575 524 706',
        ],
        say: {
          en: 'Two teeny tiny arms and a tummy line!',
          de: 'Zwei winzige Ärmchen und eine Bauchlinie!',
          ja: 'ちいさな てと おなかの せんを かこう',
        },
      },
    ],
    anchors: {
      eyes: [[665, 240]],
      feet: [[475, 815], [595, 815]],
      arms: [[725, 515], [720, 595]],
      tail: [135, 610],
    },
  },
  {
    slug: 'triceratops',
    level: 'medium',
    rig: 'quadruped',
    title: { en: 'Happy Triceratops', de: 'Fröhlicher Triceratops', ja: 'にこにこ トリケラ' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          oval(500, 450, 170, 150),
        ],
        say: {
          en: 'Draw a big round head, like a ball!',
          de: 'Mal einen großen runden Kopf, wie einen Ball!',
          ja: 'まるくて おおきな あたまを かこう！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 336 411 Q 275 455 216 459 A 285 335 0 1 1 784 459 Q 725 455 664 411',
        ],
        say: {
          en: 'Add a big round frill behind, like a fan!',
          de: 'Dahinter ein großer runder Kragen, wie ein Fächer!',
          ja: 'うしろに おおきな おうぎの えりまき！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(435, 425, 22),
          pupil(565, 425, 22),
        ],
        say: {
          en: 'Two round dot eyes!',
          de: 'Zwei runde Punktaugen!',
          ja: 'まんまるの めを ふたつ かこう',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 410 323 Q 400 250 368 180 Q 436 235 447 307',
          'M 553 307 Q 564 235 632 180 Q 600 250 590 323',
          'M 480 525 Q 496 480 500 428 Q 506 480 520 525 Q 500 532 480 525 Z',
        ],
        say: {
          en: 'Three horns: two on top, one on the nose!',
          de: 'Drei Hörner: zwei oben, eins auf der Nase!',
          ja: 'つのを みっつ！ うえに ふたつ、はなに ひとつ',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 435 548 Q 500 590 565 548',
          'M 410 577 C 330 680 360 820 500 820 C 640 820 670 680 590 577',
        ],
        say: {
          en: 'A smile and a round body below!',
          de: 'Ein Lächeln und unten ein runder Bauch!',
          ja: 'にっこり くちと まるい からだ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 385 764 L 385 860 Q 423 890 460 860 L 460 816',
          'M 540 816 L 540 860 Q 578 890 615 860 L 615 764',
          'M 634 701 Q 700 680 765 660 Q 720 740 618 759',
        ],
        say: {
          en: 'Two stubby legs and a little tail!',
          de: 'Zwei kurze Beine und ein kleiner Schwanz!',
          ja: 'みじかい あしと ちいさな しっぽ！',
        },
      },
    ],
    anchors: {
      eyes: [[435, 425], [565, 425]],
      feet: [[422, 860], [578, 860]],
      tail: [755, 665],
    },
  },
  {
    slug: 'pterodactyl',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Flappy Ptero', de: 'Flatter-Ptero', ja: 'パタパタ プテラ' },
    steps: [
      {
        hint: 'circle',
        strokes: [
          circle(498, 364, 119),
        ],
        say: {
          en: 'Draw a round head, like a ball!',
          de: 'Mal einen runden Kopf, wie einen Ball!',
          ja: 'まるい あたまを かこう！',
        },
      },
      {
        hint: 'triangle',
        strokes: [
          'M 612 334 Q 724 345 819 399 Q 724 431 606 414',
          'M 453 254 Q 390 202 305 191 Q 338 256 395 305',
        ],
        say: {
          en: 'Add a long pointy beak and a crest!',
          de: 'Dazu ein langer Schnabel und ein spitzer Kamm!',
          ja: 'ながい くちばしと とがった トサカ！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(457, 355, 23),
          pupil(543, 355, 23),
        ],
        say: {
          en: 'Two happy dot eyes!',
          de: 'Zwei fröhliche Punktaugen!',
          ja: 'てんの めを ふたつ かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 448 472 C 400 580 422 710 498 710 C 573 710 595 580 547 472',
        ],
        say: {
          en: 'A small round body under the head!',
          de: 'Unter den Kopf ein kleiner runder Bauch!',
          ja: 'あたまの したに ちいさな からだ',
        },
      },
      {
        hint: 'wave',
        strokes: [
          'M 426 544 Q 314 456 125 456 Q 156 531 233 558 Q 279 608 346 607 Q 380 662 443 675',
          'M 569 544 Q 681 456 870 456 Q 839 531 762 558 Q 716 608 649 607 Q 615 662 553 675',
        ],
        say: {
          en: 'Two big wings, wide like a kite!',
          de: 'Zwei große Flügel, weit wie ein Drachen!',
          ja: 'おおきな つばさを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 615 380 Q 714 388 798 399',
          'M 449 685 L 449 780 Q 466 794 484 780 L 484 709',
          'M 512 709 L 512 780 Q 529 794 546 780 L 546 685',
        ],
        say: {
          en: 'A smile on the beak and tiny feet!',
          de: 'Ein Lächeln am Schnabel und kleine Füße!',
          ja: 'くちばしに にっこり、ちいさな あし',
        },
      },
    ],
    anchors: {
      eyes: [[457, 355], [543, 355]],
      feet: [[466, 780], [529, 780]],
      arms: [[152, 467], [843, 467]],
    },
  },
  {
    slug: 'spinosaurus',
    level: 'medium',
    rig: 'biped',
    title: { en: 'Sail-Back Spino', de: 'Segel-Spino', ja: 'せびれの スピノ' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          oval(488, 525, 230, 135),
        ],
        say: {
          en: 'Draw a big oval for the body!',
          de: 'Mal ein großes Oval für den Körper!',
          ja: 'おおきな たまごがたの からだ！',
        },
      },
      {
        hint: 'oval',
        strokes: [
          'M 635 421 A 125 85 0 1 1 706 482',
        ],
        say: {
          en: 'Add a long round head in front!',
          de: 'Vorne kommt ein langer, runder Kopf!',
          ja: 'まえに ながくて まるい あたま！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(786, 375, 20),
          'M 758 445 Q 818 465 870 427',
        ],
        say: {
          en: 'A dot eye and a long smile!',
          de: 'Ein Punktauge und ein langes Lächeln!',
          ja: 'てんの めと ながい にっこり くち',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 266 490 C 248 165 618 145 610 411',
        ],
        say: {
          en: 'A big rainbow sail on the back!',
          de: 'Ein großes Regenbogen-Segel auf den Rücken!',
          ja: 'せなかに にじの かたちの せびれ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 388 647 L 388 775 Q 423 803 458 775 L 458 659',
          'M 518 659 L 518 775 Q 553 803 588 775 L 588 647',
          'M 259 513 Q 178 530 118 610 Q 198 610 272 571',
        ],
        say: {
          en: 'Two strong legs and a long tail!',
          de: 'Zwei starke Beine und ein langer Schwanz!',
          ja: 'つよい あしと ながい しっぽ！',
        },
      },
      {
        hint: 'zigzag',
        strokes: [
          'M 717 534 Q 755 530 767 569 Q 735 575 707 567',
          'M 695 584 Q 733 580 734 616 Q 692 620 664 612',
          'M 289 458 L 296 331 L 331 426 L 362 257 L 391 403 L 445 228 L 460 391 L 527 244 L 528 392 L 588 305 L 582 402',
        ],
        say: {
          en: 'Tiny arms and a zig-zag in the sail!',
          de: 'Winzige Ärmchen und ein Zickzack ins Segel!',
          ja: 'ちいさな てと せびれに ギザギザ！',
        },
      },
    ],
    anchors: {
      eyes: [[786, 375]],
      feet: [[423, 775], [553, 775]],
      arms: [[763, 550], [723, 620]],
      tail: [133, 605],
    },
  },
  {
    slug: 'parasaurolophus',
    level: 'tricky',
    rig: 'biped',
    title: { en: 'Trumpet Parasaur', de: 'Trompeten-Dino', ja: 'ラッパの パラサウルス' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          oval(500, 575, 190, 150),
        ],
        say: {
          en: 'Draw a big round body, like an egg!',
          de: 'Mal einen großen runden Bauch, wie ein Ei!',
          ja: 'たまごみたいな おおきな からだ！',
        },
      },
      {
        hint: 'oval',
        strokes: [
          oval(760, 305, 105, 80),
          'M 669 345 Q 610 375 589 443',
          'M 742 384 Q 725 455 676 519',
        ],
        say: {
          en: 'Add a neck and a round head!',
          de: 'Dazu ein Hals und ein runder Kopf!',
          ja: 'くびと まるい あたまを かこう',
        },
      },
      {
        hint: 'loop',
        strokes: [
          'M 674 259 Q 620 225 538 197 Q 498 175 522 143 Q 635 160 742 226',
        ],
        say: {
          en: 'A long crest, like a trumpet!',
          de: 'Ein langer Kamm, wie eine Trompete!',
          ja: 'ラッパみたいな ながい トサカ！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(775, 287, 19),
          circle(845, 293, 7),
          'M 760 343 Q 808 363 855 333',
        ],
        say: {
          en: 'A dot eye, a nose dot and a smile!',
          de: 'Ein Punktauge, ein Nasenloch und ein Lächeln!',
          ja: 'め、はな、にっこり くちを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 390 697 L 390 845 Q 430 877 470 845 L 470 723',
          'M 530 723 L 530 845 Q 570 877 610 845 L 610 697',
        ],
        say: {
          en: 'Two big strong legs!',
          de: 'Zwei große, starke Beine!',
          ja: 'おおきな つよい あしを ふたつ！',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 690 570 Q 730 566 748 604 Q 716 614 686 606',
          'M 676 631 Q 716 627 725 663 Q 684 671 654 663',
        ],
        say: {
          en: 'Two little arms in front!',
          de: 'Vorne zwei kleine Ärmchen!',
          ja: 'まえに ちいさな てを ふたつ',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 317 534 Q 210 595 130 715 Q 245 680 321 626',
        ],
        say: {
          en: 'A long tail, thick and pointy!',
          de: 'Ein langer, dicker Schwanz mit Spitze!',
          ja: 'ながくて ふとい しっぽ！',
        },
      },
      {
        hint: 'oval',
        strokes: [
          oval(455, 510, 34, 22),
          oval(550, 565, 28, 19),
          oval(440, 615, 24, 16),
        ],
        say: {
          en: 'Add round spots on the back!',
          de: 'Noch runde Flecken auf den Rücken!',
          ja: 'せなかに まるい もようを かこう',
        },
      },
    ],
    anchors: {
      eyes: [[775, 287]],
      feet: [[430, 845], [570, 845]],
      arms: [[750, 585], [725, 645]],
      tail: [150, 703],
    },
  },
  {
    slug: 'mama-and-baby',
    level: 'tricky',
    rig: 'quadruped',
    title: { en: 'Mama and Baby', de: 'Mama und Baby', ja: 'ママと あかちゃん' },
    steps: [
      {
        hint: 'oval',
        strokes: [
          oval(394, 603, 185, 114),
        ],
        say: {
          en: 'Draw a big oval for Mama\'s body!',
          de: 'Mal ein großes Oval für Mamas Bauch!',
          ja: 'ママの おおきな からだを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          oval(562, 278, 84, 63),
          'M 518 331 Q 489 427 482 502',
          'M 587 337 Q 590 462 563 557',
        ],
        say: {
          en: 'Add Mama\'s long neck and little head!',
          de: 'Dazu Mamas langer Hals und kleiner Kopf!',
          ja: 'ママの ながい くびと あたま！',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(584, 262, 14),
          'M 579 304 Q 610 317 638 295',
        ],
        say: {
          en: 'Mama gets a dot eye and a smile!',
          de: 'Mama bekommt ein Punktauge und ein Lächeln!',
          ja: 'ママに てんの めと にっこり くち',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 249 674 L 249 806 Q 270 822 291 806 L 291 757 Q 303 731 315 757 L 315 806 Q 336 822 357 806 L 357 715',
          'M 434 715 L 434 806 Q 455 822 475 806 L 475 757 Q 488 731 500 757 L 500 806 Q 521 822 541 806 L 541 673',
          'M 216 573 Q 148 586 108 656 Q 157 647 221 642',
        ],
        say: {
          en: 'Four legs and a tail for Mama!',
          de: 'Vier Beine und ein Schwanz für Mama!',
          ja: 'ママの あしと しっぽ！',
        },
      },
      {
        hint: 'oval',
        strokes: [
          oval(764, 744, 88, 55),
        ],
        say: {
          en: 'Now a small oval for Baby\'s body!',
          de: 'Jetzt ein kleines Oval für Babys Bauch!',
          ja: 'あかちゃんの ちいさな からだ！',
        },
      },
      {
        hint: 'circle',
        strokes: [
          circle(676, 603, 46),
          'M 668 648 Q 680 682 687 717',
          'M 714 630 Q 724 656 731 694',
        ],
        say: {
          en: 'Baby\'s short neck and round head!',
          de: 'Babys kurzer Hals und runder Kopf!',
          ja: 'みじかい くびと まるい あたま',
        },
      },
      {
        hint: 'dot',
        strokes: [
          pupil(661, 593, 11),
          'M 641 623 Q 658 634 678 624',
          'M 707 785 L 707 832 Q 720 843 733 832 L 733 810 Q 764 784 795 810 L 795 832 Q 808 843 821 832 L 821 785',
        ],
        say: {
          en: 'Baby\'s eye, smile and little legs!',
          de: 'Babys Auge, Lächeln und kleine Beine!',
          ja: 'め、くち、ちいさな あしを かこう',
        },
      },
      {
        hint: 'curve',
        strokes: [
          'M 847 726 Q 892 735 909 704 Q 900 766 846 764',
          'M 711 471 C 650 432 654 374 711 399 C 768 374 773 432 711 471 Z',
        ],
        say: {
          en: 'A tiny tail and a big heart!',
          de: 'Ein kleiner Schwanz und ein großes Herz!',
          ja: 'しっぽと おおきな ハートで できあがり',
        },
      },
    ],
    anchors: {
      eyes: [[584, 262], [661, 593]],
      feet: [[269, 806], [520, 806], [720, 832], [808, 832]],
      tail: [122, 647],
    },
  },
]);
