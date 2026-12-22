/*!
 * NSL · New Year 2027 hero
 * Puts the 2027 render into the existing .home-hero_picture-so-v2 block and animates it.
 * Usage: <script src="/local/templates/nsl/images/ny2027/ny2027.js" defer></script>
 * The images are loaded from the folder the script lives in.
 */
(function () {
  'use strict';

  var CFG = {
    selector: '.home-hero_picture-so-v2',
    // Where the picture sits inside that block, as in the Figma layout (image 554, 1152x648 at -64,-62 in a 1329x571 block)
    box: { left: -4.82, top: -10.86, width: 86.68 },
    // Ambient speed (cursor far away) and speed at full energy (cursor on 2027)
    rateIdle: 0.3,
    rateActive: 1.5,
    // How far from 2027 the cursor starts waking things up, as a share of the picture width
    reach: 0.45,
    // The part that must stay on screen (server fronts, 2027, trees), in render pixels of the 2400x1350 picture.
    // Everything to the right of it (side of the stack, shadow) may go past the screen edge.
    focus: { x: 270, y: 255, w: 1390, h: 785 },
    margin: 12,      // gap to the screen edge, px
    minScale: 0.6,   // on mid-size screens the picture may shrink to 60% of the Figma size to fit
    textSelector: '.home-hero_text, .home-hero_features'
  };

  var DATA = {"w":2400,"h":1350,"leds":[{"x":446,"y":741,"s":9.1,"k":"w","g":"digits"},{"x":498,"y":800,"s":9.2,"k":"w","g":"digits"},{"x":508,"y":787,"s":6.4,"k":"w","g":"digits"},{"x":456,"y":872,"s":9.1,"k":"w","g":"digits"},{"x":504,"y":949,"s":9.1,"k":"t","g":"digits"},{"x":445,"y":963,"s":7.7,"k":"w","g":"digits"},{"x":845,"y":748,"s":9.5,"k":"w","g":"digits"},{"x":901,"y":810,"s":9.6,"k":"w","g":"digits"},{"x":912,"y":796,"s":6.6,"k":"w","g":"digits"},{"x":856,"y":884,"s":9.4,"k":"w","g":"digits"},{"x":908,"y":965,"s":9.5,"k":"t","g":"digits"},{"x":844,"y":979,"s":8.0,"k":"w","g":"digits"},{"x":647,"y":745,"s":9.3,"k":"w","g":"digits"},{"x":646,"y":957,"s":9.3,"k":"w","g":"digits"},{"x":584,"y":806,"s":9.3,"k":"t","g":"digits"},{"x":705,"y":854,"s":9.3,"k":"t","g":"digits"},{"x":726,"y":854,"s":9.3,"k":"w","g":"digits"},{"x":568,"y":850,"s":9.2,"k":"w","g":"digits"},{"x":710,"y":901,"s":9.3,"k":"w","g":"digits"},{"x":985,"y":800,"s":9.6,"k":"w","g":"digits"},{"x":1070,"y":894,"s":9.7,"k":"w","g":"digits"},{"x":1083,"y":901,"s":9.6,"k":"w","g":"digits"},{"x":1052,"y":942,"s":9.7,"k":"t","g":"digits"},{"x":1039,"y":976,"s":9.7,"k":"w","g":"digits"},{"x":378,"y":807,"s":12.9,"k":"w","g":"GlassTree_L"},{"x":490,"y":797,"s":12.8,"k":"t","g":"GlassTree_L"},{"x":394,"y":692,"s":12.8,"k":"w","g":"GlassTree_L"},{"x":472,"y":682,"s":12.8,"k":"w","g":"GlassTree_L"},{"x":409,"y":595,"s":12.9,"k":"t","g":"GlassTree_L"},{"x":457,"y":586,"s":12.8,"k":"w","g":"GlassTree_L"},{"x":416,"y":532,"s":12.8,"k":"w","g":"GlassTree_L"},{"x":450,"y":523,"s":12.9,"k":"t","g":"GlassTree_L"},{"x":435,"y":517,"s":12.8,"k":"w","g":"GlassTree_L"},{"x":1339,"y":894,"s":13.8,"k":"w","g":"GlassTree_R"},{"x":1447,"y":886,"s":13.9,"k":"t","g":"GlassTree_R"},{"x":1355,"y":781,"s":13.9,"k":"w","g":"GlassTree_R"},{"x":1430,"y":773,"s":13.9,"k":"w","g":"GlassTree_R"},{"x":1370,"y":687,"s":13.8,"k":"t","g":"GlassTree_R"},{"x":1417,"y":678,"s":13.9,"k":"w","g":"GlassTree_R"},{"x":1377,"y":625,"s":13.8,"k":"w","g":"GlassTree_R"},{"x":1410,"y":616,"s":13.9,"k":"t","g":"GlassTree_R"},{"x":1396,"y":610,"s":13.9,"k":"w","g":"GlassTree_R"},{"x":1545,"y":903,"s":8.9,"k":"w","g":"GlassTree_FrontR"},{"x":1603,"y":900,"s":8.9,"k":"t","g":"GlassTree_FrontR"},{"x":1555,"y":839,"s":8.9,"k":"w","g":"GlassTree_FrontR"},{"x":1594,"y":836,"s":8.9,"k":"w","g":"GlassTree_FrontR"},{"x":1562,"y":792,"s":8.9,"k":"t","g":"GlassTree_FrontR"},{"x":1588,"y":788,"s":8.9,"k":"w","g":"GlassTree_FrontR"},{"x":1576,"y":770,"s":8.8,"k":"w","g":"GlassTree_FrontR"},{"x":306,"y":916,"s":8.1,"k":"w","g":"GlassTree_FrontL"},{"x":356,"y":911,"s":8.1,"k":"t","g":"GlassTree_FrontL"},{"x":314,"y":861,"s":8.1,"k":"w","g":"GlassTree_FrontL"},{"x":348,"y":857,"s":8.2,"k":"w","g":"GlassTree_FrontL"},{"x":320,"y":821,"s":8.1,"k":"t","g":"GlassTree_FrontL"},{"x":342,"y":817,"s":8.1,"k":"w","g":"GlassTree_FrontL"},{"x":332,"y":801,"s":8.1,"k":"w","g":"GlassTree_FrontL"},{"x":811,"y":342,"s":10.4,"k":"w","g":"Bauble_glass"}],"traces":[{"g":"d","L":57,"d":"M441 731L419 731L394 754"},{"g":"d","L":45,"d":"M438 741L423 741L401 761"},{"g":"d","L":39,"d":"M442 751L425 751L409 767"},{"g":"d","L":30,"d":"M461 853L478 828"},{"g":"d","L":66,"d":"M466 858L489 834L489 800"},{"g":"d","L":64,"d":"M471 863L498 832L497 808"},{"g":"d","L":87,"d":"M476 868L508 832L507 793"},{"g":"d","L":57,"d":"M436 874L406 907L406 920"},{"g":"d","L":50,"d":"M440 878L413 909L413 918"},{"g":"d","L":49,"d":"M444 883L419 911L419 922"},{"g":"d","L":121,"d":"M448 888L425 913L425 942L433 951L467 953L471 957L471 962"},{"g":"d","L":127,"d":"M452 891L430 917L430 940L435 946L497 949"},{"g":"d","L":105,"d":"M456 896L434 921L434 935L439 940L457 940L463 933L487 934"},{"g":"d","L":43,"d":"M422 956L459 957L463 962"},{"g":"d","L":78,"d":"M453 741L467 742L473 744L478 747L485 753L493 768L495 775L498 793"},{"g":"d","L":61,"d":"M840 738L817 737L789 762"},{"g":"d","L":48,"d":"M837 748L820 748L797 768"},{"g":"d","L":42,"d":"M840 759L823 758L805 775"},{"g":"d","L":32,"d":"M862 864L880 838"},{"g":"d","L":70,"d":"M867 870L892 845L891 810"},{"g":"d","L":67,"d":"M872 875L901 843L901 818"},{"g":"d","L":91,"d":"M878 880L912 843L912 803"},{"g":"d","L":61,"d":"M834 887L802 920L802 934"},{"g":"d","L":53,"d":"M838 891L809 923L809 932"},{"g":"d","L":51,"d":"M843 896L816 925L816 936"},{"g":"d","L":128,"d":"M847 900L822 927L822 957L831 967L867 968L872 973L872 978"},{"g":"d","L":136,"d":"M852 904L827 931L827 955L833 962L900 964"},{"g":"d","L":112,"d":"M856 909L832 935L832 950L837 955L856 956L864 948L889 949"},{"g":"d","L":47,"d":"M819 971L859 973L863 978"},{"g":"d","L":82,"d":"M853 748L868 750L874 751L883 756L888 761L896 776L898 783L901 802"},{"g":"d","L":196,"d":"M652 735L685 735L708 762L708 791L730 817L730 881"},{"g":"d","L":153,"d":"M652 740L683 740L704 764L704 793L725 819L725 847"},{"g":"d","L":146,"d":"M655 745L681 745L699 766L699 795L719 819L719 852"},{"g":"d","L":125,"d":"M652 750L679 751L695 769L695 798L712 819L712 836"},{"g":"d","L":125,"d":"M652 756L677 756L690 771L690 800L705 818L705 846"},{"g":"d","L":25,"d":"M726 863L726 871L720 877L712 877"},{"g":"d","L":25,"d":"M583 827L574 829L568 835L568 843"},{"g":"d","L":25,"d":"M583 827L592 830L598 836L598 844"},{"g":"d","L":156,"d":"M568 858L568 880L578 891L578 930L608 966L642 967"},{"g":"d","L":125,"d":"M578 880L582 885L582 928L610 961L642 962"},{"g":"d","L":131,"d":"M578 865L586 875L587 926L612 956L640 957"},{"g":"d","L":114,"d":"M586 875L591 880L591 924L614 951L642 952"},{"g":"d","L":119,"d":"M598 858L598 922L619 946L642 947"},{"g":"d","L":82,"d":"M639 744L620 748L614 751L606 758L599 766L593 776L584 798"},{"g":"d","L":82,"d":"M710 908L705 930L698 939L693 944L688 949L677 954L671 955L655 957"},{"g":"d","L":193,"d":"M1120 736L1059 735L1041 754L984 753L976 761L976 799"},{"g":"d","L":168,"d":"M1115 744L1062 743L1045 760L990 759L985 765L985 792"},{"g":"d","L":126,"d":"M1088 749L1065 749L1049 766L996 765L991 770L991 789"},{"g":"d","L":117,"d":"M1081 755L1069 755L1053 772L1001 771L996 776L996 799"},{"g":"d","L":28,"d":"M1009 747L1026 747L1034 739"},{"g":"d","L":49,"d":"M1081 831L1095 824L1107 792"},{"g":"d","L":41,"d":"M1086 850L1077 874L1070 882L1070 886"},{"g":"d","L":90,"d":"M1114 810L1092 872L1083 883L1083 893"},{"g":"d","L":43,"d":"M1075 848L1069 867L1057 880L1057 885"},{"g":"d","L":29,"d":"M1052 891L1052 907L1060 917"},{"g":"d","L":25,"d":"M1083 909L1081 913L1076 917L1062 917"},{"g":"t","L":384,"d":"M431 924L429 540"},{"g":"t","L":384,"d":"M444 924L442 540"},{"g":"t","L":400,"d":"M437 926L435 526"},{"g":"t","L":40,"d":"M389 933L389 927L423 922"},{"g":"t","L":29,"d":"M405 933L405 927L428 922"},{"g":"t","L":29,"d":"M469 932L469 926L446 922"},{"g":"t","L":40,"d":"M485 932L485 926L451 922"},{"g":"t","L":67,"d":"M430 843L416 843L378 807"},{"g":"t","L":56,"d":"M430 820L418 820L379 800"},{"g":"t","L":51,"d":"M430 807L413 807L393 780"},{"g":"t","L":63,"d":"M443 834L457 834L490 797"},{"g":"t","L":53,"d":"M443 816L455 816L490 795"},{"g":"t","L":49,"d":"M443 802L460 802L477 775"},{"g":"t","L":56,"d":"M430 728L416 728L394 692"},{"g":"t","L":41,"d":"M430 705L418 705L397 685"},{"g":"t","L":53,"d":"M442 718L456 718L472 682"},{"g":"t","L":39,"d":"M442 700L454 700L472 680"},{"g":"t","L":51,"d":"M429 632L415 632L409 595"},{"g":"t","L":50,"d":"M442 622L456 622L457 586"},{"g":"t","L":37,"d":"M429 554L415 554L416 532"},{"g":"t","L":37,"d":"M442 545L455 545L450 523"},{"g":"t","L":377,"d":"M1389 1010L1389 633"},{"g":"t","L":377,"d":"M1401 1010L1402 633"},{"g":"t","L":393,"d":"M1395 1012L1396 619"},{"g":"t","L":39,"d":"M1348 1017L1348 1012L1382 1008"},{"g":"t","L":28,"d":"M1364 1017L1364 1012L1386 1008"},{"g":"t","L":28,"d":"M1426 1018L1426 1013L1404 1008"},{"g":"t","L":39,"d":"M1442 1018L1442 1013L1408 1008"},{"g":"t","L":65,"d":"M1389 930L1376 930L1339 894"},{"g":"t","L":54,"d":"M1389 908L1378 908L1340 888"},{"g":"t","L":49,"d":"M1389 895L1372 894L1353 868"},{"g":"t","L":61,"d":"M1401 921L1415 921L1447 886"},{"g":"t","L":51,"d":"M1401 904L1413 904L1447 884"},{"g":"t","L":48,"d":"M1402 890L1418 890L1434 864"},{"g":"t","L":54,"d":"M1389 817L1376 817L1355 781"},{"g":"t","L":40,"d":"M1389 795L1378 795L1358 775"},{"g":"t","L":52,"d":"M1402 808L1415 808L1430 773"},{"g":"t","L":38,"d":"M1402 790L1413 791L1430 771"},{"g":"t","L":49,"d":"M1389 723L1376 723L1370 687"},{"g":"t","L":49,"d":"M1402 714L1415 714L1417 678"},{"g":"t","L":36,"d":"M1389 647L1376 647L1377 625"},{"g":"t","L":36,"d":"M1402 638L1415 638L1410 616"},{"g":"t","L":178,"d":"M1572 958L1573 780"},{"g":"t","L":178,"d":"M1578 958L1579 780"},{"g":"t","L":186,"d":"M1575 959L1576 774"},{"g":"t","L":33,"d":"M1572 920L1566 920L1545 903"},{"g":"t","L":29,"d":"M1572 910L1567 910L1546 900"},{"g":"t","L":27,"d":"M1572 904L1564 904L1551 891"},{"g":"t","L":31,"d":"M1578 916L1584 916L1603 900"},{"g":"t","L":28,"d":"M1578 908L1584 908L1604 899"},{"g":"t","L":26,"d":"M1578 902L1586 902L1599 889"},{"g":"t","L":26,"d":"M1572 856L1566 856L1555 839"},{"g":"t","L":25,"d":"M1578 852L1585 852L1594 836"},{"g":"t","L":152,"d":"M330 962L329 810"},{"g":"t","L":152,"d":"M335 962L334 810"},{"g":"t","L":158,"d":"M333 963L332 805"},{"g":"t","L":28,"d":"M330 930L324 930L306 916"},{"g":"t","L":25,"d":"M330 921L325 921L306 913"},{"g":"t","L":23,"d":"M330 916L323 916L311 905"},{"g":"t","L":27,"d":"M335 926L340 926L356 911"},{"g":"t","L":24,"d":"M335 919L340 919L357 910"},{"g":"t","L":22,"d":"M335 914L342 914L353 903"},{"g":"t","L":23,"d":"M330 875L324 875L314 861"},{"g":"b","L":45,"d":"M803 344L795 347L780 340L771 323"},{"g":"b","L":42,"d":"M820 339L828 336L833 323L824 306"}],"glints":[{"x":471,"y":678},{"x":942,"y":310},{"x":982,"y":800},{"x":1001,"y":966},{"x":430,"y":780},{"x":1409,"y":614},{"x":647,"y":827},{"x":580,"y":806},{"x":706,"y":900},{"x":408,"y":591},{"x":840,"y":979},{"x":701,"y":853},{"x":325,"y":752},{"x":298,"y":865},{"x":415,"y":530},{"x":1338,"y":890},{"x":1354,"y":777},{"x":1554,"y":837},{"x":493,"y":800},{"x":780,"y":333},{"x":1502,"y":814},{"x":305,"y":913},{"x":1602,"y":897},{"x":890,"y":350}],"digits":{"path":"M367 764L409 786L439 783L448 773L452 771L453 771L460 775L468 783L471 791L472 798L469 806L465 812L373 901L369 908L365 910L359 916L358 920L358 971L360 977L365 978L531 985L558 980L562 978L564 973L563 937L565 939L577 957L591 971L603 981L620 989L637 992L652 992L686 985L699 980L716 970L730 957L740 944L746 932L752 920L758 903L762 889L764 870L765 855L765 835L760 806L756 793L750 775L742 759L734 748L727 738L715 727L702 718L692 713L682 710L671 708L661 707L630 710L620 712L609 716L596 723L587 730L571 748L558 770L553 781L553 777L550 765L545 754L539 743L533 734L524 726L513 717L501 711L489 707L480 705L466 704L431 706L410 711L402 715L391 722L380 731L374 738L368 748L364 758L365 762ZM483 911L482 907L483 901L536 849L542 841L541 848L543 873L547 896L554 915L486 913ZM642 902L635 886L631 867L629 846L630 826L635 807L641 791L651 779L657 785L662 790L670 807L675 829L677 852L675 878L669 899L664 910L658 918L657 919L652 916L646 909ZM751 934L751 989L753 992L756 994L939 1002L962 997L966 994L967 989L967 937L966 933L964 931L960 930L884 927L880 925L878 920L879 917L880 915L930 869L937 861L948 845L955 828L955 827L956 827L1006 829L1028 825L1032 822L1034 819L1034 788L1035 785L1067 786L1070 788L1072 791L1072 796L999 995L999 1001L1002 1004L1005 1005L1063 1008L1087 1001L1091 997L1171 780L1171 726L1170 723L1167 719L1163 718L978 716L955 718L951 720L949 725L949 764L948 762L941 750L934 741L925 732L909 721L891 714L873 710L858 710L826 712L808 717L799 721L787 728L773 741L767 749L759 762L758 768L761 771L804 794L808 795L833 792L836 790L841 783L847 779L849 778L852 779L862 784L869 790L874 799L875 807L872 816L867 822L768 915L764 921L758 924L752 930Z","boxes":[[358,704,206,282],[541,707,224,285],[751,710,216,293],[949,716,222,292]],"bbox":[358,704,813,304]}};

  var NS = 'http://www.w3.org/2000/svg';
  var W = DATA.w, H = DATA.h;
  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canAnimate = !!Element.prototype.animate && !reduce;

  function el(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  var CSS =
    // isolation + own layer: the screen blending stays inside this block and does not make the whole page
    // a blend group (that made fixed widgets such as the HubSpot chat flicker in time with the pulses)
    '.ny27{position:absolute;pointer-events:none;aspect-ratio:' + W + '/' + H + ';z-index:0;isolation:isolate;contain:layout paint style;transform:translateZ(0)}' +
    '.ny27 img{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none}' +
    '.ny27 svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}' +
    '.ny27 .ny27-fx{mix-blend-mode:screen}' +
    '.home-hero_picture-so-v2.ny27-host{background:none!important}';

  function init() {
    var host = document.querySelector(CFG.selector);
    if (!host || host.querySelector('.ny27')) return;

    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    host.classList.add('ny27-host');

    var wrap = document.createElement('div');
    wrap.className = 'ny27';
    wrap.style.left = CFG.box.left + '%';
    wrap.style.top = CFG.box.top + '%';
    wrap.style.width = CFG.box.width + '%';

    var img = new Image();
    img.src = base + 'hero-2400.webp';
    img.srcset = base + 'hero-1400.webp 1400w, ' + base + 'hero-2400.webp 2400w';
    img.sizes = '(max-width: 767px) 760px, 1152px';
    img.alt = 'Стопка серверов Dell и стеклянные цифры 2027 с ёлочками';
    img.decoding = 'async';
    img.width = W; img.height = H;
    wrap.appendChild(img);

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' });
    svg.innerHTML =
      '<defs>' +
      '<radialGradient id="ny27-gw"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".25" stop-color="#ff9a3c" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ny27-gt"><stop offset="0" stop-color="#c8fff0"/><stop offset=".25" stop-color="#3fe8c4" stop-opacity=".75"/><stop offset="1" stop-color="#14c9a4" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ny27-gs"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="ny27-gg"><stop offset="0" stop-color="#ffc277" stop-opacity=".4"/><stop offset=".55" stop-color="#ff8a2a" stop-opacity=".15"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="ny27-clip"><path d="' + DATA.digits.path + '" clip-rule="evenodd"/></clipPath>' +
      '</defs>';
    var hit = el('path', { d: DATA.digits.path, 'fill-rule': 'evenodd', fill: 'none', stroke: 'none' });
    svg.appendChild(hit);

    var gPulse = el('g', { 'class': 'ny27-fx' });
    var gGlow = el('g', { 'class': 'ny27-fx', 'clip-path': 'url(#ny27-clip)', opacity: 0 });
    var gLed = el('g', { 'class': 'ny27-fx' });
    var gGlint = el('g', { 'class': 'ny27-fx' });
    svg.appendChild(gPulse); svg.appendChild(gGlow); svg.appendChild(gLed); svg.appendChild(gGlint);
    wrap.appendChild(svg);
    host.appendChild(wrap);

    // Keep the main part (server fronts, 2027, trees) on screen; the right side of the stack and its shadow may leave the screen
    var mq = window.matchMedia('(max-width: 767px)');
    var F = CFG.focus;
    function place() {
      wrap.style.left = CFG.box.left + '%'; wrap.style.top = CFG.box.top + '%'; wrap.style.width = CFG.box.width + '%';
      var vw = document.documentElement.clientWidth, M = CFG.margin;
      var hr = host.getBoundingClientRect();
      if (!hr.width) return;
      var ds = hr.width * CFG.box.width / 100 / W;                 // scale of the Figma placement
      var dL = hr.left + hr.width * CFG.box.left / 100;
      var dT = hr.top + hr.height * CFG.box.top / 100;
      var mobile = mq.matches, s = ds, L = dL, T, safeL = M, safeR = vw - M;
      if (!mobile) {
        // do not slide under the text column on the left
        var sec = host.parentElement, wr = { top: dT, bottom: dT + H * ds };
        [].forEach.call(sec.querySelectorAll(CFG.textSelector), function (t) {
          var r = t.getBoundingClientRect();
          if (r.width && r.left < hr.left + hr.width / 2 && r.bottom > wr.top && r.top < wr.bottom) safeL = Math.max(safeL, r.right + 16);
        });
        if (L + F.x * s < safeL) L = safeL - F.x * s;                          // move right, off the text
        if (L + (F.x + F.w) * s > safeR) {                                     // right trees would leave the screen
          L = safeR - (F.x + F.w) * s;
          if (L + F.x * s < safeL) {                                           // not enough room: shrink, but not below minScale
            s = Math.max(ds * CFG.minScale, (safeR - safeL) / F.w);
            L = safeR - (F.x + F.w) * s;
          }
        }
        T = dT + (F.y + F.h / 2) * (ds - s);                                   // keep the main part at the same height
      } else {
        s = Math.min(ds, (safeR - safeL) / F.w);
        L = safeL - F.x * s;
        T = hr.top + hr.height / 2 - (F.y + F.h / 2) * s;                      // centred in the picture block
      }
      wrap.style.width = W * s + 'px';
      wrap.style.left = L - hr.left + 'px';
      wrap.style.top = T - hr.top + 'px';
    }
    place();
    window.addEventListener('resize', place, { passive: true });
    if (mq.addEventListener) mq.addEventListener('change', place);
    if (window.ResizeObserver) new ResizeObserver(place).observe(host.parentElement);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

    var anims = [], digitPulses = [];
    function run(node, frames, opt) {
      if (!canAnimate) return null;
      opt.iterations = Infinity; opt.fill = 'both';
      var a = node.animate(frames, opt);
      anims.push(a);
      return a;
    }

    // 1. Pulses along the traces
    var SPEED = 170; // render px per second at rate 1
    DATA.traces.forEach(function (t) {
      var warm = t.g !== 't' || Math.random() < 0.75;
      var col = warm ? '#ff8a1c' : '#22e0b8', core = warm ? '#fff3d6' : '#e8fffa';
      var dash = Math.min(80, t.L * 0.55);
      var glow = el('path', { d: t.d, fill: 'none', stroke: col, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-opacity': 0.55, 'stroke-dasharray': dash + ' ' + (t.L + dash * 2) });
      var line = el('path', { d: t.d, fill: 'none', stroke: core, 'stroke-width': 4.2, 'stroke-linecap': 'round', 'stroke-dasharray': dash * 0.7 + ' ' + (t.L + dash * 2) });
      gPulse.appendChild(glow); gPulse.appendChild(line);
      if (!canAnimate) { glow.style.opacity = 0; line.style.opacity = 0; return; }
      var active = t.L / SPEED * 1000, cycle = active + rnd(3500, 10000), k = active / cycle, delay = -rnd(0, cycle);
      [[glow, dash], [line, dash * 0.7]].forEach(function (p) {
        var a = run(p[0], [
          { strokeDashoffset: t.L + p[1], opacity: 1, offset: 0 },
          { strokeDashoffset: -p[1], opacity: 1, offset: k },
          { strokeDashoffset: -p[1], opacity: 0, offset: Math.min(1, k + 0.001) },
          { strokeDashoffset: t.L + p[1], opacity: 0, offset: 1 }
        ], { duration: cycle, delay: delay, easing: 'linear' });
        if (t.g === 'd') digitPulses.push(a);
      });
    });

    // 2. Inner glow of the digits, shown on hover
    DATA.traces.forEach(function (t) {
      if (t.g !== 'd') return;
      [[40, 0.07], [22, 0.13], [9, 0.34]].forEach(function (w) {
        gGlow.appendChild(el('path', { d: t.d, fill: 'none', stroke: '#ff9a3c', 'stroke-width': w[0], 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-opacity': w[1] }));
      });
    });
    DATA.digits.boxes.forEach(function (b) {
      gGlow.appendChild(el('ellipse', { cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2, rx: b[2] * 0.62, ry: b[3] * 0.58, fill: 'url(#ny27-gg)' }));
    });

    // 3. LEDs
    DATA.leds.forEach(function (l) {
      var g = el('g', { transform: 'translate(' + l.x + ' ' + l.y + ')' });
      var teal = l.k === 't';
      var halo = el('circle', { r: Math.max(14, l.s * 3.6), fill: teal ? 'url(#ny27-gt)' : 'url(#ny27-gw)' });
      var core = el('circle', { r: Math.max(2.5, l.s * 0.5), fill: teal ? '#eafff9' : '#fff6e6' });
      g.appendChild(halo); g.appendChild(core); gLed.appendChild(g);
      if (l.g === 'digits') gGlow.appendChild(el('circle', { cx: l.x, cy: l.y, r: Math.max(24, l.s * 5.5), fill: teal ? 'url(#ny27-gt)' : 'url(#ny27-gw)' }));
      if (!canAnimate) { halo.setAttribute('opacity', 0.55); return; }
      var flash = Math.random() < 0.22, dur = flash ? rnd(5000, 9000) : rnd(3200, 7000), delay = -rnd(0, dur);
      var f = flash
        ? [{ opacity: 0.2 }, { opacity: 0.2, offset: 0.7 }, { opacity: 1, offset: 0.76 }, { opacity: 0.35, offset: 0.86 }, { opacity: 0.2 }]
        : [{ opacity: 0.25 }, { opacity: 0.95, offset: 0.45 }, { opacity: 0.5, offset: 0.7 }, { opacity: 0.85, offset: 0.85 }, { opacity: 0.25 }];
      run(halo, f, { duration: dur, delay: delay, easing: 'ease-in-out' });
      run(core, f.map(function (x) { var y = {}; for (var q in x) y[q] = x[q]; y.opacity = Math.min(1, x.opacity * 1.2); return y; }), { duration: dur, delay: delay, easing: 'ease-in-out' });
    });

    // 4. Glints on the glass
    var star = 'M0 -1 C0.08 -0.08 0.08 -0.08 1 0 C0.08 0.08 0.08 0.08 0 1 C-0.08 0.08 -0.08 0.08 -1 0 C-0.08 -0.08 -0.08 -0.08 0 -1Z';
    DATA.glints.forEach(function (p) {
      var g = el('g', { transform: 'translate(' + p.x + ' ' + p.y + ')' });
      var inner = el('g', {});
      var size = rnd(14, 24);
      inner.appendChild(el('circle', { r: size * 0.55, fill: 'url(#ny27-gs)' }));
      inner.appendChild(el('path', { d: star, fill: '#fff', transform: 'scale(' + size + ')' }));
      g.appendChild(inner); gGlint.appendChild(g);
      if (!canAnimate) { inner.setAttribute('opacity', 0); return; }
      var dur = rnd(7000, 16000), k = 1100 / dur;
      run(inner, [
        { transform: 'scale(0) rotate(0deg)', opacity: 0, offset: 0 },
        { transform: 'scale(1) rotate(25deg)', opacity: 1, offset: k * 0.45 },
        { transform: 'scale(0) rotate(50deg)', opacity: 0, offset: k },
        { transform: 'scale(0) rotate(50deg)', opacity: 0, offset: 1 }
      ], { duration: dur, delay: -rnd(0, dur), easing: 'ease-out' });
    });

    // 5. Cursor: closer to 2027 = livelier; on 2027 = glow inside the glass
    var bb = DATA.digits.bbox; // x, y, w, h in render px
    var energy = 0, eTarget = 0, glow = 0, gTarget = 0, rateNow = -1, onScreen = true, raf = 0, touchTimer = 0, burstDone = false;
    var isTouch = matchMedia('(hover: none)').matches;
    if (isTouch) eTarget = 0.35;

    function toRender(cx, cy) {
      var r = wrap.getBoundingClientRect();
      return { x: (cx - r.left) * W / r.width, y: (cy - r.top) * H / r.height, scale: W / r.width };
    }
    function overDigits(p) {
      try { return hit.isPointInFill(new DOMPoint(p.x, p.y)); }
      catch (e) { return p.x > bb[0] && p.x < bb[0] + bb[2] && p.y > bb[1] && p.y < bb[1] + bb[3]; }
    }
    function onMove(e) {
      if (e.pointerType === 'touch') return;
      var p = toRender(e.clientX, e.clientY);
      var dx = Math.max(bb[0] - p.x, 0, p.x - (bb[0] + bb[2]));
      var dy = Math.max(bb[1] - p.y, 0, p.y - (bb[1] + bb[3]));
      var d = Math.sqrt(dx * dx + dy * dy) / W; // share of picture width
      var t = 1 - clamp(d / CFG.reach, 0, 1);
      eTarget = t * t * (3 - 2 * t);
      gTarget = overDigits(p) ? 1 : 0;
      wake();
    }
    function onLeave() { eTarget = isTouch ? 0.35 : 0; gTarget = 0; wake(); }
    function onTap(e) {
      if (e.pointerType !== 'touch') return;
      var p = toRender(e.clientX, e.clientY);
      if (!overDigits(p)) return;
      eTarget = 1; gTarget = 1; wake();
      clearTimeout(touchTimer);
      touchTimer = setTimeout(function () { eTarget = 0.35; gTarget = 0; wake(); }, 2600);
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onTap, { passive: true });

    function apply() {
      var rate = CFG.rateIdle + (CFG.rateActive - CFG.rateIdle) * energy;
      if (Math.abs(rate - rateNow) > 0.02) {
        rateNow = rate;
        for (var i = 0; i < anims.length; i++) anims[i].updatePlaybackRate ? anims[i].updatePlaybackRate(rate) : (anims[i].playbackRate = rate);
      }
      gLed.style.opacity = gPulse.style.opacity = (0.55 + 0.45 * energy).toFixed(3);
      gGlow.setAttribute('opacity', glow.toFixed(3));
      if (glow > 0.5 && !burstDone) {
        burstDone = true;
        // send a wave of pulses through the digits
        digitPulses.forEach(function (a) { a.currentTime = Math.random() * 300; });
      }
      if (glow < 0.1) burstDone = false;
    }
    function tick() {
      raf = 0;
      energy += (eTarget - energy) * 0.06;
      glow += (gTarget - glow) * (gTarget > glow ? 0.12 : 0.05);
      apply();
      if (onScreen && (Math.abs(eTarget - energy) > 0.002 || Math.abs(gTarget - glow) > 0.002)) raf = requestAnimationFrame(tick);
    }
    function wake() { if (!raf && onScreen) raf = requestAnimationFrame(tick); }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        anims.forEach(function (a) { onScreen ? a.play() : a.pause(); });
        if (onScreen) wake();
      });
      io.observe(wrap);
    }
    apply(); wake();
    wrap.ny27 = { setEnergy: function (v) { eTarget = v; wake(); }, setGlow: function (v) { gTarget = v; wake(); } };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
