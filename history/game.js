(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // app/fullscreen.js
  var D = document;
  var el = D.documentElement;
  var req = el.requestFullscreen || el.webkitRequestFullscreen;
  var touch = matchMedia("(pointer: coarse)").matches && !window.khHost;
  var alone = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
  var isFull = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  var canFull = !!req && (D.fullscreenEnabled ?? D.webkitFullscreenEnabled ?? true) !== false;
  var needButton = () => touch && !alone;
  async function goFull() {
    if (!canFull) return false;
    try {
      await req.call(el, { navigationUI: "hide" });
    } catch (_) {
      return false;
    }
    try {
      await screen.orientation.lock("landscape");
    } catch (_) {
    }
    return true;
  }
  async function toggleFull(toast) {
    if (isFull()) {
      (D.exitFullscreen || D.webkitExitFullscreen).call(D);
      return;
    }
    if (!await goFull()) toast(canFull ? "\uC774 \uC571 \uC548\uC5D0\uC11C\uB294 \uC804\uCCB4 \uD654\uBA74\uC744 \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uBA54\uB274\uC5D0\uC11C \u300C\uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C \uC5F4\uAE30\u300D\uB97C \uB20C\uB7EC \uC8FC\uC138\uC694" : "\uC544\uC774\uD3F0\uC740 Safari\uC758 \uACF5\uC720 \uB2E8\uCD94 \u2192 \u300C\uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\u300D\uB85C \uC5F4\uBA74 \uC804\uCCB4 \uD654\uBA74\uC774 \uB429\uB2C8\uB2E4", 6e3);
  }
  function setupFull() {
    if (!needButton()) return;
    D.body.classList.add("touch");
    const turn = D.getElementById("turn");
    let asked = false;
    const mark2 = () => D.body.classList.toggle("full", isFull());
    D.addEventListener("fullscreenchange", mark2);
    D.addEventListener("webkitfullscreenchange", mark2);
    if (canFull) {
      turn.querySelector("b").textContent = "\uB20C\uB7EC\uC11C \uAC00\uB85C \uC804\uCCB4 \uD654\uBA74\uC73C\uB85C \uC2DC\uC791";
      turn.querySelector("span").textContent = "\uBC14\uB00C\uC9C0 \uC54A\uC73C\uBA74 \uD734\uB300\uD3F0\uC744 \uAC00\uB85C\uB85C \uB3CC\uB824 \uC8FC\uC138\uC694";
    }
    D.addEventListener("click", (e) => {
      const t = e.target.closest && e.target.closest("#turn");
      if (!t && (asked || isFull())) return;
      if (e.target.closest(".fsbtn")) {
        asked = true;
        return;
      }
      asked = true;
      if (canFull) goFull();
    }, true);
  }

  // app/dom.js
  function h(tag, attrs, ...kids) {
    const el2 = document.createElement(tag);
    for (const [k2, v] of Object.entries(attrs || {})) {
      if (v === null || v === void 0 || v === false) continue;
      if (k2 === "class") el2.className = v;
      else if (k2 === "style") el2.style.cssText = v;
      else if (k2 === "html") el2.innerHTML = v;
      else if (k2.startsWith("on")) el2.addEventListener(k2.slice(2), v);
      else el2.setAttribute(k2, v === true ? "" : v);
    }
    for (const c of kids.flat(9)) if (c !== null && c !== void 0 && c !== false) el2.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el2;
  }
  var $ = (sel, root2 = document) => root2.querySelector(sel);
  var $$ = (sel, root2 = document) => [...root2.querySelectorAll(sel)];
  var speed = { fast: false, k: null };
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms * (speed.k ?? (speed.fast ? 0.4 : 1))));
  function stagePos(el2) {
    const s = document.getElementById("stage").getBoundingClientRect(), r = el2.getBoundingClientRect(), k2 = 1920 / s.width;
    return { x: (r.left + r.width / 2 - s.left) * k2, y: (r.top + r.height / 2 - s.top) * k2, w: r.width * k2, h: r.height * k2 };
  }

  // data/fun/tuning.json
  var tuning_default = {
    version: "0.5",
    player: {
      hp: 60,
      energy: 3,
      draw: 5,
      handMax: 10,
      displaySlots: 3
    },
    flow: {
      per: 2,
      cap: 4
    },
    bond: {
      dmg: 18
    },
    firstEase: 0.9,
    up: {
      dmg: 4,
      dmgAll: 4,
      shield: 4,
      lower: 3,
      lowerAll: 3,
      flowAdd: 1,
      perFlow: 3
    },
    rest: {
      heal: 20,
      quiz: 5
    },
    reward: {
      choices: 3,
      stamps: 2
    },
    start: [
      "P034",
      "P036",
      "P038"
    ],
    first: [
      "P037",
      "P051",
      "P035"
    ]
  };

  // data/fun/cards.json
  var cards_default = [
    {
      id: "P034",
      name: "\uADFC\uCD08\uACE0\uC655",
      en: "King Geunchogo",
      ep: "KH08",
      type: "ACTION",
      year: 346,
      yearLabel: "346",
      free: false,
      fact: "371\uB144 \uD3C9\uC591\uC131 \uC2F8\uC6C0",
      fact2: "\uBC31\uC81C\uC758 \uD798\uC774 \uBD81\uC73C\uB85C",
      extra: "\uBC14\uB2E4 \uAC74\uB108 \uC774\uC6C3\uACFC\uB3C4 \uC190\uC7A1\uC74C",
      q: "371\uB144 \uBC31\uC81C\uAC00 \uC2F8\uC6B4 \uC131\uC740?",
      a: "\uD3C9\uC591\uC131",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "\uC7AC\uC704 346\u2013375",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: true,
      grade: 4,
      cost: 2,
      fx: [
        {
          op: "dmg",
          n: 13
        },
        {
          op: "again",
          ge: 3
        }
      ],
      bonds: [
        "H043",
        "R022",
        "P029",
        "P035",
        "P036"
      ],
      sig: "\uBD81\uC9C4",
      sigText: "\uD750\uB984 3 \uC774\uC0C1\uC774\uBA74 \uD55C \uBC88 \uB354 \uACF5\uACA9",
      sigFact: "\uBC31\uC81C\uC758 \uD798\uC774 \uBD81\uC73C\uB85C"
    },
    {
      id: "P036",
      name: "\uACE0\uD765",
      en: "Go Heung",
      ep: "KH08",
      type: "ACTION",
      year: 375,
      yearLabel: "375",
      free: false,
      fact: "\u300E\uC11C\uAE30\u300F\uB97C \uC5EE\uC740 \uBC15\uC0AC",
      fact2: "\uADFC\uCD08\uACE0\uC655 \uB54C \uD65C\uC57D",
      extra: "\uCC45\uC740 \uC9C0\uAE08 \uB0A8\uC544 \uC788\uC9C0 \uC54A\uC74C",
      q: "\u300E\uC11C\uAE30\u300F\uB97C \uC4F4 \uC0AC\uB78C\uC740?",
      a: "\uACE0\uD765",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "4\uC138\uAE30",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: true,
      grade: 1,
      cost: 1,
      fx: [
        {
          op: "shield",
          n: 7
        },
        {
          op: "draw",
          n: 1
        }
      ],
      bonds: [
        "R022",
        "P034"
      ]
    },
    {
      id: "P038",
      name: "\uCE68\uB958\uC655",
      en: "King Chimnyu",
      ep: "KH08",
      type: "ACTION",
      year: 384,
      yearLabel: "384",
      free: false,
      fact: "\uBD88\uAD50\uB97C \uBC1B\uC544\uB4E4\uC778 \uC655",
      fact2: "384\uB144 \uB9C8\uB77C\uB09C\uD0C0 \uB9DE\uC774",
      extra: "\uACE0\uAD6C\uB824\uBCF4\uB2E4 12\uB144 \uB2A6\uC74C",
      q: "\uBC31\uC81C\uC5D0\uC11C \uBD88\uAD50\uB97C \uBC1B\uC544\uB4E4\uC778 \uC655\uC740?",
      a: "\uCE68\uB958\uC655",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "384~385",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: true,
      grade: 1,
      cost: 1,
      fx: [
        {
          op: "dmg",
          n: 8
        }
      ],
      bonds: [
        "P037"
      ]
    },
    {
      id: "P035",
      name: "\uACE0\uC774\uC655",
      en: "King Goi",
      ep: "KH08",
      type: "ACTION",
      year: 260,
      yearLabel: "260",
      free: false,
      fact: "\uAD00\uB4F1\uACFC \uAD00\uBCF5\uC744 \uC815\uD568",
      fact2: "\uD55C\uAC15 \uC720\uC5ED\uC744 \uC7A5\uC545",
      extra: "\uAD00\uB9AC \uC637 \uC0C9\uC744 \uB4F1\uAE09\uBCC4\uB85C \uB098\uB214",
      q: "\uBC31\uC81C \uAD00\uB4F1\uC81C\uC758 \uAE30\uD2C0\uC744 \uC138\uC6B4 \uC655\uC740?",
      a: "\uACE0\uC774\uC655",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "234~286",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: true,
      grade: 3,
      cost: 1,
      fx: [
        {
          op: "dmg",
          n: 6
        },
        {
          op: "flowAdd",
          n: 1
        }
      ],
      bonds: [
        "P034"
      ]
    },
    {
      id: "P029",
      name: "\uACE0\uAD6D\uC6D0\uC655",
      en: "King Gogugwon",
      ep: "KH07",
      type: "ACTION",
      year: 371,
      yearLabel: "371",
      free: false,
      fact: "\uBC31\uC81C\uC640 \uC2F8\uC6B0\uB2E4 \uC804\uC0AC",
      fact2: "371\uB144 \uD3C9\uC591\uC131 \uC2F8\uC6C0",
      extra: "\uC55E\uC11C \uC804\uC5F0\uC758 \uCE68\uC785\uB3C4 \uBC1B\uC74C",
      q: "\uACE0\uAD6D\uC6D0\uC655\uC744 \uC804\uC0AC\uD558\uAC8C \uD55C \uBC31\uC81C \uC655\uC740?",
      a: "\uADFC\uCD08\uACE0\uC655",
      badge: "\uAE30\uB85D",
      place: "\uACE0\uAD6C\uB824 \uD3C9\uC591\uC131",
      when: "331~371",
      epTitle: "\uB098\uB77C\uC758 \uBF08\uB300\uB97C \uC138\uC6CC\uB77C",
      picture: true,
      flow: true,
      grade: 2,
      cost: 1,
      fx: [
        {
          op: "shield",
          n: 8
        },
        {
          op: "nextShield",
          n: 4
        }
      ],
      bonds: [
        "P034"
      ]
    },
    {
      id: "P037",
      name: "\uB9C8\uB77C\uB09C\uD0C0",
      en: "Marananta",
      ep: "KH08",
      type: "ACTION",
      year: 384,
      yearLabel: "384",
      free: false,
      fact: "\uBC31\uC81C\uC5D0 \uBD88\uAD50\uB97C \uC804\uD568",
      fact2: "\uB3D9\uC9C4\uC5D0\uC11C \uC628 \uC2B9\uB824",
      extra: "\uC11C\uC5ED \uCD9C\uC2E0 \uC2B9\uB824\uB85C \uC804\uD568",
      q: "\uBC31\uC81C\uC5D0 \uBD88\uAD50\uB97C \uC804\uD55C \uC2B9\uB824\uB294?",
      a: "\uB9C8\uB77C\uB09C\uD0C0",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "384",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: true,
      grade: 1,
      cost: 1,
      fx: [
        {
          op: "lower",
          n: 5
        },
        {
          op: "draw",
          n: 1
        }
      ],
      bonds: [
        "P038"
      ]
    },
    {
      id: "P043",
      name: "\uAC1C\uB85C\uC655",
      en: "King Gaero",
      ep: "KH09",
      type: "ACTION",
      year: 475,
      yearLabel: "475",
      free: false,
      fact: "\uD55C\uC131 \uD568\uB77D \uB54C \uBAA9\uC228\uC744 \uC783\uC74C",
      fact2: "\uBC31\uC81C\uAC00 \uC6C5\uC9C4\uC73C\uB85C",
      extra: "\uBD81\uC704\uC5D0 \uB3C4\uC6C0\uC744 \uCCAD\uD55C \uAD6D\uC11C\uAC00 \uB0A8\uC74C",
      q: "475\uB144 \uD55C\uC131 \uD568\uB77D \uB54C\uC758 \uBC31\uC81C \uC655\uC740?",
      a: "\uAC1C\uB85C\uC655",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C \uD55C\uC131",
      when: "455~475",
      epTitle: "\uB113\uD600\uB77C, \uB354 \uB113\uAC8C",
      picture: true,
      flow: true,
      grade: 2,
      cost: 2,
      fx: [
        {
          op: "dmg",
          n: 24
        }
      ],
      bonds: [
        "P044",
        "P051"
      ]
    },
    {
      id: "P044",
      name: "\uB3C4\uB9BC",
      en: "Dorim",
      ep: "KH09",
      type: "ACTION",
      year: 475,
      yearLabel: "475",
      free: true,
      fact: "\uBC14\uB451\uC73C\uB85C \uB2E4\uAC00\uAC04 \uC2B9\uB824",
      fact2: "\uACE0\uAD6C\uB824\uAC00 \uBCF4\uB0C8\uB2E4\uACE0 \uD568",
      extra: "\uD070 \uACF5\uC0AC\uB97C \uBD80\uCD94\uACA8 \uB098\uB77C\uB97C \uC9C0\uCE58\uAC8C \uD568",
      q: "\uAC1C\uB85C\uC655\uACFC \uBC14\uB451\uC744 \uB454 \uC2B9\uB824\uB294?",
      a: "\uB3C4\uB9BC",
      badge: "\uC804\uC2B9",
      place: "\uBC31\uC81C \uD55C\uC131",
      when: "5\uC138\uAE30",
      epTitle: "\uB113\uD600\uB77C, \uB354 \uB113\uAC8C",
      picture: true,
      flow: false,
      grade: 1,
      cost: 0,
      fx: [
        {
          op: "lower",
          n: 4
        }
      ],
      bonds: [
        "P043"
      ]
    },
    {
      id: "P051",
      name: "\uBB38\uC8FC\uC655",
      en: "King Munju",
      ep: "KH10",
      type: "ACTION",
      year: 475,
      yearLabel: "475",
      free: false,
      fact: "\uC6C5\uC9C4\uC73C\uB85C \uB3C4\uC74D \uC62E\uAE40",
      fact2: "\uD55C\uC131 \uD568\uB77D \uC9C1\uD6C4 \uC989\uC704",
      extra: "\uADC0\uC871 \uB2E4\uD23C \uC18D\uC5D0 \uC655\uAD8C\uC774 \uC57D\uD588\uC74C",
      q: "\uC6C5\uC9C4\uC73C\uB85C \uCC9C\uB3C4\uD55C \uBC31\uC81C \uC655\uC740?",
      a: "\uBB38\uC8FC\uC655",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "475~477",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: true,
      grade: 2,
      cost: 1,
      fx: [
        {
          op: "shield",
          n: 9
        }
      ],
      bonds: [
        "P043",
        "H059"
      ]
    },
    {
      id: "P050",
      name: "\uB3D9\uC131\uC655",
      en: "King Dongseong",
      ep: "KH10",
      type: "ACTION",
      year: 493,
      yearLabel: "493",
      free: false,
      fact: "\uC2E0\uB77C\uC640 \uACB0\uD63C \uB3D9\uB9F9",
      fact2: "\uC6C5\uC9C4 \uC2DC\uAE30 \uC655\uAD8C \uD68C\uBCF5",
      extra: "\uC2E0\uB77C \uADC0\uC871\uC758 \uB538\uACFC \uD63C\uC778",
      q: "\uB3D9\uC131\uC655\uC774 \uC2E0\uB77C\uC640 \uB9FA\uC740 \uB3D9\uB9F9\uC740?",
      a: "\uACB0\uD63C \uB3D9\uB9F9",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C \uC6C5\uC9C4",
      when: "479~501",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: true,
      grade: 2,
      cost: 2,
      fx: [
        {
          op: "shield",
          n: 14
        },
        {
          op: "nextEnergy",
          n: 1
        }
      ],
      bonds: [
        "P048"
      ]
    },
    {
      id: "P048",
      name: "\uBB34\uB839\uC655",
      en: "King Muryeong",
      ep: "KH10",
      type: "ACTION",
      year: 501,
      yearLabel: "501",
      free: false,
      fact: "22\uB2F4\uB85C\uC5D0 \uC655\uC871 \uD30C\uACAC",
      fact2: "\uC911\uAD6D \uC591\uACFC \uAD50\uB958",
      extra: "\uBB34\uB364\uC758 \uC8FC\uC778\uC774 \uD655\uC2E4\uD55C \uC720\uC77C\uD55C \uBC31\uC81C \uC655\uB989",
      q: "\uBB34\uB839\uC655\uC774 \uC655\uC871\uC744 \uBCF4\uB0B8 \uC9C0\uBC29 \uB2E8\uC704\uB294?",
      a: "22\uB2F4\uB85C",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C \uC6C5\uC9C4",
      when: "501~523",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: true,
      grade: 3,
      cost: 2,
      fx: [
        {
          op: "dmgAll",
          n: 9
        },
        {
          op: "perDisplay",
          n: 5
        }
      ],
      bonds: [
        "H055",
        "H056",
        "P049",
        "P050",
        "H058",
        "H059"
      ],
      sig: "22\uB2F4\uB85C",
      sigText: "\uC804\uC2DC \uC720\uBB3C 1\uAC1C\uB9C8\uB2E4 \uD53C\uD574 +5",
      sigFact: "22\uB2F4\uB85C\uC5D0 \uC655\uC871 \uD30C\uACAC"
    },
    {
      id: "P049",
      name: "\uC131\uC655",
      en: "King Seong",
      ep: "KH10",
      type: "ACTION",
      year: 538,
      yearLabel: "538",
      free: false,
      fact: "\uC0AC\uBE44\uB85C \uB3C4\uC74D \uC62E\uAE40",
      fact2: "\uAD00\uC0B0\uC131\uC5D0\uC11C \uC804\uC0AC",
      extra: "\uC77C\uBCF8\uC5D0 \uBD88\uAD50\uB97C \uC804\uD568",
      q: "\uC131\uC655\uC774 \uBC14\uAFBC \uBC31\uC81C\uC758 \uB098\uB77C \uC774\uB984\uC740?",
      a: "\uB0A8\uBD80\uC5EC",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C \uC0AC\uBE44",
      when: "523~554",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: true,
      grade: 3,
      cost: 1,
      fx: [
        {
          op: "lower",
          n: 4
        },
        {
          op: "strikeBack",
          n: 3
        }
      ],
      bonds: [
        "P048"
      ]
    },
    {
      id: "P020",
      name: "\uC628\uC870",
      en: "Onjo",
      ep: "KH06",
      type: "ACTION",
      year: -18,
      yearLabel: "BC 18",
      free: true,
      fact: "\uBC31\uC81C\uB97C \uC138\uC6B4 \uC655",
      fact2: "\uC8FC\uBABD\uC758 \uC544\uB4E4\uB85C \uC804\uD568",
      extra: "\uD55C\uAC15 \uC720\uC5ED \uD1A0\uCC29 \uC138\uB825\uACFC \uC190\uC7A1\uC74C",
      q: "\uC628\uC870\uAC00 \uB3C4\uC74D\uD55C \uACF3\uC740?",
      a: "\uC704\uB840\uC131",
      badge: "\uC804\uC2B9",
      place: "\uC704\uB840\uC131",
      when: "BC 18",
      epTitle: "\uC54C\uC5D0\uC11C \uD0DC\uC5B4\uB09C \uC655\uB4E4",
      picture: true,
      flow: false,
      grade: 3,
      cost: 1,
      fx: [
        {
          op: "dmg",
          n: 6
        },
        {
          op: "bondUp",
          n: 6
        }
      ],
      bonds: [
        "H031",
        "H032"
      ]
    },
    {
      id: "R022",
      name: "\u300E\uC11C\uAE30\u300F",
      en: "Seogi (lost)",
      ep: "KH08",
      type: "RECORD",
      year: 375,
      yearLabel: "~375",
      free: false,
      fact: "\uBC31\uC81C \uCD5C\uCD08\uC758 \uC5ED\uC0AC\uCC45",
      fact2: "\uC9C0\uAE08\uC740 \uB0A8\uC544 \uC788\uC9C0 \uC54A\uC74C",
      extra: "\uC4F4 \uC0AC\uB78C\uC740 \uACE0\uD765",
      q: "\u300E\uC11C\uAE30\u300F\uB97C \uC4F4 \uC0AC\uB78C\uC740?",
      a: "\uACE0\uD765",
      badge: "\uAE30\uB85D",
      place: "\uBC31\uC81C",
      when: "4\uC138\uAE30",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: true,
      cost: 1,
      fx: [
        {
          op: "flowAdd",
          n: 2
        },
        {
          op: "draw",
          n: 2
        }
      ],
      bonds: [
        "P034",
        "P036"
      ],
      exile: true
    },
    {
      id: "R023",
      name: "\u300E\uC77C\uBCF8\uC11C\uAE30\u300F \uCE60\uC9C0\uB3C4 \uAE30\uC0AC",
      en: "Nihon shoki entry",
      ep: "KH08",
      type: "RECORD",
      year: 720,
      yearLabel: "720",
      free: true,
      fact: "\uCE60\uC9C0\uB3C4\uB97C \uBC1B\uC558\uB2E4\uB294 \uAE00",
      fact2: "\uC77C\uBCF8 \uCABD \uC2DC\uAC01\uC73C\uB85C \uC500",
      extra: "\uC5F0\uB300\uC640 \uB0B4\uC6A9\uC740 \uB530\uC838 \uC77D\uC5B4\uC57C \uD568",
      q: "\uCE60\uC9C0\uB3C4 \uC774\uC57C\uAE30\uAC00 \uC2E4\uB9B0 \uC77C\uBCF8 \uCC45\uC740?",
      a: "\u300E\uC77C\uBCF8\uC11C\uAE30\u300F",
      badge: "\uD574\uC11D",
      place: "\uC77C\uBCF8",
      when: "720",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: false,
      cost: 1,
      fx: [
        {
          op: "lowerAll",
          n: 9
        },
        {
          op: "shield",
          n: 9
        }
      ],
      bonds: [
        "H043"
      ],
      exile: true
    },
    {
      id: "R016",
      name: "\u300E\uC0BC\uAD6D\uC0AC\uAE30\u300F",
      en: "Samguk sagi",
      ep: "KH06",
      type: "RECORD",
      year: 1145,
      yearLabel: "1145",
      free: false,
      fact: "\uC9C0\uAE08 \uB0A8\uC740 \uAC00\uC7A5 \uC624\uB798\uB41C \uC6B0\uB9AC \uC5ED\uC0AC\uCC45",
      fact2: "\uAE40\uBD80\uC2DD \uB4F1\uC774 \uC9C0\uC74C",
      extra: "\uC655\uC758 \uBA85\uC73C\uB85C \uD3B8\uCC2C\uD55C \uC815\uC0AC",
      q: "\u300E\uC0BC\uAD6D\uC0AC\uAE30\u300F\uB97C \uD3B4\uB0B8 \uC0AC\uB78C\uC740?",
      a: "\uAE40\uBD80\uC2DD",
      badge: "\uAE30\uB85D",
      place: "\uACE0\uB824",
      when: "1145",
      epTitle: "\uC54C\uC5D0\uC11C \uD0DC\uC5B4\uB09C \uC655\uB4E4",
      picture: true,
      flow: true,
      cost: 2,
      fx: [
        {
          op: "perFlow",
          n: 12
        }
      ],
      bonds: [],
      exile: true
    },
    {
      id: "H043",
      name: "\uCE60\uC9C0\uB3C4",
      en: "Seven-Branched Sword",
      ep: "KH08",
      type: "DISPLAY",
      year: 370,
      yearLabel: "~370",
      free: true,
      fact: "\uC77C\uBCF8 \uC2E0\uAD81\uC5D0 \uBCF4\uAD00\uB41C \uCE7C",
      fact2: "\uC77D\uB294 \uBC95\uC774 \uC5EC\uB7EC \uAC00\uC9C0",
      extra: "\uAE08 \uAE00\uC528\uAC00 \uCE7C\uC5D0 \uC0C8\uACA8\uC9D0",
      q: "\uCE60\uC9C0\uB3C4\uC758 \uAC00\uC9C0\uB294 \uBA87 \uAC1C?",
      a: "6\uAC1C",
      badge: "\uD574\uC11D",
      place: "\uC77C\uBCF8 \uC774\uC18C\uB178\uCE74\uBBF8 \uC2E0\uAD81 \uC18C\uC7A5",
      when: "4\uC138\uAE30 \uD6C4\uBC18",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      flow: false,
      cost: 2,
      mod: {
        bondPlus: 12
      },
      modText: "\uC778\uC5F0 \uC77C\uACA9\uC758 \uD53C\uD574 +12",
      bonds: [
        "P034",
        "R023"
      ]
    },
    {
      id: "H056",
      name: "\uBB34\uB839\uC655\uB989 \uC9C0\uC11D",
      en: "Epitaph stone",
      ep: "KH10",
      type: "DISPLAY",
      year: 525,
      yearLabel: "525",
      free: true,
      fact: "\uBB34\uB364 \uC8FC\uC778\uC744 \uBC1D\uD78C \uB3CC\uD310",
      fact2: "\uC655\uC758 \uC774\uB984\uACFC \uB0A0\uC9DC",
      extra: "\uB545\uC744 \uC0B0 \uBB38\uC11C\uB3C4 \uD568\uAED8 \uC0C8\uACA8\uC9D0",
      q: "\uBB34\uB839\uC655\uB989\uC758 \uC8FC\uC778\uC744 \uC54C\uAC8C \uD55C \uC720\uBB3C\uC740?",
      a: "\uC9C0\uC11D",
      badge: "\uC720\uBB3C",
      place: "\uACF5\uC8FC \uBB34\uB839\uC655\uB989",
      when: "525",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: false,
      cost: 1,
      mod: {
        flowStart: 1
      },
      modText: "\uB0B4 \uD134\uC774 \uC2DC\uC791\uB420 \uB54C \uD750\uB984 +1",
      bonds: [
        "H055",
        "P048"
      ]
    },
    {
      id: "H057",
      name: "\uC9C4\uBB18\uC218",
      en: "Tomb guardian beast",
      ep: "KH10",
      type: "DISPLAY",
      year: 525,
      yearLabel: "525",
      free: true,
      fact: "\uBB34\uB364\uC744 \uC9C0\uD0A4\uB294 \uB3CC\uC9D0\uC2B9",
      fact2: "\uBA38\uB9AC\uC5D0 \uBFD4 \uD558\uB098",
      extra: "\uC911\uAD6D \uB0A8\uC870 \uBB34\uB364 \uD48D\uC2B5\uC758 \uC601\uD5A5",
      q: "\uBB34\uB839\uC655\uB989\uC744 \uC9C0\uD0A4\uB358 \uB3CC\uC9D0\uC2B9\uC740?",
      a: "\uC9C4\uBB18\uC218",
      badge: "\uC720\uBB3C",
      place: "\uACF5\uC8FC \uBB34\uB839\uC655\uB989",
      when: "6\uC138\uAE30",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: false,
      cost: 1,
      mod: {
        shieldStart: 6
      },
      modText: "\uB0B4 \uD134\uC774 \uC2DC\uC791\uB420 \uB54C \uBCF4\uD638\uB9C9 6",
      bonds: [
        "H055"
      ]
    },
    {
      id: "H058",
      name: "\uAE08\uC81C \uAD00\uC2DD",
      en: "Gold diadem ornaments",
      ep: "KH10",
      type: "DISPLAY",
      year: 525,
      yearLabel: "525",
      free: true,
      fact: "\uBD88\uAF43 \uBAA8\uC591 \uAE08\uC7A5\uC2DD",
      fact2: "\uC655\uACFC \uC655\uBE44 \uAD00\uC5D0 \uAF42\uC74C",
      extra: "\uC778\uB3D9\uCD08\uC640 \uBD88\uAF43 \uBB34\uB2AC",
      q: "\uBB34\uB839\uC655\uB989\uC758 \uBD88\uAF43 \uBAA8\uC591 \uAE08\uC7A5\uC2DD \uC774\uB984\uC740?",
      a: "\uAE08\uC81C \uAD00\uC2DD",
      badge: "\uC720\uBB3C",
      place: "\uACF5\uC8FC \uBB34\uB839\uC655\uB989",
      when: "6\uC138\uAE30",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      flow: false,
      cost: 2,
      mod: {
        drawStart: 1
      },
      modText: "\uB0B4 \uD134\uB9C8\uB2E4 \uCE74\uB4DC 1\uC7A5 \uB354 \uBF51\uAE30",
      bonds: [
        "H055",
        "P048"
      ]
    },
    {
      id: "B01",
      name: "\uC55E\uC7A5\uC11C\uAE30",
      who: "\uD0C0\uC774",
      type: "BASIC",
      cost: 1,
      year: null,
      free: true,
      flow: false,
      bonds: [],
      fx: [
        {
          op: "dmg",
          n: 6
        }
      ],
      copies: 3
    },
    {
      id: "B02",
      name: "\uBC84\uD2F0\uAE30",
      who: "\uACF0\uBE44",
      type: "BASIC",
      cost: 1,
      year: null,
      free: true,
      flow: false,
      bonds: [],
      fx: [
        {
          op: "shield",
          n: 6
        }
      ],
      copies: 3
    },
    {
      id: "B04",
      name: "\uC2DC\uAC04 \uB098\uCE68\uBC18",
      who: "\uB8E8\uB098",
      type: "BASIC",
      cost: 0,
      year: null,
      free: true,
      flow: false,
      bonds: [],
      fx: [
        {
          op: "draw",
          n: 1
        }
      ],
      copies: 1
    }
  ];

  // data/fun/stamps.json
  var stamps_default = [
    {
      id: "H031",
      name: "\uC11D\uCD0C\uB3D9 \uB3CC\uBB34\uC9C0\uBB34\uB364",
      en: "Seokchon-dong stone tombs",
      ep: "KH06",
      type: "STAMP",
      year: 300,
      yearLabel: "3~4\uC138\uAE30",
      bonds: [
        "P020"
      ],
      fact: "\uACC4\uB2E8 \uBAA8\uC591 \uB3CC\uBB34\uB364",
      fact2: "\uACE0\uAD6C\uB824 \uBB34\uB364\uACFC \uB2EE\uC74C",
      extra: "\uC7A5\uAD70\uCD1D\uACFC \uAC19\uC740 \uACC4\uB2E8\uC2DD \uAD6C\uC870",
      q: "\uBC31\uC81C\uAC00 \uACE0\uAD6C\uB824\uACC4\uC784\uC744 \uBCF4\uC5EC \uC8FC\uB294 \uC720\uC801\uC740?",
      a: "\uC11D\uCD0C\uB3D9 \uB3CC\uBB34\uC9C0\uBB34\uB364",
      badge: "\uC720\uBB3C",
      place: "\uC11C\uC6B8 \uC11D\uCD0C\uB3D9",
      when: "\uBC31\uC81C \uCD08\uAE30",
      epTitle: "\uC54C\uC5D0\uC11C \uD0DC\uC5B4\uB09C \uC655\uB4E4",
      picture: true,
      mod: {
        bondTwice: 1
      },
      text: "\uC778\uC5F0 \uC77C\uACA9\uC774 \uB450 \uBC88 \uB54C\uB9B0\uB2E4"
    },
    {
      id: "H032",
      name: "\uD48D\uB0A9 \uD1A0\uC131",
      en: "Pungnap earthen wall",
      ep: "KH06",
      type: "STAMP",
      year: 250,
      yearLabel: "3\uC138\uAE30",
      bonds: [
        "P020",
        "H044"
      ],
      fact: "\uD759\uC744 \uB2E4\uC838 \uC313\uC740 \uC131",
      fact2: "\uBC31\uC81C \uCD08\uAE30 \uB3C4\uC131\uC73C\uB85C \uBD04",
      extra: "\uD759\uC744 \uD55C \uCF1C\uC529 \uB2E4\uC838 \uC62C\uB9B0 \uD310\uCD95 \uAE30\uBC95",
      q: "\uD55C\uC131 \uBC31\uC81C\uC758 \uB3C4\uC131\uC73C\uB85C \uBCF4\uB294 \uD1A0\uC131\uC740?",
      a: "\uD48D\uB0A9 \uD1A0\uC131",
      badge: "\uC720\uBB3C",
      place: "\uC11C\uC6B8 \uC1A1\uD30C",
      when: "\uBC31\uC81C \uD55C\uC131\uAE30",
      epTitle: "\uC54C\uC5D0\uC11C \uD0DC\uC5B4\uB09C \uC655\uB4E4",
      picture: true,
      mod: {
        keepShield: 12
      },
      text: "\uB0A8\uC740 \uBCF4\uD638\uB9C9\uC774 \uB2E4\uC74C \uD134\uC5D0\uB3C4 \uB0A8\uB294\uB2E4 (12\uAE4C\uC9C0)"
    },
    {
      id: "H044",
      name: "\uBABD\uCD0C \uD1A0\uC131",
      en: "Mongchon earthen wall",
      ep: "KH08",
      type: "STAMP",
      year: 350,
      yearLabel: "4\uC138\uAE30",
      bonds: [
        "H032"
      ],
      fact: "\uD48D\uB0A9 \uD1A0\uC131 \uACC1\uC758 \uC131",
      fact2: "\uD55C\uC131 \uC2DC\uB300\uC758 \uB3C4\uC131 \uC77C\uBD80",
      extra: "\uC790\uC5F0 \uC5B8\uB355\uC744 \uC774\uC6A9\uD574 \uC313\uC74C",
      q: "\uD48D\uB0A9 \uD1A0\uC131\uACFC \uD568\uAED8 \uD55C\uC131\uC744 \uC774\uB8EC \uC131\uC740?",
      a: "\uBABD\uCD0C \uD1A0\uC131",
      badge: "\uC720\uBB3C",
      place: "\uC11C\uC6B8 \uC1A1\uD30C",
      when: "\uBC31\uC81C \uD55C\uC131\uAE30",
      epTitle: "\uBC14\uB2E4\uB97C \uAC74\uB10C \uCE7C",
      picture: true,
      mod: {
        firstLess: 1
      },
      text: "\uD134\uB9C8\uB2E4 \uCC98\uC74C \uB0B4\uB294 \uCE74\uB4DC\uC758 \uBE44\uC6A9\uC774 1 \uC904\uC5B4\uB4E0\uB2E4"
    },
    {
      id: "H055",
      name: "\uBB34\uB839\uC655\uB989",
      en: "Tomb of King Muryeong",
      ep: "KH10",
      type: "STAMP",
      year: 523,
      yearLabel: "523",
      bonds: [
        "P048",
        "H056",
        "H057",
        "H058"
      ],
      fact: "\uBCBD\uB3CC\uB85C \uC313\uC740 \uBB34\uB364",
      fact2: "1971\uB144 \uBC1C\uAD74",
      extra: "\uC911\uAD6D \uB0A8\uC870 \uC591\uC2DD\uC744 \uBC1B\uC544\uB4E4\uC784",
      q: "\uBB34\uB839\uC655\uB989\uC758 \uBB34\uB364 \uC591\uC2DD\uC740?",
      a: "\uBCBD\uB3CC\uBB34\uB364",
      badge: "\uC720\uBB3C",
      place: "\uACF5\uC8FC \uC1A1\uC0B0\uB9AC",
      when: "6\uC138\uAE30",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      mod: {
        flowPer: 2
      },
      text: "\uD750\uB984 1\uB9C8\uB2E4 +2 \uB300\uC2E0 +4"
    },
    {
      id: "H059",
      name: "\uACF5\uC0B0\uC131",
      en: "Gongsanseong fortress",
      ep: "KH10",
      type: "STAMP",
      year: 475,
      yearLabel: "475",
      bonds: [
        "P051",
        "P048"
      ],
      fact: "\uC6C5\uC9C4 \uC2DC\uB300\uC758 \uC655\uC131",
      fact2: "\uAE08\uAC15\uC744 \uB080 \uC0B0\uC131",
      extra: "\uBC31\uC81C\uC5ED\uC0AC\uC720\uC801\uC9C0\uAD6C\uC758 \uD558\uB098",
      q: "\uC6C5\uC9C4 \uC2DC\uAE30 \uBC31\uC81C \uC655\uC131\uC740?",
      a: "\uACF5\uC0B0\uC131",
      badge: "\uC720\uBB3C",
      place: "\uCDA9\uB0A8 \uACF5\uC8FC",
      when: "\uC6C5\uC9C4\uAE30",
      epTitle: "\uB2E4\uC2DC \uC77C\uC5B4\uC11C\uB294 \uBC31\uC81C",
      picture: true,
      mod: {
        flowHalf: 1
      },
      text: "\uD750\uB984\uC774 \uB04A\uACA8\uB3C4 0\uC774 \uB418\uC9C0 \uC54A\uACE0 \uC808\uBC18\uC774 \uB0A8\uB294\uB2E4"
    }
  ];

  // data/fun/enemies.json
  var enemies_default = {
    pyeongyang371: {
      title: "\uD3C9\uC591\uC131 \uC2F8\uC6C0",
      year: 371,
      side: "\uBC31\uC81C",
      lead: "P034",
      kind: "fight",
      ep: "KH08",
      fact: "\uADFC\uCD08\uACE0\uC655: 371\uB144 \uD3C9\uC591\uC131 \uC2F8\uC6C0",
      winText: "\uACE0\uAD6C\uB824\uAD70\uC774 \uBB3C\uB7EC\uB0AC\uB2E4",
      enemies: [
        {
          name: "\uACE0\uAD6C\uB824\uAD70",
          hp: 44,
          gate: 16,
          script: [
            {
              atk: 11
            },
            {
              atk: 16
            },
            {
              atk: 12,
              def: 6
            },
            {
              atk: 20
            }
          ]
        }
      ],
      rule: {
        id: "gate",
        name: "\uC131\uBB38",
        text: "\uC131\uBB38\uC744 \uBA3C\uC800 \uBD80\uC234\uC57C \uD569\uB2C8\uB2E4. \uC131\uBB38\uC774 \uBB34\uB108\uC9C0\uBA74 \uC0C1\uB300\uB294 \uADF8 \uD134\uC5D0 \uACF5\uACA9\uD558\uC9C0 \uBABB\uD569\uB2C8\uB2E4"
      },
      leadName: "\uADFC\uCD08\uACE0\uC655"
    },
    hanseongHold475: {
      title: "\uD55C\uC131\uC744 \uC9C0\uCF1C\uB77C",
      year: 475,
      side: "\uBC31\uC81C",
      lead: "P051",
      kind: "elite",
      ep: "KH09",
      fact: "\uBB38\uC8FC\uC655: \uC6C5\uC9C4\uC73C\uB85C \uB3C4\uC74D \uC62E\uAE40. \uB3C4\uB9BC: \uACE0\uAD6C\uB824\uAC00 \uBCF4\uB0C8\uB2E4\uACE0 \uD568(\uC804\uC2B9)",
      objective: {
        type: "hold",
        turns: 5
      },
      winText: "5\uD134\uC744 \uBC84\uD17C\uB2E4. \uC870\uC815\uC740 \uC6C5\uC9C4\uC73C\uB85C \uD5A5\uD55C\uB2E4",
      enemies: [
        {
          name: "\uACE0\uAD6C\uB824\uAD70",
          hp: 400,
          script: [
            {
              atk: 12
            },
            {
              atk: 7,
              hits: 2
            },
            {
              atk: 20
            },
            {
              atk: 10,
              hits: 2
            },
            {
              atk: 30
            }
          ]
        }
      ],
      rule: {
        id: "wall",
        name: "\uC131\uBCBD",
        text: "5\uD134\uC744 \uBC84\uD2F0\uBA74 \uC774\uAE41\uB2C8\uB2E4. \uB0A8\uC740 \uBCF4\uD638\uB9C9\uC758 \uC808\uBC18\uC774 \uB2E4\uC74C \uD134\uC5D0\uB3C4 \uB0A8\uC2B5\uB2C8\uB2E4"
      },
      leadName: "\uBB38\uC8FC\uC655"
    },
    hangang551: {
      title: "\uD55C\uAC15 \uC720\uC5ED\uC73C\uB85C",
      year: 551,
      side: "\uC2E0\uB77C",
      lead: "P056",
      kind: "fight",
      ep: "KH11",
      fact: "\uC9C4\uD765\uC655: \uD55C\uAC15 \uC720\uC5ED \uCC28\uC9C0. \uB2E8\uC591 \uC801\uC131\uBE44: \uACE0\uAD6C\uB824 \uB545\uC744 \uC5BB\uC740 \uAE30\uB150",
      winText: "\uD55C\uAC15 \uC720\uC5ED\uC73C\uB85C \uB098\uC544\uAC14\uB2E4",
      enemies: [
        {
          name: "\uACE0\uAD6C\uB824\uAD70 1\uC9C4",
          hp: 48,
          script: [
            {
              atk: 9
            },
            {
              atk: 6,
              hits: 2
            }
          ]
        },
        {
          name: "\uACE0\uAD6C\uB824\uAD70 2\uC9C4",
          hp: 66,
          script: [
            {
              buff: 2,
              def: 8
            },
            {
              atk: 13
            }
          ]
        },
        {
          name: "\uACE0\uAD6C\uB824\uAD70 3\uC9C4",
          hp: 48,
          script: [
            {
              atk: 7
            },
            {
              atk: 10
            }
          ]
        }
      ],
      rule: {
        id: "ferry",
        name: "\uB098\uB8E8",
        text: "\uD55C \uBD80\uB300\uB97C \uBB3C\uB9AC\uCE60 \uB54C\uB9C8\uB2E4 \uBCC4\uBE5B 1\uACFC \uCE74\uB4DC 1\uC7A5\uC744 \uC5BB\uC2B5\uB2C8\uB2E4"
      },
      leadName: "\uC9C4\uD765\uC655"
    },
    gwansan554: {
      title: "\uAD00\uC0B0\uC131 \uC2F8\uC6C0",
      year: 554,
      side: "\uC2E0\uB77C",
      lead: "P056",
      kind: "boss",
      ep: "KH10",
      fact: "\uC131\uC655: \uAD00\uC0B0\uC131\uC5D0\uC11C \uC804\uC0AC. \uC9C4\uD765\uC655: \uD55C\uAC15 \uC720\uC5ED \uCC28\uC9C0",
      winText: "\uBC31\uC81C\uAD70\uC774 \uBB3C\uB7EC\uB0AC\uB2E4",
      enemies: [
        {
          name: "\uBC31\uC81C\uAD70",
          hp: 270,
          script: [
            {
              atk: 16
            },
            {
              atk: 8,
              hits: 2
            },
            {
              def: 16,
              buff: 2
            },
            {
              atk: 22
            }
          ],
          phase2: {
            at: 140,
            shield: 25,
            name: "\uBC31\uC81C\uAD70 \uBCF8\uC9C4",
            script: [
              {
                atk: 22
              },
              {
                atk: 9,
                hits: 3
              },
              {
                atk: 18,
                def: 14
              }
            ]
          }
        }
      ],
      rule: {
        id: "ambush",
        name: "\uB9E4\uBCF5",
        text: "\uD750\uB984\uC774 4\uC5D0 \uC774\uB974\uBA74 \uC0C1\uB300\uC758 \uB2E4\uC74C \uD589\uB3D9\uC744 \uB9C9\uC2B5\uB2C8\uB2E4 (\uBCF8\uC9C4\uC774 \uB098\uC624\uBA74 \uD55C \uBC88 \uB354)"
      },
      leadName: "\uC9C4\uD765\uC655"
    }
  };

  // data/fun/rooms.json
  var rooms_default = [
    {
      id: "f1",
      type: "fight",
      enc: "pyeongyang371",
      year: 371,
      title: "\uD3C9\uC591\uC131 \uC2F8\uC6C0"
    },
    {
      id: "e1",
      type: "event",
      year: 384,
      title: "\uBD88\uAD50\uB97C \uBC1B\uC544\uB4E4\uC774\uB2E4"
    },
    {
      id: "f2",
      type: "elite",
      enc: "hanseongHold475",
      year: 475,
      title: "\uD55C\uC131\uC744 \uC9C0\uCF1C\uB77C"
    },
    {
      id: "r1",
      type: "rest",
      place: "\uACF5\uC0B0\uC131",
      scene: "rest_gongsan",
      title: "\uC27C\uD130 \xB7 \uACF5\uC0B0\uC131"
    },
    {
      id: "d1",
      type: "dig",
      year: 523,
      title: "\uBB34\uB839\uC655\uB989",
      scene: "dig_brick",
      offer: [
        "H056",
        "H057",
        "H058"
      ]
    },
    {
      id: "f3",
      type: "fight",
      enc: "hangang551",
      year: 551,
      title: "\uD55C\uAC15 \uC720\uC5ED\uC73C\uB85C"
    },
    {
      id: "r2",
      type: "rest",
      place: "\uD55C\uAC15 \uC9C4\uC601",
      scene: "rest_hangang",
      title: "\uC27C\uD130 \xB7 \uD55C\uAC15 \uC9C4\uC601"
    },
    {
      id: "f4",
      type: "boss",
      enc: "gwansan554",
      year: 554,
      title: "\uAD00\uC0B0\uC131 \uC2F8\uC6C0"
    }
  ];

  // data/fun/event.json
  var event_default = {
    id: "buddhism384",
    year: 384,
    title: "\uBD88\uAD50\uB97C \uBC1B\uC544\uB4E4\uC774\uB2E4",
    lead: "P038",
    fact: "\uCE68\uB958\uC655: 384\uB144 \uB9C8\uB77C\uB09C\uD0C0 \uB9DE\uC774. \uB9C8\uB77C\uB09C\uD0C0: \uB3D9\uC9C4\uC5D0\uC11C \uC628 \uC2B9\uB824",
    text: "\uBC14\uB2E4 \uAC74\uB108\uC628 \uC2B9\uB824\uB97C \uBC31\uC81C \uC655\uC774 \uB9DE\uC774\uD55C\uB2E4.",
    options: [
      {
        label: "\uC774\uC57C\uAE30\uB97C \uB4E3\uB294\uB2E4",
        result: "\uB9C8\uB77C\uB09C\uD0C0 \uCE74\uB4DC \uC5BB\uAE30 (\uCE68\uB958\uC655\uACFC \uC778\uC5F0)",
        do: "card"
      },
      {
        label: "\uAE00\uC790\uB97C \uC775\uD78C\uB2E4",
        result: "\uCE74\uB4DC 1\uC7A5 \uC775\uD788\uAE30",
        do: "improve"
      },
      {
        label: "\uC9D0\uC744 \uB0B4\uB824\uB193\uB294\uB2E4",
        result: "\uB371\uC5D0\uC11C \uCE74\uB4DC 1\uC7A5 \uBE7C\uAE30",
        do: "remove"
      }
    ]
  };

  // assets/img/cards/credits.json
  var credits_default = {
    credits: {
      P018: {
        kind: "illustration"
      },
      P019: {
        kind: "illustration"
      },
      P020: {
        kind: "illustration"
      },
      P021: {
        kind: "illustration"
      },
      P022: {
        kind: "illustration"
      },
      P023: {
        kind: "illustration"
      },
      R016: {
        kind: "photo",
        file: "\uC0BC\uAD6D\uC0AC\uAE30 (\uAD6D\uBCF4 \uC81C322-2\uD638) 03.jpg",
        licence: "CC BY-SA 4.0",
        author: "\uBB38\uD654\uC7AC\uCCAD"
      },
      R017: {
        kind: "illustration"
      },
      P026: {
        kind: "illustration"
      },
      P027: {
        kind: "illustration"
      },
      P028: {
        kind: "illustration"
      },
      P029: {
        kind: "illustration"
      },
      P030: {
        kind: "illustration"
      },
      P031: {
        kind: "illustration"
      },
      P034: {
        kind: "illustration"
      },
      P035: {
        kind: "illustration"
      },
      P036: {
        kind: "illustration"
      },
      P037: {
        kind: "illustration"
      },
      P038: {
        kind: "illustration"
      },
      H043: {
        kind: "photo",
        file: "Chiljido Seven-Branched Sword (30110353701).jpg",
        licence: "CC0",
        author: "Gary Todd"
      },
      R022: {
        kind: "illustration"
      },
      R023: {
        kind: "illustration"
      },
      U001: {
        kind: "illustration"
      },
      P041: {
        kind: "illustration"
      },
      P042: {
        kind: "illustration"
      },
      P043: {
        kind: "illustration"
      },
      P044: {
        kind: "illustration"
      },
      P045: {
        kind: "illustration"
      },
      H050: {
        kind: "photo",
        file: 'Bronze Bowl with Inscription of "Ho-u" from Gyeongju, Korea.jpg',
        licence: "CC BY-SA 3.0",
        author: "Eggmoon"
      },
      P048: {
        kind: "illustration"
      },
      P049: {
        kind: "illustration"
      },
      P050: {
        kind: "illustration"
      },
      P051: {
        kind: "illustration"
      },
      H056: {
        kind: "photo",
        file: "\uBB34\uB839\uC655\uB989 \uC9C0\uC11D 02.jpg",
        licence: "KOGL Type 1",
        author: "\uAD6D\uB9BD\uC911\uC559\uBC15\uBB3C\uAD00"
      },
      H057: {
        kind: "photo",
        file: "\uBB34\uB839\uC655\uB989 \uC11D\uC218.jpg",
        licence: "KOGL Type 1",
        author: "\uAD6D\uB9BD\uC911\uC559\uBC15\uBB3C\uAD00"
      },
      H058: {
        kind: "photo",
        file: "Korea-Baekje-Muryeong-crown155.jpg",
        licence: "Public domain",
        author: "Good friend100"
      },
      P054: {
        kind: "illustration"
      },
      P055: {
        kind: "illustration"
      },
      P056: {
        kind: "illustration"
      },
      P057: {
        kind: "illustration"
      },
      P058: {
        kind: "illustration"
      },
      P059: {
        kind: "illustration"
      },
      P062: {
        kind: "illustration"
      },
      P063: {
        kind: "illustration"
      },
      P064: {
        kind: "illustration"
      },
      H031: {
        kind: "photo",
        file: "Tomb Two of Seoul Seokchon-dong Gobungun.JPG",
        licence: "CC0",
        author: "Saigen Jiro"
      },
      H032: {
        kind: "photo",
        file: "Pungnap Toseong.jpg",
        licence: "CC BY-SA 3.0",
        author: "Straitgate"
      },
      H037: {
        kind: "illustration"
      },
      H038: {
        kind: "illustration"
      },
      H044: {
        kind: "photo",
        file: "\uBABD\uCD0C\uD1A0\uC131.jpg",
        licence: "CC BY-SA 4.0",
        author: "Hahyejin"
      },
      H049: {
        kind: "photo",
        file: "20230605 Stela for Gwanggaeto.jpg",
        licence: "CC BY-SA 4.0",
        author: "Yumeto"
      },
      H051: {
        kind: "photo",
        file: "Chungju Goguryeo Stele.JPG",
        licence: "CC BY-SA 3.0",
        author: "Lawinc82"
      },
      H055: {
        kind: "illustration"
      },
      H059: {
        kind: "photo",
        file: "Pavilion in Gongsanseong Fortress.jpg",
        licence: "CC0",
        author: "Bernard Gagnon"
      },
      H061: {
        kind: "photo",
        file: "\uBD81\uD55C\uC0B0 \uC2E0\uB77C \uC9C4\uD765\uC655 \uC21C\uC218\uBE44.jpg",
        licence: "KOGL Type 1",
        author: "\uAD6D\uB9BD\uC911\uC559\uBC15\uBB3C\uAD00"
      },
      H062: {
        kind: "photo",
        file: "Danyang Jeokseongbi 01.JPG",
        licence: "CC BY-SA 3.0",
        author: "Lawinc82"
      },
      H063: {
        kind: "photo",
        file: "\uC6B8\uC9C4\uBD09\uD3C9\uC2E0\uB77C\uBE441.jpg",
        licence: "CC BY-SA 4.0",
        author: "Mansegmj"
      },
      H067: {
        kind: "photo",
        file: "\uAE40\uD574 \uB300\uC131\uB3D9 \uACE0\uBD84\uAD70Ancient Tombs in Daeseong-dong, Gimhae 02.JPG",
        licence: "CC BY-SA 4.0",
        author: "HappyMidnight"
      },
      H068: {
        kind: "photo",
        file: "\uACE0\uB839 \uC9C0\uC0B0\uB3D9 \uACE0\uBD84\uAD70 (2).jpg",
        licence: "CC BY-SA 4.0",
        author: "\uAD6D\uAC00\uC720\uC0B0\uCCAD"
      },
      R031: {
        kind: "illustration"
      },
      H070: {
        kind: "illustration"
      },
      H071: {
        kind: "illustration"
      }
    },
    missing: [
      "H069"
    ]
  };

  // core/game.js
  var game_exports = {};
  __export(game_exports, {
    __rules: () => __rules,
    answerQuiz: () => answerQuiz,
    canImprove: () => canImprove,
    cardOffer: () => cardOffer,
    chooseEvent: () => chooseEvent,
    dig: () => dig,
    easeFor: () => easeFor,
    finishFight: () => finishFight,
    leaveRest: () => leaveRest,
    makeCtx: () => makeCtx,
    matesOf: () => matesOf,
    newRun: () => newRun,
    next: () => next,
    restHeal: () => restHeal,
    restImprove: () => restImprove,
    room: () => room,
    startFight: () => startFight,
    takeCard: () => takeCard,
    takeStamp: () => takeStamp
  });

  // core/rules.js
  var rules_exports = {};
  __export(rules_exports, {
    addOf: () => addOf,
    alive: () => alive,
    bondDmg: () => bondDmg,
    canPlay: () => canPlay,
    clone: () => clone,
    cost: () => cost,
    drawCards: () => drawCards,
    endTurn: () => endTurn,
    flowAfter: () => flowAfter,
    flowPer: () => flowPer,
    incoming: () => incoming,
    intentOf: () => intentOf,
    mod: () => mod,
    mulberry32: () => mulberry32,
    newFight: () => newFight,
    partner: () => partner,
    play: () => play,
    rngOf: () => rngOf,
    shuffle: () => shuffle,
    upPlus: () => upPlus
  });
  function mulberry32(seed) {
    const h2 = { rs: seed | 0 };
    return rngOf(h2);
  }
  function rngOf(holder) {
    return () => {
      holder.rs = holder.rs + 1831565813 | 0;
      let t = Math.imul(holder.rs ^ holder.rs >>> 15, 1 | holder.rs);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  var def = (S, c) => S.ctx.cards[c.id];
  var alive = (S) => S.enemies.filter((e) => e.hp > 0);
  var upPlus = (T, d) => T.up[(d.fx[0] || {}).op] || 0;
  var mod = (S, k2) => [...S.stamps.map((id) => S.ctx.stamps[id]), ...S.displays.map((c) => def(S, c))].reduce((s, d) => s + (d.mod && d.mod[k2] || 0), 0);
  var flowPer = (S) => S.ctx.T.flow.per + mod(S, "flowPer");
  var bondDmg = (S) => S.ctx.T.bond.dmg + S.p.bondUp + mod(S, "bondPlus");
  function newFight(ctx2, deck, stamps, enc, hp, rnd, opts = {}) {
    const S = {
      ctx: ctx2,
      turn: 0,
      over: null,
      sim: false,
      noFlow: false,
      bonds: opts.bonds !== false,
      rule: enc.rule ? enc.rule.id : null,
      p: { hp, maxHp: ctx2.T.player.hp, shield: 0, energy: 0, nextEnergy: 0, nextShield: 0, flow: 0, lastYear: null, bondUp: 0, lowered: 0, count: 0, played: [], simDraws: 0 },
      draw: shuffle(deck.map((c) => ({ id: c.id, up: !!c.up })), rnd),
      hand: [],
      discard: [],
      exile: [],
      displays: [],
      stamps: [...stamps],
      reshuffled: false,
      enemies: enc.enemies.map((e) => ({ ...e, maxHp: e.hp, gate0: e.gate || 0, gate: e.gate || 0, shield: 0, low: 0, str: 0, si: 0, stun: false, phased: false })),
      objective: enc.objective || { type: "rout" },
      ambush: enc.rule && enc.rule.id === "ambush",
      ev: [],
      stats: { flowMax: 0, bonds: 0, cards: 0, resets: 0, bigHit: 0, dmg: 0 }
    };
    startTurn(S, rnd);
    return S;
  }
  function clone(S) {
    return {
      ...S,
      p: { ...S.p, played: [...S.p.played] },
      draw: [...S.draw],
      hand: [...S.hand],
      discard: [...S.discard],
      exile: [...S.exile],
      displays: [...S.displays],
      enemies: S.enemies.map((e) => ({ ...e })),
      ev: [],
      stats: { ...S.stats }
    };
  }
  function drawCards(S, n, rnd) {
    if (S.sim) {
      S.p.simDraws += n;
      return;
    }
    for (let i = 0; i < n; i++) {
      if (S.hand.length >= S.ctx.T.player.handMax) return;
      if (!S.draw.length) {
        if (S.reshuffled || !S.discard.length) return;
        S.draw = shuffle(S.discard, rnd);
        S.discard = [];
        S.reshuffled = true;
      }
      S.hand.push(S.draw.pop());
    }
  }
  function checkEnd(S) {
    if (S.over) return;
    if (S.p.hp <= 0) S.over = "lose";
    else if (!alive(S).length) S.over = "win";
  }
  function hurt(S, e, n, rnd) {
    if (e.hp <= 0 || n <= 0) return;
    S.stats.dmg += n;
    S.stats.bigHit = Math.max(S.stats.bigHit, n);
    if (e.gate > 0) {
      const g2 = Math.min(e.gate, n);
      e.gate -= g2;
      n -= g2;
      if (e.gate === 0) {
        e.stun = true;
        S.ev.push({ gate: S.enemies.indexOf(e) });
      }
    }
    const b = Math.min(e.shield, n);
    e.shield -= b;
    e.hp -= n - b;
    if (e.phase2 && !e.phased && e.hp > 0 && e.hp <= e.phase2.at) {
      e.phased = true;
      e.script = e.phase2.script;
      e.si = 0;
      e.shield += e.phase2.shield || 0;
      e.name2 = e.phase2.name;
      e.stun = false;
      if (S.rule === "ambush") S.ambush = true;
    }
    if (e.hp <= 0 && S.rule === "ferry" && alive(S).length) {
      S.p.energy += 1;
      drawCards(S, 1, rnd);
      S.ev.push({ ferry: 1 });
    }
  }
  function setFlow(S, n) {
    S.p.flow = Math.min(n, S.ctx.T.flow.cap);
    S.stats.flowMax = Math.max(S.stats.flowMax, S.p.flow);
    if (S.ambush && S.p.flow >= S.ctx.T.flow.cap) {
      const e = alive(S)[0];
      if (e && !e.stun) {
        e.stun = true;
        S.ambush = false;
        S.ev.push({ ambush: S.enemies.indexOf(e) });
      }
    }
  }
  var lower = (S, e, n) => {
    e.low += n;
    S.p.lowered += n;
  };
  function apply(S, d, tgtI, add3, rnd) {
    const tgt = () => S.enemies[tgtI] && S.enemies[tgtI].hp > 0 ? S.enemies[tgtI] : alive(S)[0];
    d.fx.forEach((o, k2) => {
      const n = (o.n || 0) + (k2 === 0 ? add3 : 0), t = tgt();
      switch (o.op) {
        case "dmg":
          if (t) hurt(S, t, n, rnd);
          break;
        case "dmgAll": {
          const x = d.fx.find((q) => q.op === "perDisplay");
          for (const e of alive(S)) hurt(S, e, n + (x ? x.n * S.displays.length : 0), rnd);
          break;
        }
        case "perDisplay":
          break;
        case "again":
          if (S.p.flow >= o.ge && t) hurt(S, t, d.fx[0].n + add3, rnd);
          break;
        case "perFlow":
          if (t) hurt(S, t, n * S.p.flow, rnd);
          break;
        case "shield":
          S.p.shield += n;
          break;
        case "lower":
          if (t) lower(S, t, n);
          break;
        case "lowerAll":
          for (const e of alive(S)) lower(S, e, n);
          break;
        case "strikeBack":
          if (t) hurt(S, t, S.p.lowered * o.n, rnd);
          break;
        case "draw":
          drawCards(S, n, rnd);
          break;
        case "flowAdd":
          if (!S.noFlow) setFlow(S, S.p.flow + n);
          break;
        case "bondUp":
          S.p.bondUp += o.n;
          break;
        case "nextShield":
          S.p.nextShield += o.n;
          break;
        case "nextEnergy":
          S.p.nextEnergy += o.n;
          break;
        default:
          throw new Error("unknown effect " + o.op);
      }
    });
  }
  function intentOf(e) {
    const it = e.script[e.si % e.script.length], hits = it.hits || 1;
    if (e.stun) return { stun: true, atk: 0, raw: 0, hits: 1, per: 0, def: 0, buff: 0 };
    const per = it.atk ? Math.max(0, it.atk + e.str - e.low) : 0;
    return { atk: per * hits, per, hits, raw: it.atk ? (it.atk + e.str) * hits : 0, rawPer: it.atk ? it.atk + e.str : 0, def: it.def || 0, buff: it.buff || 0 };
  }
  var incoming = (S) => alive(S).reduce((s, e) => s + intentOf(e).atk, 0);
  function startTurn(S, rnd) {
    const p = S.p, T = S.ctx.T;
    S.turn += 1;
    S.reshuffled = false;
    const keep = S.turn === 1 ? 0 : S.rule === "wall" ? Math.floor(p.shield / 2) : 0;
    p.shield = Math.max(keep, Math.min(p.shield, mod(S, "keepShield"))) + p.nextShield + mod(S, "shieldStart");
    p.nextShield = 0;
    p.energy = T.player.energy + p.nextEnergy;
    p.nextEnergy = 0;
    p.lowered = 0;
    p.count = 0;
    p.played = [];
    const f = mod(S, "flowStart");
    if (f) setFlow(S, p.flow + f);
    drawCards(S, T.player.draw + mod(S, "drawStart"), rnd);
  }
  function cost(S, c) {
    const d = def(S, c);
    let n = d.cost;
    if (d.type === "DISPLAY" && c.up) n -= 1;
    if (S.p.count === 0) n -= mod(S, "firstLess");
    return Math.max(0, n);
  }
  var canPlay = (S, i) => !S.over && !!S.hand[i] && cost(S, S.hand[i]) <= S.p.energy;
  function partner(S, d) {
    return S.bonds ? [...S.p.played, ...S.displays.map((c) => c.id), ...S.stamps].find((id) => id !== d.id && d.bonds.includes(id)) || null : null;
  }
  function flowAfter(S, d) {
    const p = S.p;
    if (!d.flow || S.noFlow) return { flow: p.flow, change: "none" };
    if (p.lastYear === null) return { flow: p.flow, change: "start" };
    if (d.year >= p.lastYear) return { flow: Math.min(p.flow + 1, S.ctx.T.flow.cap), change: "up" };
    return { flow: mod(S, "flowHalf") ? Math.floor(p.flow / 2) : 0, change: p.flow > 0 ? "break" : "back" };
  }
  var addOf = (S, c, flow) => {
    const d = def(S, c), m = d.fx ? d.fx[0].op : "";
    const f = d.flow && !S.noFlow && ["dmg", "dmgAll", "shield"].includes(m) ? flow * flowPer(S) : 0;
    return f + (c.up ? upPlus(S.ctx.T, d) : 0);
  };
  function play(S, i, target, rnd, slot = 0) {
    if (!canPlay(S, i)) throw new Error("card cannot be played");
    const p = S.p, c = S.hand[i], d = def(S, c);
    S.ev = [];
    p.energy -= cost(S, c);
    p.count += 1;
    S.hand.splice(i, 1);
    S.stats.cards += 1;
    const fa = flowAfter(S, d);
    if (fa.change === "break") S.stats.resets += 1;
    if (fa.change !== "none") {
      p.lastYear = d.year;
      if (fa.change === "up") setFlow(S, fa.flow);
      else p.flow = fa.flow;
    }
    const mate = partner(S, d);
    if (d.type === "DISPLAY") {
      if (S.displays.length >= S.ctx.T.player.displaySlots) S.discard.push(S.displays.splice(slot, 1)[0]);
      S.displays.push(c);
    } else {
      apply(S, d, target, addOf(S, c, p.flow), rnd);
      (d.exile ? S.exile : S.discard).push(c);
    }
    if (mate) {
      const n = bondDmg(S), hits = 1 + mod(S, "bondTwice");
      S.stats.bonds += 1;
      S.ev.push({ bond: mate, n, hits, pre: S.enemies.map((e) => Math.max(0, e.hp) + e.shield + e.gate), at: target });
      for (let k2 = 0; k2 < hits; k2++) {
        const e = S.enemies[target] && S.enemies[target].hp > 0 ? S.enemies[target] : alive(S)[0];
        if (e) hurt(S, e, n, rnd);
      }
    }
    p.played.push(c.id);
    checkEnd(S);
  }
  function endTurn(S, rnd) {
    if (S.over) return;
    S.ev = [];
    S.discard.push(...S.hand);
    S.hand = [];
    for (const e of alive(S)) {
      const it = intentOf(e);
      e.shield = 0;
      e.low = 0;
      if (it.stun) {
        e.stun = false;
        continue;
      }
      const b = Math.min(S.p.shield, it.atk);
      S.p.shield -= b;
      S.p.hp -= it.atk - b;
      e.shield += it.def;
      e.str += it.buff;
      e.si += 1;
    }
    checkEnd(S);
    if (S.over) return;
    if (S.objective.type === "hold" && S.turn >= S.objective.turns) {
      S.over = "win";
      return;
    }
    startTurn(S, rnd);
  }

  // core/game.js
  var __rules = { rngOf };
  function makeCtx({ tuning, cards, stamps, enemies, rooms, event }) {
    return { T: tuning, cards: Object.fromEntries(cards.map((c) => [c.id, c])), stamps: Object.fromEntries(stamps.map((s) => [s.id, s])), list: cards, stampList: stamps, enc: enemies, rooms, event };
  }
  var mark = (R, id, s) => {
    if ((R.dex[id] || 0) < s) R.dex[id] = s;
  };
  var need = (R, p) => {
    if (R.phase !== p) throw new Error(`not possible in phase ${R.phase}`);
  };
  var HIST = (c) => c.type !== "BASIC";
  var room = (ctx2, R) => ctx2.rooms[R.at];
  function newRun(ctx2, seed, { first = false, teach = first } = {}) {
    const R = { v: 2, seed, rs: seed | 0, first, teach, deck: [], stamps: [], hp: ctx2.T.player.hp, at: -1, path: [], phase: "road", room: null, dex: {}, stats: { fights: 0, turns: 0, flowMax: 0, bonds: 0, cards: 0, bigHit: 0 }, log: [] };
    for (const c of ctx2.list) for (let i = 0; i < (c.copies || 0); i++) R.deck.push({ id: c.id, up: false });
    for (const id of ctx2.T.start) {
      R.deck.push({ id, up: false });
      mark(R, id, 2);
    }
    return R;
  }
  function next(ctx2, R) {
    need(R, "road");
    R.at += 1;
    const n = room(ctx2, R);
    R.path.push(n.id);
    R.phase = n.type === "elite" || n.type === "boss" ? "fight" : n.type;
    R.room = { type: n.type, enc: n.enc || null, rs0: R.rs, done: false };
    if (n.enc) mark(R, ctx2.enc[n.enc].lead, 1);
    if (n.type === "dig") {
      R.room.offer = n.offer.filter((id) => !R.deck.some((c) => c.id === id));
      R.room.offer.forEach((id) => mark(R, id, 1));
    }
  }
  var toRoad = (R) => {
    R.phase = "road";
    R.room = null;
  };
  function startFight(ctx2, R) {
    need(R, "fight");
    R.rs = R.room.rs0;
    return newFight(ctx2, R.deck, R.stamps, easeFor(ctx2, R), R.hp, rngOf(R), { bonds: !(R.teach && R.at === 0) });
  }
  function easeFor(ctx2, R) {
    const e = ctx2.enc[R.room.enc];
    if (!R.first) return e;
    const s = (l) => l.map((a) => a.atk ? { ...a, atk: Math.round(a.atk * ctx2.T.firstEase) } : a);
    return { ...e, enemies: e.enemies.map((x) => ({ ...x, script: s(x.script), ...x.phase2 ? { phase2: { ...x.phase2, script: s(x.phase2.script) } } : {} })) };
  }
  var matesOf = (ctx2, R, id) => {
    const d = ctx2.cards[id] || ctx2.stamps[id];
    return d.bonds.filter((b) => R.deck.some((c) => c.id === b) || R.stamps.includes(b));
  };
  function cardOffer(ctx2, R, rnd, n = ctx2.T.reward.choices) {
    const have = new Set(R.deck.map((c) => c.id)), late = R.at >= 5;
    if (R.at === 0 && R.teach) return ctx2.T.first.filter((id) => !have.has(id)).slice(0, n);
    const pool = ctx2.list.filter((c) => HIST(c) && !have.has(c.id) && !(c.type === "DISPLAY" && ctx2.rooms.some((r) => (r.offer || []).includes(c.id)))), out = [];
    const take = (l) => {
      const w = l.map((c2) => late && c2.cost >= 2 ? 2 : 1);
      let r = rnd() * w.reduce((a, b) => a + b, 0), i = 0;
      while (r >= w[i]) {
        r -= w[i];
        i++;
      }
      const c = l[i];
      out.push(c.id);
      pool.splice(pool.indexOf(c), 1);
    };
    const linked = pool.filter((c) => matesOf(ctx2, R, c.id).length);
    if (linked.length) take(linked);
    while (out.length < n && pool.length) take(pool);
    return out;
  }
  function finishFight(ctx2, R, S) {
    need(R, "fight");
    if (!S.over) throw new Error("the fight is not over");
    const n = room(ctx2, R), rnd = rngOf(R), s = R.stats;
    s.fights += 1;
    s.turns += S.turn;
    s.bonds += S.stats.bonds;
    s.cards += S.stats.cards;
    s.flowMax = Math.max(s.flowMax, S.stats.flowMax);
    s.bigHit = Math.max(s.bigHit, S.stats.bigHit);
    R.log.push({ enc: n.enc, turns: S.turn, dmg: S.stats.dmg, big: S.stats.bigHit, hp0: R.hp, hp1: Math.max(0, S.p.hp), won: S.over === "win" });
    if (S.over === "lose") {
      R.hp = 0;
      R.phase = "lost";
      return;
    }
    R.hp = S.p.hp;
    if (n.type === "boss") {
      for (const c of R.deck) if (HIST(ctx2.cards[c.id])) mark(R, c.id, 3);
      for (const id of R.stamps) mark(R, id, 3);
      R.phase = "won";
      return;
    }
    const st = ctx2.stampList.map((x) => x.id).filter((id) => !R.stamps.includes(id)), so = [];
    while (so.length < ctx2.T.reward.stamps && st.length) so.push(st.splice(Math.floor(rnd() * st.length), 1)[0]);
    R.phase = "reward";
    R.room = { type: "reward", enc: n.enc, cards: cardOffer(ctx2, R, rnd), stamps: so, cardDone: false, stampDone: false };
    for (const id of [...R.room.cards, ...so]) mark(R, id, 1);
  }
  function takeStamp(ctx2, R, id) {
    need(R, "reward");
    if (R.room.stampDone || !R.room.stamps.includes(id)) throw new Error("not offered");
    R.stamps.push(id);
    mark(R, id, 2);
    R.room.stampDone = true;
    if (R.room.cardDone) toRoad(R);
  }
  var add = (R, id) => {
    R.deck.push({ id, up: false });
    mark(R, id, 2);
  };
  function takeCard(ctx2, R, id) {
    need(R, "reward");
    if (R.room.cardDone) throw new Error("already chosen");
    if (id !== null) {
      if (!R.room.cards.includes(id)) throw new Error("not offered");
      add(R, id);
    }
    R.room.cardDone = true;
    if (R.room.stampDone) toRoad(R);
  }
  function dig(ctx2, R, id) {
    need(R, "dig");
    if (!R.room.offer.includes(id)) throw new Error("not offered");
    add(R, id);
    toRoad(R);
  }
  var canImprove = (ctx2, c) => !c.up;
  function improve(ctx2, R, i) {
    const c = R.deck[i];
    if (!c || c.up) throw new Error("card cannot be improved");
    c.up = true;
    if (HIST(ctx2.cards[c.id])) mark(R, c.id, 3);
  }
  function restHeal(ctx2, R) {
    need(R, "rest");
    if (R.room.done) throw new Error("done");
    const b = R.hp;
    R.hp = Math.min(ctx2.T.player.hp, R.hp + ctx2.T.rest.heal);
    R.room.healed = R.hp - b;
    R.room.done = true;
  }
  function restImprove(ctx2, R, i, quiz) {
    need(R, "rest");
    if (R.room.done) throw new Error("done");
    improve(ctx2, R, i);
    R.room.done = true;
    R.room.improved = R.deck[i].id;
    const d = ctx2.cards[R.deck[i].id], rnd = rngOf(R);
    if (quiz && d.q) {
      const wrong = [...new Set(ctx2.list.filter((c) => c.a && c.a !== d.a && c.id[0] === d.id[0]).map((c) => c.a))], o = [d.a];
      while (o.length < 3 && wrong.length) o.push(wrong.splice(Math.floor(rnd() * wrong.length), 1)[0]);
      for (let k2 = o.length - 1; k2 > 0; k2--) {
        const j = Math.floor(rnd() * (k2 + 1));
        [o[k2], o[j]] = [o[j], o[k2]];
      }
      R.room.quiz = { id: d.id, q: d.q, options: o, answer: o.indexOf(d.a), picked: null };
    }
  }
  function answerQuiz(ctx2, R, k2) {
    const q = R.room.quiz;
    if (!q || q.picked !== null) throw new Error("no open question");
    q.picked = k2;
    if (k2 === q.answer) {
      const b = R.hp;
      R.hp = Math.min(ctx2.T.player.hp, R.hp + ctx2.T.rest.quiz);
      q.bonus = R.hp - b;
    }
    return k2 === q.answer;
  }
  function leaveRest(R) {
    need(R, "rest");
    if (!R.room.done) throw new Error("rest or improve first");
    toRoad(R);
  }
  function chooseEvent(ctx2, R, k2, i) {
    need(R, "event");
    const o = ctx2.event.options[k2];
    if (!o) throw new Error("no such option");
    if (o.do === "card") {
      if (!R.deck.some((c) => c.id === "P037")) add(R, "P037");
      else R.hp = Math.min(ctx2.T.player.hp, R.hp + 10);
    } else if (o.do === "improve") improve(ctx2, R, i);
    else if (o.do === "remove") {
      if (!R.deck[i]) throw new Error("no such card");
      R.deck.splice(i, 1);
    }
    toRoad(R);
  }

  // app/data.js
  var ctx = makeCtx({ tuning: tuning_default, cards: cards_default, stamps: stamps_default, enemies: enemies_default, rooms: rooms_default, event: event_default });
  var CREDITS = credits_default;
  var NAMES = Object.fromEntries([...cards_default, ...stamps_default].map((c) => [c.id, c.name]));
  var def2 = (id) => ctx.cards[id] || ctx.stamps[id];
  var hasPic = (id) => !!credits_default.credits[id];
  var VERSION = "0.5.0";

  // app/save.js
  var KEY = "khexpedition.funtest.v1";
  var host = () => typeof window !== "undefined" && window.khHost ? window.khHost : null;
  var blank = () => ({ v: 1, settings: { volume: 0.6, sound: true, music: 0.5, bgm: true, quiz: true, fast: false, hints: true }, dex: {}, hints: {}, stats: { runs: 0, wins: 0, bestFlow: 0 }, history: [], run: null });
  function loadSave() {
    let txt = null;
    try {
      txt = host() ? host().load() : localStorage.getItem(KEY);
    } catch (_) {
    }
    try {
      const s = txt ? JSON.parse(txt) : null;
      if (s && s.v === 1) return { ...blank(), ...s, settings: { ...blank().settings, ...s.settings } };
    } catch (_) {
    }
    return blank();
  }
  function writeSave(s) {
    const txt = JSON.stringify(s);
    try {
      if (host()) host().save(txt);
      else localStorage.setItem(KEY, txt);
    } catch (_) {
    }
  }

  // app/audio.js
  var ac = null;
  var master = null;
  var sound = { volume: 0.6, on: true };
  function ctxA() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      master = ac.createGain();
      master.connect(ac.destination);
    }
    if (ac.state === "suspended" && !hiddenNow) ac.resume();
    master.gain.value = sound.on ? sound.volume : 0;
    return ac;
  }
  function tone(f, t, d, type = "sine", g2 = 0.25, slide = 0) {
    const a = ctxA();
    if (!a) return;
    const o = a.createOscillator(), v = a.createGain(), s = a.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f, s);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), s + d);
    v.gain.setValueAtTime(1e-4, s);
    v.gain.exponentialRampToValueAtTime(g2, s + 0.012);
    v.gain.exponentialRampToValueAtTime(1e-4, s + d);
    o.connect(v);
    v.connect(master);
    o.start(s);
    o.stop(s + d + 0.02);
  }
  function noise(t, d, g2 = 0.3, hp = 400, lp = 6e3) {
    const a = ctxA();
    if (!a) return;
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const src = a.createBufferSource(), v = a.createGain(), f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter();
    f1.type = "highpass";
    f1.frequency.value = hp;
    f2.type = "lowpass";
    f2.frequency.value = lp;
    v.gain.value = g2;
    src.buffer = b;
    src.connect(f1);
    f1.connect(f2);
    f2.connect(v);
    v.connect(master);
    src.start(a.currentTime + t);
  }
  var PENTA = [293.7, 349.2, 392, 440, 523.3, 587.3, 698.5];
  var sfx = {
    click: () => tone(660, 0, 0.05, "triangle", 0.12),
    select: () => {
      tone(520, 0, 0.06, "triangle", 0.14);
    },
    deny: () => {
      tone(160, 0, 0.12, "square", 0.1, -40);
    },
    play: () => noise(0, 0.12, 0.18, 1500, 9e3),
    hit: (n = 8) => {
      const g2 = Math.min(0.6, 0.22 + n / 60);
      noise(0, 0.16 + n / 200, g2, 80, 2500);
      tone(110 - Math.min(50, n), 0, 0.22, "sine", g2, -40);
    },
    block: () => {
      tone(880, 0, 0.09, "triangle", 0.2);
      tone(1320, 0.02, 0.12, "sine", 0.12);
    },
    shield: () => {
      tone(587, 0, 0.12, "triangle", 0.16);
      tone(880, 0.05, 0.16, "sine", 0.1);
    },
    parley: () => {
      tone(392, 0, 0.18, "sine", 0.14);
      tone(494, 0.06, 0.2, "sine", 0.12);
    },
    flow: (k2 = 1) => {
      tone(PENTA[Math.min(6, k2)], 0, 0.22, "triangle", 0.2);
      tone(PENTA[Math.min(6, k2)] * 2, 0.03, 0.3, "sine", 0.1);
    },
    flowBreak: () => {
      tone(330, 0, 0.3, "sawtooth", 0.12, -200);
      noise(0, 0.2, 0.12, 200, 1500);
    },
    bond: () => {
      tone(659, 0, 0.14, "sine", 0.16);
      tone(988, 0.09, 0.26, "sine", 0.16);
    },
    meter: () => {
      tone(784, 0, 0.1, "triangle", 0.16);
      tone(1046, 0.08, 0.2, "triangle", 0.16);
    },
    foe: (n = 10) => {
      noise(0, 0.25, Math.min(0.7, 0.3 + n / 50), 60, 1800);
      tone(70, 0, 0.3, "sine", 0.5, -30);
    },
    turn: () => {
      tone(196, 0, 0.25, "sine", 0.16);
    },
    win: () => {
      [392, 494, 587, 784].forEach((f, i) => tone(f, i * 0.11, 0.4, "triangle", 0.2));
    },
    lose: () => {
      [330, 262, 196, 147].forEach((f, i) => tone(f, i * 0.18, 0.5, "sine", 0.2));
    },
    boss: () => {
      tone(55, 0, 1.4, "sawtooth", 0.28, -10);
      noise(0, 1, 0.25, 40, 500);
      tone(110, 0.5, 0.9, "sine", 0.3);
    },
    coin: () => {
      tone(1175, 0, 0.07, "square", 0.08);
      tone(1568, 0.06, 0.14, "square", 0.08);
    },
    reward: () => {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.25, "triangle", 0.16));
    },
    right: () => {
      tone(659, 0, 0.12, "triangle", 0.18);
      tone(880, 0.1, 0.24, "triangle", 0.18);
    },
    wrong: () => {
      tone(233, 0, 0.3, "triangle", 0.16, -30);
    },
    step: () => noise(0, 0.08, 0.14, 300, 2500)
  };
  Object.assign(sfx, {
    swish: () => {
      noise(0, 0.16, 0.22, 900, 7e3);
      tone(900, 0, 0.12, "sine", 0.05, -500);
    },
    thud: () => {
      tone(90, 0, 0.26, "sine", 0.5, -40);
      noise(0, 0.1, 0.25, 60, 600);
    },
    chime: () => {
      [1318.5, 1760, 2637].forEach((f, i) => tone(f, i * 0.07, 0.9, "sine", 0.09));
    },
    hooves: () => {
      for (let i = 0; i < 6; i++) {
        tone(110 + i % 2 * 30, i * 0.06, 0.07, "sine", 0.3, -30);
        noise(i * 0.06, 0.05, 0.14, 100, 900);
      }
    },
    paper: () => {
      noise(0, 0.22, 0.14, 2500, 9e3);
      noise(0.08, 0.12, 0.1, 3500, 1e4);
    },
    brush: () => {
      noise(0, 0.42, 0.13, 500, 3200);
    },
    stamp: () => {
      tone(70, 0, 0.3, "sine", 0.55, -30);
      noise(0, 0.07, 0.3, 200, 2e3);
    },
    wave: () => {
      noise(0, 0.9, 0.22, 200, 2400);
    },
    drum: () => {
      tone(82, 0, 0.5, "sine", 0.6, -36);
      noise(0, 0.12, 0.3, 60, 900);
      tone(82, 0.28, 0.6, "sine", 0.5, -36);
    },
    pluck: (i = 0) => {
      const f = [196, 220, 261.6, 293.7, 329.6, 392][i % 6];
      tone(f, 0, 0.9, "triangle", 0.2);
      tone(f * 2, 0, 0.5, "sine", 0.07);
      noise(0, 0.02, 0.1, 1500, 5e3);
    },
    cutin: () => {
      noise(0, 0.3, 0.12, 1200, 8e3);
      tone(196, 0.02, 0.5, "triangle", 0.14);
      tone(293.7, 0.02, 0.5, "triangle", 0.1);
    },
    yourTurn: () => {
      tone(587.3, 0, 0.12, "triangle", 0.12);
      tone(784, 0.09, 0.2, "triangle", 0.12);
    }
  });
  var TRACKS = {};
  var BUF = {};
  var POS = {};
  var mg = null;
  var cur = null;
  var want = null;
  var musicVol = 0.5;
  var hiddenNow = false;
  var bytes = (b64) => {
    const t = atob(b64), u = new Uint8Array(t.length);
    for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
    return u.buffer;
  };
  function loadTrack(name) {
    return BUF[name] ??= new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = TRACKS[name].src;
      s.onload = ok;
      s.onerror = no;
      document.head.append(s);
    }).then(() => {
      const d = window.KH_AUDIO[name];
      delete window.KH_AUDIO[name];
      return ctxA().decodeAudioData(bytes(d));
    });
  }
  var level = () => music.on ? musicVol : 0;
  var music = {
    on: true,
    set(tracks) {
      Object.assign(TRACKS, tracks || {});
    },
    volume(v) {
      musicVol = v;
      if (mg) mg.gain.setTargetAtTime(level(), ac.currentTime, 0.05);
    },
    play(name) {
      if (want === name) return;
      if (!TRACKS[name]) {
        music.stop(600);
        return;
      }
      if (!ctxA()) return;
      if (!mg) {
        mg = ac.createGain();
        mg.gain.value = level();
        mg.connect(ac.destination);
      }
      music.stop(700);
      want = name;
      loadTrack(name).then((b) => {
        if (want !== name || !ac) return;
        const src = ac.createBufferSource(), g2 = ac.createGain(), loop = TRACKS[name].loop, at = loop ? POS[name] || 0 : 0;
        src.buffer = b;
        src.loop = loop;
        g2.gain.setValueAtTime(0, ac.currentTime);
        g2.gain.linearRampToValueAtTime(1, ac.currentTime + (loop ? 0.9 : 0.05));
        src.connect(g2);
        g2.connect(mg);
        src.start(0, at);
        cur = { name, src, g: g2, t0: ac.currentTime - at, len: b.duration, loop };
        if (!loop) src.onended = () => {
          if (cur && cur.src === src) {
            cur = null;
            want = null;
          }
        };
      }).catch(() => {
        delete BUF[name];
        if (want === name) want = null;
      });
    },
    stop(ms = 500) {
      want = null;
      const c = cur;
      cur = null;
      if (!c || !ac) return;
      if (c.loop) POS[c.name] = (ac.currentTime - c.t0) % c.len;
      const t = ac.currentTime;
      c.g.gain.cancelScheduledValues(t);
      c.g.gain.setValueAtTime(c.g.gain.value, t);
      c.g.gain.linearRampToValueAtTime(0, t + ms / 1e3);
      try {
        c.src.stop(t + ms / 1e3 + 0.02);
      } catch (_) {
      }
    },
    state() {
      return { want, playing: cur && cur.name, ctx: ac && ac.state, at: cur ? ac.currentTime - cur.t0 : 0, gain: mg ? mg.gain.value : 0 };
    }
    // for the tests
  };
  function audioLifeCycle() {
    const close = () => {
      want = null;
      cur = null;
      if (ac) {
        try {
          ac.close();
        } catch (_) {
        }
        ac = null;
        mg = null;
        master = null;
      }
    };
    document.addEventListener("visibilitychange", () => {
      hiddenNow = document.hidden;
      if (ac) {
        if (hiddenNow) ac.suspend();
        else ac.resume();
      }
    });
    window.addEventListener("pointerdown", () => {
      if (ac && ac.state === "suspended" && !hiddenNow) ac.resume();
    }, true);
    window.addEventListener("pagehide", close);
    window.addEventListener("beforeunload", close);
  }

  // app/fxc.js
  var IMG = {};
  var TINT = {};
  function preload(map) {
    return Promise.all(Object.entries(map).map(([k2, src]) => new Promise((res) => {
      if (IMG[k2]) return res();
      const i = new Image();
      i.onload = () => {
        IMG[k2] = i;
        res();
      };
      i.onerror = () => res();
      i.src = src;
    })));
  }
  var pic = (k2) => IMG[k2];
  function tint(k2, color) {
    const id = k2 + "|" + color;
    if (TINT[id]) return TINT[id];
    const im = IMG[k2];
    if (!im) return null;
    const c = document.createElement("canvas");
    c.width = im.naturalWidth;
    c.height = im.naturalHeight;
    const g2 = c.getContext("2d");
    g2.drawImage(im, 0, 0);
    g2.globalCompositeOperation = "source-in";
    g2.fillStyle = color;
    g2.fillRect(0, 0, c.width, c.height);
    return TINT[id] = c;
  }
  var cv = null;
  var g = null;
  var items = [];
  var raf = 0;
  var last = 0;
  var hold = 0;
  function mount(parent) {
    cv = document.createElement("canvas");
    cv.width = 1920;
    cv.height = 1080;
    cv.className = "fxc";
    parent.append(cv);
    g = cv.getContext("2d");
    items = [];
    return cv;
  }
  function clear() {
    items = [];
    if (g) g.clearRect(0, 0, 1920, 1080);
  }
  var k = () => speed.k ?? (speed.fast ? 0.55 : 1);
  function frame(t) {
    raf = 0;
    if (!cv || !cv.isConnected) {
      items = [];
      return;
    }
    let dt = Math.min(50, t - (last || t));
    last = t;
    if (hold > 0) {
      hold -= dt;
      dt = 0;
    }
    dt /= Math.max(0.05, k());
    g.clearRect(0, 0, 1920, 1080);
    items.sort((a, b) => (a.z || 0) - (b.z || 0));
    for (const it of items) {
      it.t += dt;
      if (it.t >= 0) {
        g.save();
        it.dead = it.draw(g, it.t, Math.min(1, it.t / it.life)) === false || it.t >= it.life;
        g.restore();
      }
    }
    items = items.filter((it) => !it.dead);
    if (items.length) raf = requestAnimationFrame(frame);
    else last = 0;
  }
  function add2(it) {
    it.t = -(it.delay || 0);
    items.push(it);
    if (!raf) raf = requestAnimationFrame(frame);
    return it;
  }
  var hitStop = (ms) => {
    hold = Math.max(hold, ms * k());
  };
  var wait = (ms) => new Promise((r) => setTimeout(r, ms * k()));
  var E = {
    out: (x) => 1 - (1 - x) ** 3,
    in: (x) => x * x * x,
    io: (x) => x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2,
    back: (x) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2,
    lin: (x) => x
  };
  var lerp = (a, b, x) => a + (b - a) * x;
  var fade = (x, a = 0.15, b = 0.3) => Math.min(1, x / a, (1 - x) / b);
  function sprite(name, o) {
    const im = typeof name === "string" ? IMG[name] : name;
    if (!im) return null;
    const f = { x: 960, y: 540, s: 1, r: 0, a: 1, sx: 1, ...o.from }, t = { ...f, ...o.to }, ez = E[o.ease || "out"], [ax, ay] = o.anchor || [0.5, 0.5];
    const w = im.naturalWidth || im.width, hh = im.naturalHeight || im.height;
    return add2({ life: o.life || 500, delay: o.delay, z: o.z, draw(c, _t, x) {
      const e = ez(x), s = lerp(f.s, t.s, e);
      c.globalAlpha = Math.max(0, lerp(f.a, t.a, e) * fade(x, o.fadeIn ?? 0.12, o.fadeOut ?? 0.3));
      if (o.blend) c.globalCompositeOperation = o.blend;
      c.translate(lerp(f.x, t.x, e), lerp(f.y, t.y, e));
      c.rotate(lerp(f.r, t.r, e));
      c.scale(s * lerp(f.sx, t.sx, e) * (o.flipX ? -1 : 1), s);
      c.drawImage(im, -w * ax, -hh * ay);
    } });
  }
  function stroke(name, o) {
    const im = o.color ? tint(name, o.color) : IMG[name];
    if (!im) return null;
    const write = o.write ?? 0.3;
    return add2({ life: o.life || 600, delay: o.delay, z: o.z, draw(c, _t, x) {
      const p = Math.min(1, x / write), al = x < write ? 1 : 1 - E.in((x - write) / (1 - write));
      c.globalAlpha = al * (o.alpha ?? 1);
      if (o.blend) c.globalCompositeOperation = o.blend;
      c.translate(o.x, o.y);
      c.rotate(o.r || 0);
      if (o.flipX) c.scale(-1, 1);
      c.beginPath();
      c.rect(-o.w / 2, -o.h / 2, o.w * E.out(p), o.h);
      c.clip();
      c.drawImage(im, -o.w / 2, -o.h / 2, o.w, o.h);
    } });
  }
  function burst(o) {
    const R = Math.random, ps = [];
    for (let i = 0; i < (o.n || 20); i++) {
      const a = (o.angle ?? -Math.PI / 2) + (R() - 0.5) * (o.spread ?? Math.PI * 2), v = lerp(o.speed?.[0] ?? 200, o.speed?.[1] ?? 600, R());
      ps.push({
        x: o.x + (R() - 0.5) * (o.w || 0),
        y: o.y + (R() - 0.5) * (o.h || 0),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: lerp(o.life?.[0] ?? 400, o.life?.[1] ?? 900, R()),
        size: lerp(o.size?.[0] ?? 6, o.size?.[1] ?? 16, R()),
        rot: R() * 6.28,
        vr: (R() - 0.5) * 12,
        col: o.colors[R() * o.colors.length | 0],
        ph: R() * 6.28
      });
    }
    const maxLife = Math.max(...ps.map((p) => p.life)), grav = o.gravity ?? 900, drag = o.drag ?? 1.6;
    let prev = 0;
    return add2({ life: maxLife, delay: o.delay, z: o.z, draw(c, t) {
      const dt = Math.min(0.05, (t - prev) / 1e3);
      prev = t;
      if (o.blend) c.globalCompositeOperation = o.blend;
      for (const p of ps) {
        if (t > p.life) continue;
        p.vx *= 1 - drag * dt;
        p.vy = p.vy * (1 - drag * dt) + grav * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const x = t / p.life;
        c.globalAlpha = Math.min(1, (1 - x) * 2.2);
        c.fillStyle = p.col;
        if (o.shape === "dot") {
          c.beginPath();
          c.arc(p.x, p.y, p.size * (1 - x * 0.5), 0, 6.283);
          c.fill();
        } else if (o.shape === "streak") {
          c.save();
          c.translate(p.x, p.y);
          c.rotate(Math.atan2(p.vy, p.vx));
          c.fillRect(-p.size * 5, -p.size * 0.22, p.size * 10, p.size * 0.44);
          c.restore();
        } else {
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.scale(1, Math.cos(t / 90 + p.ph));
          if (o.shape === "petal") {
            c.beginPath();
            c.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, 6.283);
            c.fill();
          } else {
            c.beginPath();
            c.moveTo(-p.size, -p.size * 0.6);
            c.lineTo(p.size * 0.8, -p.size * 0.45);
            c.lineTo(p.size, p.size * 0.5);
            c.lineTo(-p.size * 0.7, p.size * 0.6);
            c.closePath();
            c.fill();
          }
          c.restore();
        }
      }
    } });
  }
  function ring(o) {
    return add2({ life: o.life || 500, delay: o.delay, z: o.z, draw(c, _t, x) {
      const e = E.out(x);
      c.globalAlpha = (1 - x) * (o.alpha ?? 1);
      c.strokeStyle = o.color;
      c.lineWidth = lerp(o.width || 14, 1, e);
      if (o.blend) c.globalCompositeOperation = o.blend;
      c.beginPath();
      c.ellipse(o.x, o.y, lerp(o.r0 || 10, o.r1 || 300, e), lerp(o.r0 || 10, o.r1 || 300, e) * (o.squash ?? 1), 0, 0, 6.283);
      c.stroke();
    } });
  }
  function rays(o) {
    const n = o.n || 14, seed = Array.from({ length: n }, () => [Math.random() * 6.283, 0.5 + Math.random() * 0.5, 0.02 + Math.random() * 0.05]);
    return add2({ life: o.life || 900, delay: o.delay, z: o.z, draw(c, t, x) {
      c.globalCompositeOperation = "lighter";
      c.translate(o.x, o.y);
      c.rotate(t / 4e3);
      const a = fade(x, 0.2, 0.5) * (o.alpha ?? 0.5), R = (o.r || 700) * E.out(Math.min(1, x * 2));
      for (const [ang, len, wd] of seed) {
        const gr = c.createLinearGradient(0, 0, Math.cos(ang) * R * len, Math.sin(ang) * R * len);
        gr.addColorStop(0, o.color);
        gr.addColorStop(1, "rgba(255,220,140,0)");
        c.fillStyle = gr;
        c.globalAlpha = a;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(ang - wd) * R * len, Math.sin(ang - wd) * R * len);
        c.lineTo(Math.cos(ang + wd) * R * len, Math.sin(ang + wd) * R * len);
        c.closePath();
        c.fill();
      }
    } });
  }
  function glow(o) {
    return add2({ life: o.life || 500, delay: o.delay, z: o.z, draw(c, _t, x) {
      const r = lerp(o.r0 || 60, o.r1 || 420, E.out(x)), gr = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, r);
      gr.addColorStop(0, o.color);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      c.globalCompositeOperation = o.blend || "lighter";
      c.globalAlpha = fade(x, 0.1, 0.6) * (o.alpha ?? 0.8);
      c.fillStyle = gr;
      c.fillRect(o.x - r, o.y - r, r * 2, r * 2);
    } });
  }
  function wash(color, life = 300, alpha = 0.5, blend) {
    return add2({ life, z: 90, draw(c, _t, x) {
      c.globalAlpha = alpha * (1 - E.out(x));
      if (blend) c.globalCompositeOperation = blend;
      c.fillStyle = color;
      c.fillRect(0, 0, 1920, 1080);
    } });
  }
  function speedLines(o) {
    const ls = Array.from({ length: o.n || 26 }, () => ({ y: o.y + (Math.random() - 0.5) * o.h, x: Math.random() * 1920, len: 200 + Math.random() * 520, w: 2 + Math.random() * 5, v: 2600 + Math.random() * 2400 }));
    return add2({ life: o.life || 450, delay: o.delay, z: o.z, draw(c, t, x) {
      c.globalCompositeOperation = "lighter";
      c.fillStyle = o.color;
      c.globalAlpha = fade(x, 0.15, 0.4) * (o.alpha ?? 0.5);
      for (const l of ls) {
        const px = ((l.x + (o.dir || 1) * l.v * t / 1e3) % 2600 + 2600) % 2600 - 340;
        c.fillRect(px, l.y, l.len, l.w);
      }
    } });
  }

  // app/icons.js
  var P = {
    dmg: '<path d="M5 19l2 2 3-3 1 1 2-2-1-1 8-8 1-5-5 1-8 8-1-1-2 2 1 1z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.500-2-8-6-8-11V5z"/>',
    parley: '<path d="M4 4h16v11H10l-5 5v-5H4z"/>',
    people: '<circle cx="8" cy="8" r="3.200"/><circle cx="16.500" cy="9" r="2.600"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6zM14.500 20c0-2-.5-3.500-1.500-4.700 3.500-1 8 .7 8 4.700z"/>',
    grain: '<path d="M12 22V8M12 8c0-3 2-5 5-6 0 3-2 5-5 6zM12 8C12 5 10 3 7 2c0 3 2 5 5 6zM12 14c0-3 2-5 5-6 0 3-2 5-5 6zM12 14c0-3-2-5-5-6 0 3 2 5 5 6z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    draw: '<rect x="4" y="5" width="11" height="15" rx="2"/><rect x="9" y="3" width="11" height="15" rx="2" opacity=".55"/>',
    heal: '<path d="M12 21s-8-5-8-11a4.500 4.500 0 018-2.800A4.500 4.500 0 0120 10c0 6-8 11-8 11z"/>',
    star: '<path d="M12 2l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.200 5.900 20.600l1.400-6.800L2.200 9.100l6.900-.8z"/>',
    flow: '<path d="M3 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    bond: '<path d="M9 15l6-6M7.500 12.500l-2 2a3.500 3.500 0 005 5l2-2M16.500 11.500l2-2a3.500 3.500 0 00-5-5l-2 2" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
    buff: '<path d="M12 3l7 8h-4v10H9V11H5z"/>',
    rumour: '<path d="M3 5h18v10H9l-4 4v-4H3z" opacity=".8"/><path d="M8 9h8M8 12h5" stroke="#111" stroke-width="1.600"/>',
    fight: '<path d="M4 4l5 1 9 9-3 3-9-9zM20 4l-5 1-2 2 3 3 3-2zM6 16l2 2-3 3-2-2z"/>',
    elite: '<path d="M4 4l5 1 9 9-3 3-9-9zM20 4l-5 1-2 2 3 3 3-2zM6 16l2 2-3 3-2-2z"/><circle cx="12" cy="12" r="10.500" fill="none" stroke="currentColor" stroke-width="1.800"/>',
    boss: '<path d="M3 18l2-10 4 4 3-7 3 7 4-4 2 10z"/><rect x="3" y="19" width="18" height="2.500"/>',
    rest: '<path d="M4 20h16M6 20V10l6-5 6 5v10M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>',
    event: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 14.500h7M9 18h4" stroke="#111" stroke-width="1.500"/>',
    market: '<path d="M3 9l2-5h14l2 5a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0zM5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>',
    dig: '<path d="M14 3c3 0 6 2 7 5l-3 1c-1-2-2-3-4-3zM13 6l3 3-10 11-3-3z"/>',
    gold: '<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    deck: '<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 3h11a2 2 0 012 2v13" fill="none" stroke="currentColor" stroke-width="2"/>',
    full: '<path d="M4 9V4h5v2.4H6.400V9zM15 4h5v5h-2.400V6.400H15zM4 15h2.400v2.600H9V20H4zM17.600 15H20v5h-5v-2.400h2.600z"/>',
    pause: '<rect x="6" y="4" width="4.500" height="16" rx="1"/><rect x="13.500" y="4" width="4.500" height="16" rx="1"/>',
    check: '<path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>',
    hold: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M12 7v6l4 2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>'
  };
  var icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[name] || ""}</svg>`;

  // app/art.js
  var BG = { nangnang313: "nangnang", pyeongyang371: "pyongyang", wa400: "wa", hanseongTake475: "hanseong_take", hanseongHold475: "hanseong_hold", naje493: "naje", usan512: "usan", hangang551: "hangang", gwansan554: "gwansan" };
  var SCENE = {
    taehak372: "ev_taehak",
    buddhism384: "ev_buddhism",
    dorim475: "ev_dorim",
    silla503: "ev_silla",
    ichadon527: "ev_ichadon",
    geumgwan532: "ev_geumgwan",
    sabi538: "ev_sabi",
    s2: "market_gaya",
    b3: "market_hanseong",
    m8: "market_naru",
    g6: "rest_pyongyang",
    b6: "rest_gongsan",
    r10: "rest_hangang",
    g4: "dig_stele",
    s4: "dig_tomb",
    b7: "dig_brick"
  };
  var bgOf = (enc) => `img/bg/${BG[enc] || "pyongyang"}.webp`;
  var sceneOf = (id) => `img/scene/${SCENE[id]}.webp`;
  var rank = ([f, n, s, d]) => (Array.isArray(n) ? n : Array.from({ length: n }, (_, i) => i + 1)).map((k2, i, a) => [`${f}_${k2}`, Math.round((i - (a.length - 1) / 2) * d), s]);
  var KIT = {
    gog: { back: ["gog_inf", [4, 1, 2, 3, 5], 0.4, 125], front: ["gog_cav", 3, 0.62, 245] },
    nang: { back: ["nang_inf", [1, 4, 2, 1, 4], 0.47, 135], front: ["nang_cav", 3, 0.7, 250] },
    wa: { back: ["wa_bow", 4, 0.42, 150], front: ["wa_inf", 4, 0.54, 178] },
    bae: { back: ["bae_inf", [4, 1, 2, 3, 5], 0.43, 125], front: ["bae_cav", 3, 0.66, 245] },
    usan: { back: ["usan_inf", 5, 0.42, 128], front: ["usan_inf", [5, 2, 4, 3], 0.54, 165] }
  };
  var OF = [[/^고구려/, "gog"], [/^낙랑/, "nang"], [/^왜군/, "wa"], [/^백제/, "bae"], [/^우산국/, "usan"]];
  var kindOf = (name) => (OF.find(([re]) => re.test(name)) || [0, "gog"])[1];
  function kitOf(name) {
    const k2 = KIT[kindOf(name)];
    return { back: rank(k2.back), front: rank(k2.front) };
  }

  // core/text.js
  var KO = {
    dmg: (n) => `\uD53C\uD574 ${n}`,
    dmgAll: (n) => `\uBAA8\uB4E0 \uC0C1\uB300\uC5D0\uAC8C \uD53C\uD574 ${n}`,
    shield: (n) => `\uBCF4\uD638\uB9C9 ${n}`,
    lower: (n) => `\uC0C1\uB300 \uACF5\uACA9 ${n} \uB0AE\uCD94\uAE30`,
    lowerAll: (n) => `\uBAA8\uB4E0 \uC0C1\uB300 \uACF5\uACA9 ${n} \uB0AE\uCD94\uAE30`,
    draw: (n) => `\uCE74\uB4DC ${n}\uC7A5 \uBF51\uAE30`,
    flowAdd: (n) => `\uD750\uB984 +${n}`,
    perFlow: (n) => `\uD750\uB984 1\uB9C8\uB2E4 \uD53C\uD574 ${n}`,
    perDisplay: (n) => `\uC804\uC2DC 1\uAC1C\uB9C8\uB2E4 \uD53C\uD574 +${n}`,
    again: (n, o) => `\uD750\uB984 ${o.ge} \uC774\uC0C1\uC774\uBA74 \uD55C \uBC88 \uB354`,
    strikeBack: (n) => `\uC774\uBC88 \uD134\uC5D0 \uB0AE\uCD98 \uB9CC\uD07C\uC758 ${n}\uBC30 \uD53C\uD574`,
    bondUp: (n) => `\uC774 \uC2F8\uC6C0 \uB3D9\uC548 \uC778\uC5F0 \uC77C\uACA9 +${n}`,
    nextShield: (n) => `\uB2E4\uC74C \uD134 \uBCF4\uD638\uB9C9 ${n}`,
    nextEnergy: (n) => `\uB2E4\uC74C \uD134 \uBCC4\uBE5B +${n}`
  };
  function cardText(d, add3 = 0, mark2 = (s) => s, br = ". ") {
    if (d.type === "DISPLAY") return `\uC804\uC2DC${br}${d.modText}`;
    const s = d.fx.map((o, k2) => KO[o.op](k2 === 0 && add3 ? mark2(o.n + add3) : o.n, o));
    if (d.exile) s.push("\uC2F8\uC6C0\uB9C8\uB2E4 \uD55C \uBC88");
    return s.join(br);
  }

  // app/card.js
  var up1 = (d) => d.fx ? upPlus(ctx.T, d) : 0;
  var TYPE_KO = { ACTION: "\uC778\uBB3C", RECORD: "\uAE30\uB85D", DISPLAY: "\uC804\uC2DC", WILD: "\uBB34\uBA85", BASIC: "\uD0D0\uD5D8\uB300", STATUS: "\uC0C1\uD0DC" };
  var GRADE_KO = ["\uC774\uB984\uC774 \uC804\uD558\uC9C0 \uC54A\uC74C", "\uD55C\uC9C0", "\uCCAD\uC790", "\uC790\uAC1C", "\uAE08\uAD00"];
  var gradeTip = (g2) => g2 ? `${GRADE_KO[g2]} ${"\u2605".repeat(g2)}` : GRADE_KO[0];
  var TEAM_PIC = { B01: 1, B02: 1, B04: 1 };
  function picStyle(id) {
    if (TEAM_PIC[id]) return `background-image:url(img/cards/${id}.webp)`;
    return hasPic(id) ? `background-image:url(img/cards/${id}.webp)` : "";
  }
  var picEl = (id, d) => h("div", { class: "c-pic" + (hasPic(id) || TEAM_PIC[id] ? "" : " nopic"), style: picStyle(id) }, hasPic(id) || TEAM_PIC[id] ? null : h("span", {}, d.name.replace(/[『』「」]/g, "").slice(0, 2)));
  function cardEl(c, o = {}) {
    const d = ctx.cards[c.id];
    const add3 = o.add || 0;
    const cost2 = o.cost ?? d.cost;
    const cls = [
      "card",
      "t-" + d.type,
      d.grade !== void 0 && "graded g" + d.grade,
      d.sig && (d.name + d.sig).length > 8 && "long",
      c.up && "up",
      d.sig && "sig",
      o.dis && "dis",
      o.big && "big",
      o.sel && "sel",
      o.flow && o.flow.change === "up" && "f-up",
      o.flow && o.flow.change === "break" && "f-break",
      o.bond && "bonded"
    ].filter(Boolean).join(" ");
    const year = d.year === null || d.year === void 0 ? "" : d.free ? `(${d.yearLabel})` : d.yearLabel;
    return h(
      "div",
      { class: cls, "data-id": c.id },
      d.grade !== void 0 ? h("div", { class: "c-frame" }) : null,
      d.grade === 4 ? h("div", { class: "c-shine" }) : null,
      h(
        "div",
        { class: "c-top" },
        h("span", { class: "c-cost" + (cost2 < d.cost ? " less" : "") }, d.type === "STATUS" ? "\u2013" : cost2),
        h("span", { class: "c-type" }, TYPE_KO[d.type]),
        year ? h("span", { class: "c-year" + (d.free ? " free" : "") }, year) : null
      ),
      picEl(c.id, d),
      h("div", { class: "c-name" }, d.name, c.up ? h("i", {}, " +") : null),
      d.sig ? h("div", { class: "c-sig" }, d.sig) : null,
      h("div", { class: "c-text", html: cardText(d, add3 + (c.up ? up1(d) : 0), (n) => `<b class="num">${n}</b>`, "<br>") }),
      o.flow && o.flow.change === "up" ? h("div", { class: "c-flow up", html: `${icon("flow")} \uD750\uB984 ${o.flow.flow}` }) : null,
      o.flow && o.flow.change === "break" ? h("div", { class: "c-flow break" }, "\uD750\uB984 \uB04A\uAE40") : null,
      o.flow && o.flow.change === "locked" ? h("div", { class: "c-flow lock" }, "\uD750\uB984 \uC720\uC9C0") : null,
      o.bond ? h("div", { class: "c-strike", html: `${icon("bond")} \uC778\uC5F0 \uC77C\uACA9 ${o.bond}` }) : o.mate ? h("div", { class: "c-mate", html: `${icon("bond")} \uC9DD: ${o.mate}` }) : null
    );
  }
  function stampEl(id, o = {}) {
    const d = ctx.stamps[id];
    return h(
      "div",
      { class: "stamp" + (o.big ? " big" : ""), "data-id": id, "data-tip": `<b>${d.name}</b> <i>\uB2F5\uC0AC \uB3C4\uC7A5 \xB7 ${d.yearLabel}</i><br>${d.text}` },
      h("div", { class: "s-pic" + (hasPic(id) ? "" : " nopic"), style: picStyle(id) }, hasPic(id) ? null : d.name.slice(0, 2)),
      o.big ? h("div", { class: "s-name" }, d.name) : null,
      o.big ? h("div", { class: "s-text" }, d.text) : null
    );
  }
  function creditLine(id) {
    const c = CREDITS.credits[id];
    if (!c) return "\uADF8\uB9BC \uC900\uBE44 \uC911";
    return c.kind === "photo" ? `\uC2E4\uC81C \uC0AC\uC9C4 \xB7 \uCE74\uB4DC\uC6A9 \uD3B8\uC9D1 \u2014 \uC0AC\uC9C4: ${c.author || "?"} (${c.licence || "?"})` : "\uC0C1\uC0C1 \uBCF5\uC6D0 \uADF8\uB9BC (AI \uC77C\uB7EC\uC2A4\uD2B8)";
  }
  function detailEl(id, { up = false, state = 2, onClose } = {}) {
    const d = def2(id), isStamp = !!ctx.stamps[id];
    const bonds = (d.bonds || []).filter((b) => def2(b)).map((b) => NAMES[b]);
    let shown = false;
    const ans = h("span", { class: "q-a" }, "\uB20C\uB7EC\uC11C \uB2F5 \uBCF4\uAE30");
    return h(
      "div",
      { class: "detail", onclick: (e) => {
        if (e.target.classList.contains("detail")) onClose && onClose();
      } },
      h(
        "div",
        { class: "detail-box" },
        isStamp ? stampEl(id, { big: true }) : cardEl({ id, up }, { big: true }),
        h(
          "div",
          { class: "dex" },
          h("div", { class: "dex-h" }, h("span", { class: "badge b-" + d.badge }, d.badge), h("b", {}, d.name), h("i", {}, d.en || ""), d.grade !== void 0 ? h("span", { class: "g-tag g" + d.grade }, gradeTip(d.grade)) : null),
          h("div", { class: "dex-meta" }, `${d.place || ""} \xB7 ${d.when || d.yearLabel || ""}`),
          h("div", { class: "dex-fact" }, d.fact),
          h("div", { class: "dex-fact" }, d.fact2),
          state >= 3 || up ? h("div", { class: "dex-extra" }, d.extra) : h("div", { class: "dex-lock" }, "\uCE74\uB4DC\uB97C \uC775\uD788\uAC70\uB098 \uC774 \uCE74\uB4DC\uB85C \uD0D0\uD5D8\uC744 \uB9C8\uCE58\uBA74 \uD55C \uC904\uC774 \uB354 \uC5F4\uB9BD\uB2C8\uB2E4"),
          d.sig ? h("div", { class: "dex-sig" }, h("b", {}, d.sig), ` \u2014 ${d.sigText}. \uB3C4\uAC10\uC758 \uC0AC\uC2E4 \u300C${d.sigFact}\u300D\uC5D0\uC11C \uC628 \uB2A5\uB825`) : null,
          d.q ? h("div", { class: "dex-q", onclick: () => {
            shown = !shown;
            ans.textContent = shown ? d.a : "\uB20C\uB7EC\uC11C \uB2F5 \uBCF4\uAE30";
          } }, h("b", {}, "Q. "), d.q, " ", ans) : null,
          bonds.length ? h("div", { class: "dex-bonds", html: `${icon("bond")} \uC778\uC5F0: ${bonds.join(", ")}` }) : null,
          h("div", { class: "dex-ep" }, `\uBCC4\uBCC4 \uD55C\uAD6D\uC0AC ${d.ep} \u300C${d.epTitle || ""}\u300D`),
          h("div", { class: "dex-credit" }, creditLine(id)),
          h("button", { class: "btn", onclick: () => onClose && onClose() }, "\uB2EB\uAE30")
        )
      )
    );
  }

  // app/fx.js
  var layer = () => document.getElementById("fx");
  function pop(at, text, cls = "") {
    const p = at.nodeType ? stagePos(at) : at;
    const el2 = h("div", { class: "pop " + cls, style: `left:${p.x + (Math.random() * 40 - 20)}px;top:${p.y - 20}px` }, text);
    layer().append(el2);
    setTimeout(() => el2.remove(), 1100);
  }
  function shake(power = 8) {
    const s = document.getElementById("scene");
    s.style.setProperty("--shake", Math.min(26, power) + "px");
    s.classList.remove("shake");
    void s.offsetWidth;
    s.classList.add("shake");
  }
  function flash(el2, cls = "hitflash") {
    if (!el2) return;
    el2.classList.remove(cls);
    void el2.offsetWidth;
    el2.classList.add(cls);
  }
  async function banner(text, sub = "", cls = "", ms = 1100) {
    const el2 = h("div", { class: "banner " + cls }, h("div", { class: "bn-main" }, text), sub ? h("div", { class: "bn-sub" }, sub) : null);
    layer().append(el2);
    await sleep(ms);
    el2.classList.add("out");
    setTimeout(() => el2.remove(), 350);
  }
  function fly(cardNode, to) {
    if (!cardNode) return;
    const p = stagePos(cardNode), c = cardNode.cloneNode(true);
    c.classList.remove("sel");
    c.classList.add("flying");
    c.style.cssText = `left:${p.x - 100}px;top:${p.y - 140}px;`;
    layer().append(c);
    requestAnimationFrame(() => {
      c.style.transform = `translate(${to.x - p.x}px, ${to.y - p.y}px) scale(.55)`;
      c.style.opacity = "0";
    });
    setTimeout(() => c.remove(), 420);
  }
  var clearFx = () => {
    layer().innerHTML = "";
  };
  function punch() {
    const s = document.getElementById("scene");
    s.classList.remove("punch");
    void s.offsetWidth;
    s.classList.add("punch");
  }
  function turnMark(text) {
    const el2 = h("div", { class: "turnmark" }, text);
    layer().append(el2);
    setTimeout(() => el2.remove(), 1300);
  }

  // app/effects.js
  var INK = "#0b0e16";
  var GOLD = "#f2cf73";
  var RED = "#b3261e";
  var BLUE = "#3f7fd0";
  var TEAL = "#3fb3a4";
  var PAPER = ["#f3e7c9", "#e4d3a8", "#cdb98a", "#f8f1dc"];
  var GOLDS = ["#f2cf73", "#ffe9a6", "#d59a2b", "#fff6d6"];
  var BY_ID = { B01: "tai", B02: "gombi", B04: "luna", P034: "charge", P036: "record", P038: "lotus", P048: "envoy", P049: "edict", P041: "charge", P042: "charge", P031: "charge", P026: "edict", P028: "edict", P054: "edict", P044: "envoy", P045: "envoy", P050: "envoy", P056: "wall", P058: "wave", P062: "song", P018: "arrows", P019: "edict", P020: "edict", P021: "lotus", P022: "envoy", P023: "wave", P027: "grain", P029: "wall", P030: "lotus", P035: "edict", P037: "lotus", P043: "wall", P051: "wall", P055: "lotus", P057: "grain", P059: "record", P063: "envoy", P064: "song", U001: "wave" };
  function styleOf(d) {
    if (d.fxStyle) return d.fxStyle;
    if (BY_ID[d.id]) return BY_ID[d.id];
    const ops = (d.fx || []).map((o) => o.op);
    if (d.type === "RECORD") return "record";
    if (d.type === "DISPLAY") return "display";
    if (ops.includes("dmgAll")) return "arrows";
    if (ops.includes("dmg")) return "slash";
    if (ops.some((o) => o.startsWith("lower"))) return "envoy";
    if (ops.includes("shield")) return "wall";
    return "lotus";
  }
  function flowDress(env, at) {
    const L = env.flow || 0;
    if (!L) return;
    burst({ x: at.x, y: at.y, n: 8 + L * 10, speed: [200, 700 + L * 120], colors: GOLDS, shape: "dot", size: [2, 5 + L], gravity: 500, life: [400, 1e3], blend: "lighter", z: 60 });
    if (L >= 3) glow({ x: at.x, y: at.y, r0: 80, r1: 380 + L * 60, color: "rgba(255,214,120,.9)", life: 520, alpha: 0.55, z: 55 });
    if (L >= 4) {
      stroke("ink_stroke_h", { x: 960, y: 470, w: 2100, h: 520, color: GOLD, life: 900, write: 0.22, alpha: 0.55, blend: "lighter", z: 5 });
      sfx.drum && sfx.drum();
    }
  }
  var scraps = (at, n, colors = PAPER, sp = [300, 900]) => burst({ x: at.x, y: at.y, n, speed: sp, colors, shape: "scrap", size: [6, 18], gravity: 1100, life: [500, 1100], z: 58 });
  var FAM = {
    // 타이 「앞장서기」: banner charge and a blue brush slash
    async tai(env) {
      env.pose("tai", "attack", 520);
      env.lunge("tai", 210, 300);
      burst({ x: env.hero.tai.x - 40, y: env.ground, n: 14, speed: [80, 320], angle: Math.PI, spread: 1.2, colors: ["#cdb98a", "#a8956a", "#e4d3a8"], shape: "dot", size: [6, 16], gravity: -60, drag: 2.5, life: [350, 700], z: 20 });
      await wait(150);
      sfx.swish && sfx.swish();
      stroke("ink_slash", { x: env.foe.x, y: env.foe.y, w: 470, h: 310, color: env.flow >= 3 ? GOLD : BLUE, life: 520, write: 0.22, alpha: 0.7, z: 50 });
      stroke("ink_slash", { x: env.foe.x + 8, y: env.foe.y + 6, w: 430, h: 270, color: "#ffffff", life: 220, write: 0.3, alpha: 0.3, blend: "lighter", z: 51 });
      await wait(90);
      scraps(env.foe, 16, ["#3f7fd0", "#9cc3f2", ...PAPER]);
      flowDress(env, env.foe);
    },
    // 곰비 「버티기」: the shield is planted
    async gombi(env) {
      env.pose("gombi", "guard", 620);
      env.lunge("gombi", 70, 220);
      await wait(120);
      sfx.thud && sfx.thud();
      const p = { x: env.hero.gombi.x + 150, y: env.ground - 150 };
      sprite("fx_shield", { from: { x: p.x - 40, y: p.y + 30, s: 0.16, a: 1, r: -0.3 }, to: { x: p.x, y: p.y, s: 0.32, r: 0 }, ease: "back", life: 760, fadeOut: 0.35, z: 40 });
      ring({ x: p.x, y: p.y, r0: 60, r1: 330, color: "#9cc3f2", width: 18, life: 480, squash: 1, blend: "lighter", z: 41 });
      burst({ x: p.x, y: env.ground, n: 12, w: 160, speed: [120, 420], angle: -Math.PI / 2, spread: 1.6, colors: ["#cdb98a", "#8d7a55"], shape: "dot", size: [5, 12], gravity: 700, life: [300, 650], z: 39 });
      flowDress(env, p);
    },
    // 루나 「시간 나침반」: the compass opens and time turns
    async luna(env) {
      env.pose("luna", "cast", 760);
      const p = { x: env.hero.luna.x + 40, y: env.hero.luna.y - 250 };
      glow({ x: p.x, y: p.y, r0: 40, r1: 300, color: "rgba(255,224,150,.95)", life: 800, alpha: 0.7, z: 38 });
      sprite("fx_compass", { from: { x: p.x, y: p.y + 60, s: 0.12, r: -0.6 }, to: { x: p.x, y: p.y, s: 0.3, r: 0 }, ease: "back", life: 820, z: 40 });
      sfx.chime && sfx.chime();
      for (let i = 0; i < 3; i++) ring({ x: p.x, y: p.y, r0: 40, r1: 190 + i * 70, color: GOLD, width: 6, life: 700, delay: i * 110, squash: 0.36 + i * 0.12, blend: "lighter", z: 41 });
      await wait(330);
      burst({ x: p.x, y: p.y, n: 18, speed: [300, 800], angle: Math.PI * 0.42, spread: 0.8, colors: GOLDS, shape: "streak", size: [3, 6], gravity: 300, life: [350, 700], blend: "lighter", z: 42 });
      flowDress(env, p);
    },
    // cavalry charge: speed lines, rolling dust, one heavy stroke
    async charge(env) {
      sfx.hooves && sfx.hooves();
      speedLines({ y: env.foe.y + 40, h: 420, n: 30, color: "rgba(255,240,210,.9)", life: 520, alpha: 0.4, z: 30 });
      sprite("fx_dust", { from: { x: 250, y: env.ground - 20, s: 0.5, a: 0.9 }, to: { x: env.foe.x - 80, y: env.ground - 40, s: 0.95, a: 0.95 }, ease: "in", life: 520, fadeOut: 0.45, z: 31 });
      env.lunge("tai", 150, 380);
      env.pose("tai", "attack", 520);
      await wait(380);
      hitStop(90);
      stroke("ink_stroke_h", { x: env.foe.x - 60, y: env.foe.y + 10, w: 760, h: 150, color: env.flow >= 3 ? GOLD : RED, life: 620, write: 0.16, alpha: 0.85, z: 50 });
      stroke("ink_stroke_h", { x: env.foe.x - 60, y: env.foe.y + 10, w: 700, h: 110, color: "#fff", life: 200, write: 0.2, alpha: 0.25, blend: "lighter", z: 51 });
      sprite("fx_dust", { from: { x: env.foe.x, y: env.ground - 30, s: 0.7, a: 1 }, to: { x: env.foe.x + 160, y: env.ground - 70, s: 1.15, a: 0.9 }, life: 700, fadeOut: 0.6, z: 32 });
      scraps(env.foe, 26, [...PAPER, "#b3261e"], [400, 1200]);
      flowDress(env, env.foe);
    },
    // generic strike of a person card: one ink slash
    async slash(env) {
      env.pose("tai", "attack", 420);
      env.lunge("tai", 120, 260);
      await wait(140);
      sfx.swish && sfx.swish();
      stroke("ink_slash", { x: env.foe.x, y: env.foe.y, w: 440, h: 290, color: env.flow >= 3 ? GOLD : INK, life: 480, write: 0.22, alpha: 0.85, z: 50, flipX: Math.random() < 0.5 });
      stroke("ink_slash", { x: env.foe.x, y: env.foe.y, w: 400, h: 250, color: "#fff", life: 200, write: 0.3, alpha: 0.28, blend: "lighter", z: 51 });
      await wait(80);
      scraps(env.foe, 14);
      flowDress(env, env.foe);
    },
    // record: the book opens, a line of ink is written across the field
    async record(env) {
      const p = { x: env.team.x + 240, y: env.team.y - 120 };
      env.pose("gombi", "guard", 700);
      sprite("fx_book", { from: { x: p.x, y: p.y + 50, s: 0.22, a: 1 }, to: { x: p.x, y: p.y, s: 0.36 }, ease: "back", life: 900, z: 40 });
      sfx.paper && sfx.paper();
      await wait(220);
      sfx.brush && sfx.brush();
      stroke("ink_stroke_h", { x: (p.x + env.foe.x) / 2 + 60, y: env.foe.y + 20, w: env.foe.x - p.x + 420, h: 96, color: env.flow >= 3 ? GOLD : INK, life: 760, write: 0.36, alpha: 0.8, z: 45 });
      await wait(260);
      burst({ x: env.foe.x, y: env.foe.y, n: 20, speed: [200, 800], colors: PAPER, shape: "scrap", size: [10, 24], gravity: 500, life: [600, 1200], z: 58 });
      sprite("ink_splash", { from: { x: env.foe.x, y: env.foe.y, s: 0.12, a: 0.9 }, to: { s: 0.34, a: 0.85 }, life: 520, fadeOut: 0.6, z: 46 });
      flowDress(env, env.foe);
    },
    // belief and culture: a lotus opens, light falls
    async lotus(env) {
      const p = { x: env.team.x + 60, y: env.team.y - 300 };
      env.pose("luna", "cast", 800);
      sfx.chime && sfx.chime();
      rays({ x: p.x, y: p.y, n: 16, r: 820, color: "rgba(255,226,150,.85)", life: 1100, alpha: 0.42, z: 30 });
      sprite("fx_lotus", { from: { x: p.x, y: p.y + 30, s: 0.05, r: -1.2, a: 1 }, to: { s: 0.34, r: 0 }, ease: "back", life: 1e3, fadeOut: 0.3, z: 42 });
      burst({ x: p.x, y: p.y, n: 22, speed: [80, 360], colors: ["#f6c9cf", "#f8e6d8", "#f2cf73", "#f3b0b8"], shape: "petal", size: [8, 16], gravity: 260, drag: 1.2, life: [900, 1700], z: 43 });
      await wait(380);
      if (env.dmg) {
        glow({ x: env.foe.x, y: env.foe.y, r0: 60, r1: 420, color: "rgba(255,236,170,.95)", life: 480, z: 50 });
        ring({ x: env.foe.x, y: env.foe.y, r0: 30, r1: 300, color: GOLD, width: 10, life: 420, blend: "lighter", z: 51 });
      }
      flowDress(env, env.dmg ? env.foe : p);
    },
    // envoys: a letter crosses the field and a seal is set on it
    async envoy(env) {
      const a = { x: env.team.x + 180, y: env.team.y - 140 }, b = { x: env.foe.x - 30, y: env.foe.y - 40 };
      sfx.paper && sfx.paper();
      sprite("fx_scroll", { from: { x: a.x, y: a.y, s: 0.16, r: -0.25, a: 1 }, to: { x: b.x, y: b.y, s: 0.3, r: 0.04 }, ease: "io", life: 900, fadeOut: 0.25, z: 44 });
      await wait(430);
      hitStop(70);
      sfx.stamp && sfx.stamp();
      sprite("fx_seal", { from: { x: b.x + 70, y: b.y + 30, s: 0.42, r: 0.5, a: 1 }, to: { s: 0.17, r: -0.12 }, ease: "in", life: 170, fadeIn: 0.01, fadeOut: 0.01, z: 46 });
      sprite("fx_seal", { from: { x: b.x + 70, y: b.y + 30, s: 0.17, r: -0.12, a: 1 }, to: { s: 0.175 }, life: 640, delay: 165, fadeIn: 0.01, fadeOut: 0.5, z: 46 });
      await wait(170);
      ring({ x: b.x + 70, y: b.y + 30, r0: 30, r1: 240, color: "#e2553f", width: 14, life: 380, z: 47 });
      burst({ x: b.x + 70, y: b.y + 30, n: 14, speed: [200, 700], colors: ["#b3261e", "#e2553f", "#7d1712"], shape: "dot", size: [3, 9], gravity: 900, life: [300, 700], z: 47 });
      if (env.dmg) scraps(env.foe, 12);
      flowDress(env, b);
    },
    // law and order of the state: an edict is read, a gold circle closes around the force
    async edict(env) {
      const p = { x: 960, y: 330 };
      sfx.paper && sfx.paper();
      sprite("fx_scroll", { from: { x: p.x, y: p.y - 40, s: 0.3, sx: 0.15, a: 1 }, to: { y: p.y, sx: 1, s: 0.34 }, ease: "out", life: 880, fadeOut: 0.3, z: 44 });
      await wait(280);
      sfx.brush && sfx.brush();
      stroke("ink_circle", { x: env.foe.x, y: env.foe.y + 10, w: 460, h: 460, color: env.flow >= 3 ? GOLD : "#e9c66a", life: 720, write: 0.4, alpha: 0.6, blend: "lighter", z: 50 });
      stroke("ink_circle", { x: env.foe.x, y: env.foe.y + 10, w: 460, h: 460, color: INK, life: 720, write: 0.4, alpha: 0.4, z: 49 });
      await wait(260);
      if (env.dmg) {
        hitStop(60);
        scraps(env.foe, 16, [...PAPER, "#e9c66a"]);
      }
      flowDress(env, env.foe);
    },
    // walls: stone rises in front of the team
    async wall(env) {
      const p = { x: env.team.x + 260, y: env.ground - 40 };
      env.pose("gombi", "guard", 700);
      sfx.thud && sfx.thud();
      sprite("fx_wall", { from: { x: p.x, y: p.y + 260, s: 0.4, a: 1 }, to: { y: p.y - 40 }, ease: "back", life: 900, anchor: [0.5, 1], fadeOut: 0.35, z: 40 });
      burst({ x: p.x, y: env.ground, w: 320, n: 18, speed: [160, 520], angle: -Math.PI / 2, spread: 1.4, colors: ["#8a8a86", "#5f5f5c", "#cdb98a"], shape: "dot", size: [5, 13], gravity: 1e3, life: [350, 800], z: 41 });
      await wait(240);
      flowDress(env, { x: p.x, y: p.y - 160 });
    },
    // harvest and care for the people: grain rises like gold dust and falls on the field
    async grain(env) {
      const p = { x: env.team.x + 40, y: env.ground - 60 };
      env.pose("gombi", "guard", 600);
      sfx.chime && sfx.chime();
      burst({ x: p.x, y: p.y, w: 420, n: 46, speed: [420, 900], angle: -Math.PI / 2, spread: 0.7, colors: ["#f2cf73", "#e9b84a", "#fff0bd", "#c98f2a"], shape: "petal", size: [6, 12], gravity: 900, life: [900, 1500], z: 42 });
      glow({ x: p.x, y: p.y - 120, r0: 60, r1: 420, color: "rgba(255,214,120,.85)", life: 760, alpha: 0.5, z: 38 });
      await wait(330);
      if (env.dmg) {
        stroke("ink_slash", { x: env.foe.x, y: env.foe.y, w: 420, h: 270, color: "#e9b84a", life: 480, write: 0.22, alpha: 0.85, z: 50 });
        scraps(env.foe, 16, ["#f2cf73", "#e9b84a", "#fff0bd"]);
      }
      flowDress(env, env.dmg ? env.foe : p);
    },
    // music of the 가야금: twelve strings are plucked, rings of sound spread
    async song(env) {
      const x0 = env.team.x + 120, y0 = env.team.y - 250;
      env.pose("luna", "cast", 900);
      for (let i = 0; i < 6; i++) {
        setTimeout(() => sfx.pluck ? sfx.pluck(i) : sfx.chime && sfx.chime(), i * 70 * (window.__kh ? window.__kh.speed.k : 1));
        stroke("ink_stroke_h", { x: (x0 + env.foe.x) / 2, y: y0 + i * 46, w: env.foe.x - x0 + 300, h: 14 + i, color: i % 2 ? "#f2cf73" : "#fff6d6", life: 820, delay: i * 60, write: 0.3, alpha: 0.75, blend: "lighter", z: 44 });
      }
      for (let i = 0; i < 4; i++) ring({ x: env.foe.x, y: env.foe.y, r0: 30, r1: 200 + i * 70, color: i % 2 ? "#bfe6ee" : GOLD, width: 7, life: 760, delay: 180 + i * 110, blend: "lighter", z: 46 });
      await wait(430);
      if (env.dmg) scraps(env.foe, 12, ["#fff6d6", "#f2cf73", "#bfe6ee"]);
      flowDress(env, env.dmg ? env.foe : { x: x0, y: y0 });
    },
    // archers: a volley
    async arrows(env) {
      sfx.swish && sfx.swish();
      for (let i = 0; i < 4; i++) sprite("fx_arrows", { from: { x: env.team.x + 60, y: env.team.y - 260 + i * 34, s: 0.34, r: -0.32, a: 1 }, to: { x: env.foe.x, y: env.foe.y - 40 + i * 20, r: 0.3 }, ease: "lin", life: 330, delay: i * 60, fadeIn: 0.05, fadeOut: 0.08, z: 48 });
      await wait(360);
      scraps(env.foe, 18);
      flowDress(env, env.foe);
    },
    // the sea: a wave rolls over the field
    async wave(env) {
      sfx.wave && sfx.wave();
      for (let i = 0; i < 5; i++) stroke("ink_stroke_h", { x: 420 + i * 60 + (env.foe.x - 420) * 0.55, y: env.ground - 40 - i * 34, w: 1500 - i * 130, h: 150 - i * 14, color: ["#1f5f74", "#2f8397", "#7cc4d4", "#bfe6ee", "#f3f8f4"][i], life: 900, delay: i * 55, write: 0.42, alpha: 0.82 - i * 0.08, z: 45 + i });
      await wait(520);
      burst({ x: env.foe.x, y: env.foe.y + 60, n: 26, speed: [200, 900], angle: -Math.PI / 2, spread: 2, colors: ["#bfe6ee", "#7cc4d4", "#f3e7c9"], shape: "dot", size: [4, 11], gravity: 1300, life: [400, 900], z: 46 });
      flowDress(env, env.foe);
    },
    // an exhibit is set on its plinth
    async display(env) {
      const p = env.slot || { x: 180, y: 735 };
      glow({ x: p.x, y: p.y, r0: 30, r1: 240, color: "rgba(120,230,210,.9)", life: 700, alpha: 0.7, z: 40 });
      ring({ x: p.x, y: p.y, r0: 20, r1: 170, color: TEAL, width: 8, life: 520, blend: "lighter", z: 41 });
      burst({ x: p.x, y: p.y, n: 16, speed: [100, 380], colors: GOLDS, shape: "dot", size: [2, 6], gravity: -120, life: [500, 1e3], blend: "lighter", z: 42 });
      sfx.chime && sfx.chime();
      await wait(260);
    }
  };
  var FAMILIES = Object.keys(FAM);
  function playCard(d, env) {
    return (FAM[styleOf(d)] || FAM.slash)(env);
  }
  async function foeStrike(env, lost, blocked) {
    if (env.kind === "wa") {
      sfx.swish && sfx.swish();
      for (let i = 0; i < 4; i++) sprite("fx_arrows", { from: { x: env.from.x - 40, y: env.from.y - 150 + i * 30, s: 0.3, r: 0.3, a: 1 }, to: { x: env.team.x + 60, y: env.team.y - 60 + i * 24, r: -0.3 }, ease: "lin", life: 360, delay: i * 55, flipX: true, fadeIn: 0.05, fadeOut: 0.08, z: 48 });
    } else if (env.kind === "usan") {
      sfx.wave && sfx.wave();
      burst({ x: env.from.x - 200, y: env.ground - 20, w: 300, n: 26, speed: [300, 900], angle: -2.4, spread: 1, colors: ["#bfe6ee", "#7cc4d4", "#f3f8f4"], shape: "dot", size: [4, 11], gravity: 1200, life: [400, 900], z: 46 });
    } else sfx.hooves && sfx.hooves();
    env.forceCharge(env.k, 430);
    speedLines({ y: env.team.y + 20, h: 380, n: 22, dir: -1, color: "rgba(255,220,200,.9)", life: 460, alpha: 0.3, z: 30 });
    sprite("fx_dust", { from: { x: env.from.x - 100, y: env.ground - 20, s: 0.5, a: 0.9 }, to: { x: env.team.x + 240, y: env.ground - 40, s: 0.9 }, ease: "in", life: 460, flipX: true, fadeOut: 0.5, z: 31 });
    await wait(360);
    if (lost > 0) {
      hitStop(lost >= 12 ? 110 : 70);
      stroke("ink_slash", { x: env.team.x + 20, y: env.team.y - 40, w: 470, h: 320, color: RED, life: 560, write: 0.18, alpha: 0.85, flipX: true, z: 50 });
      stroke("ink_slash", { x: env.team.x + 20, y: env.team.y - 40, w: 430, h: 280, color: "#fff", life: 200, write: 0.25, alpha: 0.28, blend: "lighter", flipX: true, z: 51 });
      wash("#b3261e", 380, Math.min(0.42, 0.14 + lost * 0.014));
      scraps({ x: env.team.x, y: env.team.y - 40 }, 10 + lost, [...PAPER, "#b3261e"], [300, 1e3]);
    }
    if (blocked > 0) {
      env.pose("gombi", "guard", 620);
      const p = { x: env.hero.gombi.x + 150, y: env.ground - 150 };
      sprite("fx_shield", { from: { x: p.x, y: p.y, s: 0.36, a: 1 }, to: { s: 0.32 }, life: 520, fadeIn: 0.02, z: 52 });
      ring({ x: p.x, y: p.y, r0: 80, r1: 300, color: "#cfe4ff", width: 16, life: 360, blend: "lighter", z: 53 });
      burst({ x: p.x + 60, y: p.y, n: 14, speed: [300, 900], angle: 0, spread: 1.8, colors: ["#fff6d6", "#f2cf73", "#cfe4ff"], shape: "streak", size: [2, 5], gravity: 400, life: [200, 500], blend: "lighter", z: 54 });
    }
  }
  function retreat(env) {
    sprite("fx_dust", { from: { x: env.foe.x - 60, y: env.ground - 30, s: 0.8, a: 1 }, to: { x: env.foe.x + 260, y: env.ground - 60, s: 1.5 }, life: 1500, fadeOut: 0.6, z: 35 });
    scraps(env.foe, 30, PAPER, [200, 900]);
  }

  // app/ambient.js
  function startAmbient(cv2) {
    const g2 = cv2.getContext("2d"), W = cv2.width, H = cv2.height, R = Math.random;
    const motes = Array.from({ length: 46 }, () => ({ x: R() * W, y: R() * H * 0.7, r: 0.6 + R() * 1.8, vx: 4 + R() * 10, vy: -2 - R() * 5, ph: R() * 6.28, warm: R() < 0.35 }));
    const haze = Array.from({ length: 4 }, (_, i) => ({ x: R() * W, y: H * (0.47 + i * 0.045), s: 0.5 + R() * 0.35, v: 5 + R() * 7, a: 0.1 + R() * 0.08 }));
    let raf2 = 0, last2 = 0, on = true;
    function frame2(t) {
      if (!on || !cv2.isConnected) return;
      raf2 = requestAnimationFrame(frame2);
      if (t - last2 < 33) return;
      const dt = Math.min(0.1, (t - (last2 || t)) / 1e3);
      last2 = t;
      g2.clearRect(0, 0, W, H);
      const dust = pic("fx_dust");
      if (dust) for (const z of haze) {
        z.x += z.v * dt;
        if (z.x > W + 500) z.x = -500;
        g2.globalAlpha = z.a;
        g2.drawImage(dust, z.x - 420 * z.s, z.y - 110 * z.s, 840 * z.s, 220 * z.s * (dust.naturalHeight / dust.naturalWidth) * 2);
      }
      g2.globalCompositeOperation = "lighter";
      for (const m of motes) {
        m.x += (m.vx + Math.sin(t / 1300 + m.ph) * 6) * dt;
        m.y += m.vy * dt;
        if (m.y < -10 || m.x > W + 10) {
          m.x = R() * W - 40;
          m.y = H * (0.45 + R() * 0.3);
        }
        g2.globalAlpha = (0.25 + 0.25 * Math.sin(t / 700 + m.ph)) * (m.warm ? 1 : 0.6);
        g2.fillStyle = m.warm ? "#ffb066" : "#ffe7b0";
        g2.beginPath();
        g2.arc(m.x, m.y, m.r, 0, 6.283);
        g2.fill();
      }
      g2.globalCompositeOperation = "source-over";
      g2.globalAlpha = 1;
    }
    raf2 = requestAnimationFrame(frame2);
    return () => {
      on = false;
      cancelAnimationFrame(raf2);
    };
  }

  // app/teach.js
  var NEW = {
    0: { icon: "flow", title: "\uD750\uB984", lines: ["\uCE74\uB4DC \uC624\uB978\uCABD \uC704\uC5D0 <b>\uC5F0\uB3C4</b>\uAC00 \uC788\uC2B5\uB2C8\uB2E4. \uC5F0\uB3C4\uAC00 <b>\uAC19\uAC70\uB098 \uB2A6\uC740</b> \uCE74\uB4DC\uB97C \uC774\uC5B4 \uB0B4\uBA74 \uD750\uB984\uC774 \uC62C\uB77C \uCE74\uB4DC\uAC00 \uAC15\uD574\uC9D1\uB2C8\uB2E4."], pic: ["346", "375", "384"], join: "\u2192" },
    2: { icon: "bond", title: "\uC778\uC5F0 \uC77C\uACA9", lines: ["<b>\uC9DD</b> \uD45C\uC2DC\uAC00 \uC788\uB294 \uB450 \uCE74\uB4DC\uB97C \uAC19\uC740 \uD134\uC5D0 \uB0B4\uBA74 <b>\uD070 \uACF5\uACA9</b>\uC774 \uD55C \uBC88 \uB354 \uB098\uAC11\uB2C8\uB2E4. \uC9DD\uC740 \uC5ED\uC0AC\uC5D0\uC11C \uC2E4\uC81C\uB85C \uC774\uC5B4\uC9C4 \uC778\uBB3C\uACFC \uC720\uBB3C\uC785\uB2C8\uB2E4."], pic: ["\uADFC\uCD08\uACE0\uC655", "\uACE0\uD765"], join: "+" }
  };
  function ruleCard(app2, R, enc) {
    const n = R.teach ? NEW[R.at] : null;
    if (!n && !enc.rule) return Promise.resolve();
    return new Promise((done) => {
      const close = () => {
        sfx.select();
        box.remove();
        done();
      };
      const box = h("div", { class: "teach" }, h(
        "div",
        { class: "teach-box paper" },
        n ? h("div", { class: "tc-new" }, h("i", {}, "\uC0C8 \uADDC\uCE59"), h("h2", { html: `${icon(n.icon)} ${n.title}` }), n.lines.map((l) => h("p", { html: l })), h("div", { class: "tc-pic" }, n.pic.map((x, k2) => [k2 ? h("span", {}, n.join) : null, h("b", {}, x)]))) : null,
        h("div", { class: "tc-rule" }, h("i", {}, "\uC774 \uC2F8\uC6C0\uC758 \uADDC\uCE59"), h("h2", {}, enc.rule.name), h("p", {}, enc.rule.text)),
        h("button", { class: "btn gold", onclick: close }, "\uC2DC\uC791")
      ));
      $("#scene").firstElementChild.append(box);
      box.addEventListener("click", (e) => e.stopPropagation());
    });
  }

  // app/fight.js
  var NEEDS_TARGET = /* @__PURE__ */ new Set(["dmg", "lower", "perFlow", "strikeBack"]);
  var targeted = (d) => (d.fx || []).some((o) => NEEDS_TARGET.has(o.op));
  var GROUND = 648;
  var HERO_X = { gombi: 128, luna: 352, tai: 590 };
  var FIGHT_PICS = {
    ink_slash: "img/fx/ink_slash.webp",
    ink_stroke_h: "img/fx/ink_stroke_h.webp",
    ink_splash: "img/fx/ink_splash.webp",
    ink_circle: "img/fx/ink_circle.webp",
    fx_dust: "img/fx/fx_dust.webp",
    fx_lotus: "img/fx/fx_lotus.webp",
    fx_wall: "img/fx/fx_wall.webp",
    fx_arrows: "img/fx/fx_arrows.webp",
    fx_scroll: "img/fx/fx_scroll.webp",
    fx_compass: "img/fx/fx_compass.webp",
    fx_shield: "img/fx/fx_shield.webp",
    fx_seal: "img/fx/fx_seal.webp",
    fx_book: "img/fx/fx_book.webp"
  };
  function fightScene(app2) {
    const R = app2.R, T = ctx.T;
    if (!app2.S) {
      app2.S = startFight(ctx, R);
      app2.fui = { sel: null, busy: false, strip: [], intro: false, seenSig: {} };
    }
    const S = app2.S, ui = app2.fui, rnd = rngOf(R), enc = ctx.enc[R.room.enc], node = room(ctx, R);
    const needsTarget = (d) => targeted(d) || !!partner(S, d);
    const root2 = $("#scene");
    const n = S.enemies.length, foeX = (i) => 1010 + 870 * (i + 0.5) / n;
    const heroEls = {}, forceEls = [];
    const stage = h(
      "div",
      { class: "stage" },
      h("img", { class: "bg", src: bgOf(R.room.enc), draggable: "false" }),
      h("canvas", { class: "amb", width: 960, height: 540 }),
      h("div", { class: "bg-shade" }),
      h("div", { class: "heroes" }, ["gombi", "luna", "tai"].map((k2) => heroEls[k2] = h("img", { class: "hero h-" + k2, src: `img/hero/${k2}_idle.webp`, draggable: "false", style: `left:${HERO_X[k2]}px;top:${GROUND}px;animation-delay:${-Math.random() * 3}s` }))),
      S.enemies.map((e, i) => {
        const all = kitOf(e.name), kit = n > 1 ? { back: all.back.slice(i, i + 1).map((u) => [u[0], 10, u[2]]), front: all.front.slice(i, i + 2).map((u, k2) => [u[0], (k2 - 0.5) * 145, u[2]]) } : all, sc = n > 1 ? 0.8 : e.maxHp >= 100 ? 1.12 : 1;
        const row = (list, cls, dy) => h("div", { class: "rank " + cls }, list.map(([f, dx, s], k2) => h("img", {
          class: "unit",
          src: `img/force/${f}.webp`,
          draggable: "false",
          style: `left:${dx * sc}px;top:${dy}px;--s:${s * sc};animation-duration:${1.7 + Math.random() * 0.9}s;animation-delay:${-Math.random() * 2}s;--i:${k2}`
        })));
        const el3 = h("div", { class: "force", style: `left:${foeX(i)}px;top:${GROUND}px` }, row(kit.back, "back", -46), row(kit.front, "front", 0));
        forceEls.push(el3);
        return el3;
      })
    );
    const hud = h("div", { class: "hud" });
    const el2 = h("div", { class: `fight room-${node.type}`, onclick: onField }, stage, hud);
    root2.replaceChildren(el2);
    mount(stage);
    preload(FIGHT_PICS);
    const stopAmbient = startAmbient(stage.querySelector(".amb"));
    music.play(node.type === "boss" ? "boss" : "fight");
    const heroPos = (k2) => ({ x: HERO_X[k2], y: GROUND - 170 });
    const env = (i, extra) => ({
      ground: GROUND,
      team: { x: 300, y: GROUND - 170 },
      hero: { tai: heroPos("tai"), gombi: heroPos("gombi"), luna: heroPos("luna") },
      foe: { x: foeX(i), y: GROUND - 190 },
      flow: S.p.flow,
      pose,
      lunge,
      forceCharge,
      k: i,
      ...extra
    });
    function pose(k2, p, ms) {
      const im = heroEls[k2];
      if (!im) return;
      im.src = `img/hero/${k2}_${p}.webp`;
      im.classList.add("act");
      clearTimeout(im._t);
      im._t = setTimeout(() => {
        im.src = `img/hero/${k2}_idle.webp`;
        im.classList.remove("act");
      }, ms);
    }
    function lunge(k2, dx, ms) {
      const im = heroEls[k2];
      if (!im) return;
      im.style.setProperty("--lx", dx + "px");
      im.classList.add("lunge");
      setTimeout(() => im.classList.remove("lunge"), ms);
    }
    function forceCharge(i, ms) {
      const f = forceEls[i];
      if (!f) return;
      f.classList.add("charge");
      setTimeout(() => f.classList.remove("charge"), ms + 260);
    }
    function forceHit(i, lost, e) {
      const f = forceEls[i];
      if (!f) return;
      f.classList.remove("hit", "hit-big");
      void f.offsetWidth;
      f.classList.add(lost >= 14 ? "hit-big" : "hit");
      const units = [...f.querySelectorAll(".rank.back .unit"), ...f.querySelectorAll(".rank.front .unit")], nb = f.querySelectorAll(".rank.back .unit").length, keep = e.hp <= 0 ? 0 : Math.max(Math.min(2, units.length), Math.ceil(units.length * e.hp / e.maxHp));
      const outer = (a, m) => Array.from({ length: m }, (_, k2) => a + (k2 % 2 ? m - 1 - (k2 >> 1) : k2 >> 1)), order = [...outer(0, nb), ...outer(nb, units.length - nb)];
      order.slice(0, units.length - keep).forEach((k2) => units[k2] && units[k2].classList.add("gone"));
      if (e.hp <= 0) {
        f.classList.add("retreat");
        retreat(env(i));
      }
    }
    const intentEl = (e) => {
      const it = intentOf(e), parts = [];
      if (it.stun) return h("div", { class: "intent stun", "data-tip": "<b>\uD754\uB4E4\uB9BC</b><br>\uC774\uBC88 \uD134\uC5D0\uB294 \uC544\uBB34 \uD589\uB3D9\uB3C4 \uD558\uC9C0 \uBABB\uD569\uB2C8\uB2E4" }, h("em", {}, "\uD754\uB4E4\uB9BC"), h("span", {}, h("b", {}, "\uACF5\uACA9 \uBABB \uD568")));
      if (it.raw > 0) parts.push(h("span", { class: "in-atk", html: `${icon("dmg")}<b>${it.per}</b>${it.hits > 1 ? `<i>\xD7 ${it.hits}\uBC88</i>` : ""}${e.low ? `<s>${it.rawPer}</s>` : ""}` }));
      if (it.def) parts.push(h("span", { class: "in-def", html: `${icon("shield")}<b>${it.def}</b>` }));
      if (it.buff) parts.push(h("span", { class: "in-buff", html: `${icon("buff")}<b>+${it.buff}</b>` }));
      const tip = [it.raw > 0 ? `\uACF5\uACA9: \uD53C\uD574 ${it.per}${it.hits > 1 ? `\uC529 ${it.hits}\uBC88 (\uD569\uACC4 ${it.atk})` : ""}${e.low ? ` \u2014 ${it.rawPer}\uC5D0\uC11C \uB0AE\uCDA4` : ""}` : "", it.def ? `\uBC29\uBE44: \uBCF4\uD638\uB9C9 ${it.def}` : "", it.buff ? `\uAC15\uD654: \uC774\uD6C4 \uACF5\uACA9\uC774 \uD55C \uBC88\uC5D0 +${it.buff}` : ""].filter(Boolean).join("<br>");
      return h("div", { class: "intent" + (it.raw > 0 ? " atk" : ""), "data-tip": `<b>\uB2E4\uC74C \uD589\uB3D9</b><br>${tip}` }, h("em", {}, it.raw > 0 ? "\uACF5\uACA9 \uC900\uBE44" : it.def ? "\uBC29\uBE44" : "\uAC15\uD654"), parts);
    };
    const foeEl = (e, i, pv) => {
      const dead = e.hp <= 0, lost = pv ? Math.max(0, e.hp - Math.max(0, pv.enemies[i].hp)) : 0;
      return h(
        "div",
        {
          class: `foe${dead ? " dead" : ""}${ui.sel !== null && !dead ? " target" : ""}`,
          "data-foe": i,
          style: `left:${foeX(i)}px`,
          onclick: (ev) => {
            ev.stopPropagation();
            onFoe(i);
          },
          onmouseenter: () => {
            if (ui.sel !== null && ui.hover !== i && !ui.busy) {
              ui.hover = i;
              draw();
            }
          }
        },
        dead ? h("div", { class: "intent gone" }, "\uBB3C\uB7EC\uB0A8") : intentEl(e),
        h("div", { class: "foe-hit" }),
        h(
          "div",
          { class: "foe-plate" },
          h("div", { class: "foe-name" }, e.name2 || e.name),
          h(
            "div",
            { class: "bar foe-bar" },
            h("div", { class: "fill", style: `width:${100 * Math.max(0, e.hp) / e.maxHp}%` }),
            lost ? h("div", { class: "ghost", style: `left:${100 * Math.max(0, e.hp - lost) / e.maxHp}%;width:${100 * lost / e.maxHp}%` }) : null,
            h("span", {}, `\uAE30\uC138 ${Math.max(0, e.hp)} / ${e.maxHp}`, lost ? h("b", { class: "pv" }, ` \u2212${lost}`) : null)
          ),
          h(
            "div",
            { class: "foe-st" },
            e.gate ? h("span", { class: "st-gate", html: `${icon("hold")}\uC131\uBB38 ${e.gate}`, "data-tip": "<b>\uC131\uBB38</b><br>\uC131\uBB38\uC774 \uBB34\uB108\uC838\uC57C \uC0C1\uB300\uC5D0\uAC8C \uD53C\uD574\uAC00 \uAC11\uB2C8\uB2E4" }) : null,
            e.shield ? h("span", { class: "st-def", html: `${icon("shield")}${e.shield}`, "data-tip": "<b>\uBC29\uBE44</b><br>\uC774 \uC0C1\uB300\uC758 \uBCF4\uD638\uB9C9. \uC774 \uC0C1\uB300\uC758 \uB2E4\uC74C \uCC28\uB840\uC5D0 \uC0AC\uB77C\uC9D1\uB2C8\uB2E4" }) : null,
            e.low ? h("span", { class: "st-par", html: `\uACF5\uACA9 \u2212${e.low}`, "data-tip": "<b>\uACF5\uACA9 \uB0AE\uCD94\uAE30</b><br>\uC774\uBC88 \uD134\uC5D0 \uC774 \uC0C1\uB300\uC758 \uACF5\uACA9 \uD55C \uBC88 \uD55C \uBC88\uC774 \uADF8\uB9CC\uD07C \uC57D\uD574\uC9D1\uB2C8\uB2E4" }) : null,
            e.str ? h("span", { class: "st-buf", html: `${icon("buff")}+${e.str}`, "data-tip": "<b>\uAC15\uD654</b><br>\uACF5\uACA9 \uD55C \uBC88\uB9C8\uB2E4 \uD53C\uD574\uAC00 \uB298\uC5B4\uB0A9\uB2C8\uB2E4" }) : null
          )
        )
      );
    };
    function preview() {
      if (ui.sel === null || !canPlay(S, ui.sel)) return null;
      const c = clone(S);
      c.sim = true;
      try {
        play(c, ui.sel, defaultTarget(ui.hover), null);
      } catch (_) {
        return null;
      }
      return c;
    }
    const defaultTarget = (pref) => pref !== void 0 && pref !== null && S.enemies[pref] && S.enemies[pref].hp > 0 ? pref : S.enemies.findIndex((e) => e.hp > 0);
    function draw() {
      const p = S.p, pv = preview(), inc = incoming(S), incPv = pv ? incoming(pv) : inc;
      const shield = pv ? pv.p.shield : p.shield, net = Math.max(0, incPv - shield), lethal = net >= p.hp;
      const goal = S.objective.type === "hold" ? `\uBC84\uD2F0\uAE30 ${Math.min(S.turn, S.objective.turns)} / ${S.objective.turns}\uD134` : "\uBB3C\uB9AC\uCE58\uAE30";
      const hand = S.hand.map((c, i) => {
        const d = ctx.cards[c.id], fa = flowAfter(S, d), ok = canPlay(S, i);
        const ce = cardEl(c, {
          add: d.flow && ["dmg", "dmgAll", "shield"].includes(d.fx[0].op) ? fa.flow * flowPer(S) : 0,
          flow: d.flow ? fa : null,
          bond: partner(S, d) ? bondDmg(S) + (mod(S, "bondTwice") ? " \xD7 2" : "") : null,
          mate: S.bonds ? S.hand.filter((x2, k2) => k2 !== i && d.bonds.includes(x2.id)).map((x2) => NAMES[x2.id])[0] || null : null,
          cost: cost(S, c),
          dis: !ok,
          sel: ui.sel === i
        });
        const m = S.hand.length, w = Math.min(214, 1260 / Math.max(m, 1)), x = 660 - m * w / 2 + i * w + (w - 208) / 2, mid = (m - 1) / 2;
        ce.style.left = x + "px";
        ce.style.zIndex = 10 + i;
        ce.style.setProperty("--tilt", (i - mid) * 2.2 + "deg");
        ce.style.setProperty("--drop", Math.abs(i - mid) ** 2 * 2.5 + "px");
        ce.addEventListener("click", (ev) => {
          ev.stopPropagation();
          onCard(i);
        });
        ce.addEventListener("contextmenu", (ev) => {
          ev.preventDefault();
          app2.showDetail(c.id, c.up);
        });
        return ce;
      });
      el2.classList.toggle("low", p.hp <= T.player.hp * 0.3);
      hud.replaceChildren(
        h(
          "div",
          { class: "topbar" },
          h("div", { class: "tb-stamps" }, S.stamps.map((id) => stampEl(id))),
          h("div", { class: "tb-title" }, h("b", {}, `${enc.year}\uB144`), h("span", {}, enc.title), h("em", {}, `${enc.side} \uD3B8`), h("i", { class: "goal" + (S.objective.type === "hold" ? " hold" : ""), html: `${icon(S.objective.type === "hold" ? "hold" : "fight")} ${goal}` })),
          h("button", { class: "tb-btn", html: `${icon("deck")} \uB371 ${R.deck.length}`, onclick: (e) => {
            e.stopPropagation();
            app2.showDeck();
          } }),
          needButton() ? h("button", { class: "tb-btn fsbtn", html: icon("full"), "aria-label": "\uC804\uCCB4 \uD654\uBA74", onclick: (e) => {
            e.stopPropagation();
            toggleFull(app2.toast);
          } }) : null,
          h("button", { class: "tb-btn", html: icon("pause"), onclick: (e) => {
            e.stopPropagation();
            app2.showPause();
          } })
        ),
        h(
          "div",
          { class: "team" },
          h("div", { class: "team-name" }, "\uD0D0\uD5D8\uB300", h("span", { class: "tb-hp", html: `${icon("heal")}<b>${p.hp}</b>/${p.maxHp}`, "data-tip": "<b>\uAE30\uC6B4</b><br>\uD0D0\uD5D8\uB300\uC758 \uCCB4\uB825. 0\uC774 \uB418\uBA74 \uD0D0\uD5D8\uC774 \uB05D\uB0A9\uB2C8\uB2E4" })),
          h(
            "div",
            { class: "bar team-bar" },
            h("div", { class: "fill", style: `width:${100 * p.hp / p.maxHp}%` }),
            net > 0 ? h("div", { class: "ghost", style: `left:${100 * Math.max(0, p.hp - net) / p.maxHp}%;width:${100 * Math.min(net, p.hp) / p.maxHp}%` }) : null,
            h("span", {}, `\uAE30\uC6B4 ${p.hp} / ${p.maxHp}`)
          ),
          h(
            "div",
            { class: "team-st" },
            h("span", { class: "st-def" + (shield ? "" : " zero"), html: `${icon("shield")}<b>${shield}</b>`, "data-tip": "<b>\uBCF4\uD638\uB9C9</b><br>\uBC1B\uB294 \uD53C\uD574\uB97C \uB9C9\uC2B5\uB2C8\uB2E4. \uB0B4 \uB2E4\uC74C \uD134\uC774 \uC2DC\uC791\uB420 \uB54C \uC0AC\uB77C\uC9D1\uB2C8\uB2E4" }),
            p.nextEnergy ? h("span", { class: "st-buf" }, `\uB2E4\uC74C \uD134 \uBCC4\uBE5B +${p.nextEnergy}`) : null,
            p.nextShield ? h("span", { class: "st-def" }, `\uB2E4\uC74C \uD134 ${p.nextShield}`) : null
          )
        ),
        enc.rule ? h("div", { class: "rulebox" }, h("b", {}, enc.rule.name), h("span", {}, enc.rule.text)) : null,
        h("div", { class: "lead", "data-tip": `<b>${enc.leadName}</b><br>\uC774 \uC2F8\uC6C0\uC5D0\uC11C \uD0D0\uD5D8\uB300\uAC00 \uACC1\uC5D0 \uC120 \uC778\uBB3C\uC785\uB2C8\uB2E4` }, h("i", { style: picStyle(enc.lead) }), h("span", {}, "\uACC1\uC5D0 \uC120 \uC778\uBB3C"), h("b", {}, enc.leadName)),
        h(
          "div",
          { class: "incoming" + (lethal ? " lethal" : "") + (inc === 0 ? " calm" : ""), "data-tip": "<b>\uC774\uBC88 \uD134\uC774 \uB05D\uB098\uBA74 \uBC1B\uC744 \uD53C\uD574</b><br>\uC0C1\uB300\uC758 \uACF5\uACA9 \uD569\uACC4\uC5D0\uC11C \uB0B4 \uBCF4\uD638\uB9C9\uC744 \uBE80 \uAC12\uC785\uB2C8\uB2E4" },
          h("div", { class: "inc-l" }, "\uBC1B\uC744 \uD53C\uD574"),
          h("div", { class: "inc-n" }, incPv !== inc ? h("s", {}, inc) : null, h("b", {}, incPv), h("i", {}, ` \u2212 \uBCF4\uD638\uB9C9 ${shield} = `), h("em", {}, net)),
          lethal ? h("div", { class: "inc-w" }, "\uB9C9\uC9C0 \uBABB\uD558\uBA74 \uD0D0\uD5D8\uC774 \uB05D\uB0A9\uB2C8\uB2E4") : null
        ),
        h("div", { class: "foes n" + S.enemies.length, style: "--n:" + S.enemies.length }, S.enemies.map((e, i) => foeEl(e, i, pv))),
        h("div", { class: "displays" }, [0, 1, 2].map((k2) => {
          const c = S.displays[k2];
          return c ? h("div", { class: "slot full", style: picStyle(c.id), "data-tip": `<b>${NAMES[c.id]}</b> <i>\uC804\uC2DC</i><br>${ctx.cards[c.id].modText}`, onclick: (e) => {
            e.stopPropagation();
            app2.showDetail(c.id, c.up);
          } }) : h("div", { class: "slot", "data-tip": "<b>\uC804\uC2DC\uB300</b><br>\uC720\uBB3C \uCE74\uB4DC\uB97C \uB193\uB294 \uC790\uB9AC. 3\uCE78" }, "\uC804\uC2DC");
        })),
        h(
          "div",
          { class: "strip", "data-tip": "<b>\uC5F0\uD45C</b><br>\uC5F0\uB3C4\uAC00 \uAC19\uAC70\uB098 \uB2A6\uC740 \uCE74\uB4DC\uB97C \uC774\uC5B4 \uB0B4\uBA74 \uD750\uB984\uC774 \uC624\uB974\uACE0, \uADF8 \uCE74\uB4DC\uC758 \uC218\uCE58\uAC00 \uD750\uB984\uB9CC\uD07C \uCEE4\uC9D1\uB2C8\uB2E4. \uC55E\uC120 \uC5F0\uB3C4 \uCE74\uB4DC\uB97C \uB0B4\uBA74 \uD750\uB984\uC774 \uB04A\uAE41\uB2C8\uB2E4. \uD750\uB984\uC740 \uCD5C\uB300 4\uC774\uACE0 \uB2E4\uC74C \uD134\uC5D0\uB3C4 \uC774\uC5B4\uC9D1\uB2C8\uB2E4" },
          h("div", { class: "strip-cap" }, "\uC5F0\uD45C"),
          h("div", { class: "strip-tiles" }, ui.strip.slice(-10).map((t) => h("div", { class: "tile" + (t.change === "break" || t.change === "back" ? " brk" : "") }, h("b", {}, t.label), h("span", {}, t.name)))),
          ui.strip.length ? null : h("div", { class: "strip-empty" }, "\uC5F0\uB3C4 \uCE74\uB4DC\uB97C \uC2DC\uAC04 \uC21C\uC11C\uB300\uB85C \uB0B4\uBA74 \uD750\uB984\uC774 \uC624\uB985\uB2C8\uB2E4"),
          h("div", { class: "flowbox f" + p.flow }, h("span", {}, "\uD750\uB984"), h("b", {}, p.flow), h("i", {}, p.flow ? `+${p.flow * flowPer(S)}` : ""), p.lastYear !== null ? h("em", {}, `${p.lastYear < 0 ? "BC " + -p.lastYear : p.lastYear}\uB144 \uC774\uD6C4`) : null)
        ),
        h("div", { class: "energy", "data-tip": "<b>\uBCC4\uBE5B</b><br>\uCE74\uB4DC\uB97C \uB0B4\uB294 \uB370 \uC501\uB2C8\uB2E4. \uB9E4 \uD134 3" }, h("b", {}, p.energy), h("span", {}, "\uBCC4\uBE5B")),
        h("div", { class: "pile pile-draw", "data-tip": "\uBF51\uC744 \uCE74\uB4DC \uB354\uBBF8 (\uB20C\uB7EC\uC11C \uBCF4\uAE30)", onclick: (e) => {
          e.stopPropagation();
          app2.showPile("\uBF51\uC744 \uCE74\uB4DC", [...S.draw].sort((a, b) => a.id.localeCompare(b.id)));
        } }, h("b", {}, S.draw.length), "\uBF51\uC744 \uCE74\uB4DC"),
        h("div", { class: "pile pile-disc", "data-tip": "\uBC84\uB9B0 \uCE74\uB4DC \uB354\uBBF8 (\uB20C\uB7EC\uC11C \uBCF4\uAE30)", onclick: (e) => {
          e.stopPropagation();
          app2.showPile("\uBC84\uB9B0 \uCE74\uB4DC", S.discard);
        } }, h("b", {}, S.discard.length), "\uBC84\uB9B0 \uCE74\uB4DC"),
        h("button", { class: "endturn" + (S.hand.some((_, i) => canPlay(S, i)) ? "" : " ready"), onclick: (e) => {
          e.stopPropagation();
          onEnd();
        } }, h("b", {}, "\uD134"), h("b", {}, "\uB05D\uB0B4\uAE30"), h("i", {}, "E")),
        h("div", { class: "hand" }, hand)
      );
      forceEls.forEach((f, i) => f.classList.toggle("aimed", ui.sel !== null && S.enemies[i].hp > 0 && (alive(S).length === 1 || ui.hover === i)));
    }
    function onCard(i) {
      if (ui.busy || S.over) return;
      if (!canPlay(S, i)) {
        sfx.deny();
        app2.toast("\uBCC4\uBE5B\uC774 \uBD80\uC871\uD569\uB2C8\uB2E4");
        return;
      }
      if (ui.sel === i) {
        const d = ctx.cards[S.hand[i].id];
        if (needsTarget(d) && alive(S).length > 1) {
          app2.toast("\uC0C1\uB300\uB97C \uACE0\uB974\uC138\uC694");
          return;
        }
        doPlay(i, defaultTarget());
      } else {
        ui.sel = i;
        ui.hover = null;
        sfx.select();
        draw();
        app2.hint("second", "\uACE0\uB978 \uCE74\uB4DC\uB97C \uD55C \uBC88 \uB354 \uB204\uB974\uAC70\uB098 \uC0C1\uB300\uB97C \uB204\uB974\uBA74 \uCE74\uB4DC\uB97C \uB0C5\uB2C8\uB2E4. \uC624\uB978\uCABD \uB204\uB984: \uCE74\uB4DC \uC790\uC138\uD788 \uBCF4\uAE30");
      }
    }
    function onFoe(i) {
      if (ui.busy || ui.sel === null || S.enemies[i].hp <= 0) return;
      doPlay(ui.sel, i);
    }
    function onField() {
      if (ui.busy || ui.sel === null) return;
      const d = ctx.cards[S.hand[ui.sel].id];
      if (!needsTarget(d) || alive(S).length === 1) doPlay(ui.sel, defaultTarget());
      else {
        ui.sel = null;
        draw();
      }
    }
    async function cutIn(c, d) {
      const first = !ui.seenSig[c.id];
      ui.seenSig[c.id] = 1;
      const box = h(
        "div",
        { class: "cutin" + (first ? "" : " short") + (d.grade !== void 0 ? " g" + d.grade : "") },
        h("div", { class: "ci-band" }),
        h("div", { class: "ci-pic", style: picStyle(c.id) }),
        h("div", { class: "ci-txt" }, d.grade ? h("em", { class: "ci-grade" }, gradeTip(d.grade)) : null, h("i", {}, d.yearLabel + (d.free ? "" : "\uB144")), h("b", {}, d.name), h("span", {}, d.sig))
      );
      $("#fx").append(box);
      sfx.cutin && sfx.cutin();
      if (d.grade === 4) burst({ x: 516, y: 400, n: first ? 46 : 20, speed: [200, 900], colors: ["#f2cf73", "#ffe9a6", "#d59a2b", "#fff6d6"], shape: "scrap", size: [5, 14], gravity: 420, life: [700, 1500], z: 70 });
      await wait(first ? 780 : 400);
      box.classList.add("out");
      setTimeout(() => box.remove(), 300);
    }
    async function strikeShow(c, v, b) {
      const pic2 = (id, k2) => h("div", { class: "bs-pic bs-" + k2, style: picStyle(id) }, h("span", {}, NAMES[id]));
      const box = h("div", { class: "bstrike" }, h("div", { class: "bs-band" }), pic2(v.bond, "a"), pic2(c.id, "b"), h("div", { class: "bs-txt" }, "\uC778\uC5F0 \uC77C\uACA9"));
      $("#fx").append(box);
      sfx.cutin && sfx.cutin();
      sfx.bond();
      burst({ x: 960, y: 420, n: 50, speed: [250, 1100], colors: ["#f2cf73", "#ffe9a6", "#d59a2b", "#fff6d6"], shape: "scrap", size: [5, 16], gravity: 500, life: [600, 1300], z: 70 });
      await wait(760);
      box.classList.add("out");
      setTimeout(() => box.remove(), 260);
      for (const k2 of ["tai", "gombi", "luna"]) {
        pose(k2, k2 === "gombi" ? "guard" : k2 === "luna" ? "cast" : "attack", 620);
        lunge(k2, 150, 300);
      }
      S.enemies.forEach((e, k2) => {
        const lost = v.pre[k2] - (Math.max(0, e.hp) + e.shield + e.gate);
        if (lost <= 0) return;
        const at = { x: foeX(k2), y: GROUND - 250 };
        stroke("ink_slash", { x: at.x, y: at.y + 40, w: 720, h: 470, color: "#f2cf73", life: 640, write: 0.2, alpha: 0.95, z: 62 });
        glow({ x: at.x, y: at.y + 40, r0: 90, r1: 560, color: "rgba(255,214,120,.95)", life: 560, alpha: 0.8, z: 55 });
        pop(at, "\u2212" + lost, "dmg huge");
        forceHit(k2, lost, e);
        if (b.enemies[k2].hp > 0 && e.hp <= 0) pop({ x: at.x, y: at.y - 90 }, "\uBB3C\uB7EC\uB0A8", "out");
      });
      sfx.hit(26);
      shake(24);
      punch();
      await wait(260);
    }
    async function doPlay(i, t) {
      ui.busy = true;
      const c = S.hand[i], d = ctx.cards[c.id], b = clone(S), fa = flowAfter(S, d);
      const nodeEl = $$(".hand .card")[i], teamEl = $(".team");
      play(S, i, t, rnd);
      const sum = (e) => Math.max(0, e.hp) + e.shield + e.gate, ti = t >= 0 ? t : 0, lostOf = (k2) => {
        const eb = b.enemies[k2], e = S.enemies[k2];
        return sum(eb) - sum(e);
      }, strike = S.ev.find((x) => x.bond), cardLost = (k2) => strike ? sum(b.enemies[k2]) - strike.pre[k2] : lostOf(k2);
      const total = S.enemies.reduce((s, _e, k2) => s + Math.max(0, cardLost(k2)), 0);
      fly(nodeEl, d.type === "DISPLAY" ? { x: 180, y: 735 } : { x: 520, y: 420 });
      sfx.play();
      ui.sel = null;
      ui.hover = null;
      if (d.flow) ui.strip.push({ label: d.yearLabel, name: d.name, change: fa.change });
      hud.classList.add("acting");
      if (d.sig) await cutIn(c, d);
      await playCard(d, env(ti, { dmg: total, shield: S.p.shield - b.p.shield, slot: { x: 90 + 92 * Math.max(0, S.displays.length - 1), y: 735 } }));
      let big = 0;
      S.enemies.forEach((e, k2) => {
        const eb = b.enemies[k2], lost = cardLost(k2), at = { x: foeX(k2), y: GROUND - 230 };
        if (lost > 0) {
          pop(at, "\u2212" + lost, "dmg" + (lost >= 16 ? " huge" : lost >= 10 ? " big" : ""));
          forceHit(k2, lost, strike ? { hp: Math.max(1, e.hp), maxHp: e.maxHp } : e);
          big = Math.max(big, lost);
        }
        if (e.low > eb.low) pop({ x: at.x, y: at.y + 70 }, "\uACF5\uACA9 \u2212" + (e.low - eb.low), "par");
        if (eb.hp > 0 && e.hp <= 0 && !strike) pop({ x: at.x, y: at.y - 80 }, "\uBB3C\uB7EC\uB0A8", "out");
      });
      if (big) {
        sfx.hit(big);
        shake(4 + big * 0.8);
        if (big >= 14) punch();
      } else if ((d.fx || []).some((o) => o.op.startsWith("lower"))) sfx.parley();
      const tp = { x: 300, y: GROUND - 300 };
      if (S.p.shield > b.p.shield) {
        pop(tp, "\uBCF4\uD638\uB9C9 +" + (S.p.shield - b.p.shield), "shd");
        sfx.shield();
      }
      if (S.p.hp > b.p.hp) pop({ x: tp.x, y: tp.y + 60 }, "\uAE30\uC6B4 +" + (S.p.hp - b.p.hp), "heal");
      if (d.flow) {
        if (fa.change === "up") {
          sfx.flow(S.p.flow);
          app2.hint("flow", "\uD750\uB984\uC774 \uC62C\uB790\uC2B5\uB2C8\uB2E4. \uC5F0\uB3C4\uAC00 \uAC19\uAC70\uB098 \uB2A6\uC740 \uCE74\uB4DC\uB97C \uC774\uC5B4 \uB0B4\uBA74 \uC218\uCE58\uAC00 \uCEE4\uC9D1\uB2C8\uB2E4. \uD750\uB984\uC740 \uB2E4\uC74C \uD134\uC5D0\uB3C4 \uC774\uC5B4\uC9D1\uB2C8\uB2E4");
        } else if (fa.change === "break") {
          sfx.flowBreak();
          pop({ x: 960, y: 700 }, "\uD750\uB984 \uB04A\uAE40", "brk");
          app2.hint("break", "\uC55E\uC120 \uC5F0\uB3C4\uC758 \uCE74\uB4DC\uB97C \uB0B4\uC11C \uD750\uB984\uC774 0\uC73C\uB85C \uB3CC\uC544\uAC14\uC2B5\uB2C8\uB2E4. \uAF2D \uD544\uC694\uD560 \uB54C\uB9CC \uB04A\uC73C\uC138\uC694");
        }
      }
      if (strike) {
        await strikeShow(c, strike, b);
        big = 99;
      }
      for (const v of S.ev) {
        if (v.gate !== void 0) {
          draw();
          sfx.boss();
          shake(16);
          burst({ x: foeX(v.gate) - 60, y: GROUND - 200, n: 60, speed: [200, 1e3], colors: ["#8a6a3c", "#5b4021", "#c9b48a", "#3a2a18"], shape: "scrap", size: [8, 26], gravity: 1300, life: [600, 1400], z: 60 });
          await banner("\uC131\uBB38\uC774 \uBB34\uB108\uC84C\uB2E4", "\uC0C1\uB300\uAC00 \uC774\uBC88 \uD134\uC5D0 \uACF5\uACA9\uD558\uC9C0 \uBABB\uD569\uB2C8\uB2E4", "win", 1200);
        }
        if (v.ambush !== void 0) {
          draw();
          sfx.drum && sfx.drum();
          shake(12);
          await banner("\uB9E4\uBCF5 \uC131\uACF5", "\uD750\uB984 4 \xB7 \uC0C1\uB300\uC758 \uB2E4\uC74C \uD589\uB3D9\uC744 \uB9C9\uC558\uC2B5\uB2C8\uB2E4", "win", 1200);
        }
        if (v.ferry) {
          pop({ x: 180, y: 830 }, "\uBCC4\uBE5B +1 \xB7 \uCE74\uB4DC 1\uC7A5", "heal");
          sfx.meter();
        }
      }
      const turned = S.enemies.find((e, k2) => e.phased && !b.enemies[k2].phased);
      if (turned) {
        draw();
        sfx.boss();
        shake(14);
        el2.classList.add("phase2");
        await banner(`${turned.name2} \uB4F1\uC7A5`, `\uBCF4\uD638\uB9C9 +${turned.phase2.shield || 0} \xB7 \uACF5\uACA9\uC774 \uAC70\uC138\uC9D1\uB2C8\uB2E4`, "boss", 1400);
      }
      if (d.type === "DISPLAY") app2.hint("display", "\uC804\uC2DC\uD55C \uC720\uBB3C\uC740 \uC774 \uC2F8\uC6C0\uC774 \uB05D\uB0A0 \uB54C\uAE4C\uC9C0 \uD6A8\uACFC\uB97C \uB0C5\uB2C8\uB2E4. \uC804\uC2DC\uB300\uB294 3\uCE78\uC785\uB2C8\uB2E4");
      void teamEl;
      await sleep(big >= 10 ? 300 : 200);
      hud.classList.remove("acting");
      ui.busy = false;
      if (S.over) return finish();
      draw();
    }
    async function onEnd() {
      if (ui.busy || S.over) return;
      ui.busy = true;
      ui.sel = null;
      sfx.turn();
      const b = clone(S);
      endTurn(S, rnd);
      $(".hand").classList.add("gone");
      hud.classList.add("acting");
      let sh = b.p.shield, hp = b.p.hp;
      const tp = { x: 300, y: GROUND - 300 };
      for (let k2 = 0; k2 < b.enemies.length; k2++) {
        const e0 = b.enemies[k2];
        if (e0.hp <= 0) continue;
        const it = intentOf(e0), fe = $$(".foe")[k2], at = { x: foeX(k2), y: GROUND - 250 };
        if (fe) fe.classList.add("act");
        await sleep(200);
        if (it.stun) pop(at, "\uACF5\uACA9\uD558\uC9C0 \uBABB\uD588\uB2E4", "par");
        if (it.raw > 0) {
          const block = Math.min(sh, it.atk), lost = it.atk - block;
          sh -= block;
          hp -= lost;
          await foeStrike(env(k2, { kind: kindOf(e0.name), from: { x: foeX(k2), y: GROUND - 190 } }), lost, block);
          if (lost > 0) {
            pop(tp, "\u2212" + lost, "hurt" + (lost >= 12 ? " huge" : ""));
            shake(7 + lost);
            sfx.foe(lost);
            Object.values(heroEls).forEach((im) => flash(im, "hurtflash"));
            if (lost >= 12) punch();
          }
          if (block > 0) {
            pop({ x: tp.x + 130, y: tp.y + 70 }, lost > 0 ? `\uB9C9\uC74C ${block}` : "\uB9C9\uC74C", "shd");
            sfx.block();
          }
          if (it.atk === 0) pop(tp, "\uACF5\uACA9\uC774 \uD1B5\uD558\uC9C0 \uC54A\uC558\uB2E4", "par");
          const tb = $(".team-bar");
          if (tb) {
            tb.firstChild.style.width = 100 * Math.max(0, hp) / b.p.maxHp + "%";
            tb.lastChild.textContent = `\uAE30\uC6B4 ${Math.max(0, hp)} / ${b.p.maxHp}`;
          }
        }
        if (it.def) {
          pop(at, "\uBC29\uBE44 " + it.def, "shd");
          ring({ x: foeX(k2), y: GROUND - 170, r0: 60, r1: 330, color: "#9cc3f2", width: 14, life: 460, blend: "lighter" });
          sfx.shield();
        }
        if (it.buff) pop(at, "\uAC15\uD654 +" + it.buff, "buf");
        await sleep(360);
        if (fe) fe.classList.remove("act");
      }
      hud.classList.remove("acting");
      ui.busy = false;
      if (S.over) return finish();
      draw();
      sfx.yourTurn && sfx.yourTurn();
      turnMark(`${S.turn}\uBC88\uC9F8 \uD134`);
      if (S.p.hp <= T.player.hp * 0.3) app2.hint("low", "\uAE30\uC6B4\uC774 \uC5BC\uB9C8 \uB0A8\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4. \uBC1B\uC744 \uD53C\uD574\uB97C \uBCF4\uACE0 \uBCF4\uD638\uB9C9\uC73C\uB85C \uB9C9\uC73C\uC138\uC694");
    }
    async function finish() {
      ui.busy = true;
      hud.classList.add("acting");
      music.stop(900);
      if (S.over === "win") {
        sfx.win();
        await sleep(500);
        await banner(enc.winText || "\uC774\uACBC\uB2E4", `${enc.year}\uB144 \xB7 ${enc.title}`, "win", 1800);
      } else {
        sfx.lose();
        Object.values(heroEls).forEach((im) => im.classList.add("down"));
        await banner("\uD0D0\uD5D8\uB300\uAC00 \uBB3C\uB7EC\uB0AC\uB2E4", `${enc.year}\uB144 \xB7 ${enc.title}`, "lose", 1900);
      }
      stopAmbient();
      clear();
      finishFight(ctx, R, S);
      app2.S = null;
      app2.fui = null;
      clearFx();
      app2.afterRoom();
    }
    app2.keys = (e) => {
      const t = $(".teach");
      if (t) {
        if (e.key === "Enter" || e.key === " ") t.querySelector(".btn").click();
        return;
      }
      if (e.key === "e" || e.key === "E" || e.key === "\u3137") onEnd();
      else if (e.key === "Escape") {
        if (ui.sel !== null) {
          ui.sel = null;
          draw();
        } else app2.showPause();
      } else if (/^[0-9]$/.test(e.key)) {
        const i = (Number(e.key) + 9) % 10;
        if (i < S.hand.length) onCard(i);
      } else if (e.key === "Enter" && !e.altKey && ui.sel !== null) onField();
    };
    app2.redraw = draw;
    draw();
    if (!ui.intro) {
      ui.intro = true;
      ui.busy = true;
      el2.classList.add("enter");
      if (node.type === "boss") sfx.boss();
      else sfx.drum && sfx.drum();
      banner(enc.title, `${enc.year}\uB144 \xB7 ${enc.side} \uD3B8 \xB7 ${S.objective.type === "hold" ? `${S.objective.turns}\uD134\uC744 \uBC84\uD168\uB77C` : "\uC0C1\uB300\uB97C \uBB3C\uB9AC\uCCD0\uB77C"}`, node.type === "boss" ? "boss" : node.type === "elite" ? "elite" : "intro", node.type === "boss" ? 2200 : 1700).then(async () => {
        el2.classList.remove("enter");
        await ruleCard(app2, R, enc);
        ui.busy = false;
        draw();
        app2.hint("start", "\uCE74\uB4DC\uB97C \uB450 \uBC88 \uB204\uB974\uAC70\uB098, \uACE0\uB978 \uB4A4 \uC0C1\uB300\uB97C \uB204\uB974\uBA74 \uB0C5\uB2C8\uB2E4. \uC0C1\uB300 \uC704\uC758 \uC22B\uC790\uAC00 \uB2E4\uC74C\uC5D0 \uBC1B\uC744 \uACF5\uACA9\uC785\uB2C8\uB2E4");
      });
    }
  }

  // app/screens.js
  var root = () => $("#scene");
  var btn = (label, onclick, cls = "") => h("button", { class: "btn " + cls, onclick: (e) => {
    e.stopPropagation();
    sfx.click();
    onclick(e);
  } }, label);
  var matesIn = (R, id) => matesOf(ctx, R, id).map((b) => NAMES[b]);
  var sceneImg = (s) => `img/scene/${s}.webp`;
  function header(app2, title, sub = "") {
    const R = app2.R;
    return h(
      "div",
      { class: "topbar" },
      h("div", { class: "tb-hp", html: `${icon("heal")}<b>${R.hp}</b>/${ctx.T.player.hp}`, "data-tip": "<b>\uAE30\uC6B4</b><br>\uD0D0\uD5D8\uB300\uC758 \uCCB4\uB825" }),
      h("div", { class: "tb-stamps" }, R.stamps.map((id) => stampEl(id))),
      h("div", { class: "tb-title" }, h("span", {}, title), sub ? h("i", { class: "goal" }, sub) : null),
      h("button", { class: "tb-btn", html: `${icon("deck")} \uB371 ${R.deck.length}`, onclick: () => app2.showDeck() }),
      needButton() ? h("button", { class: "tb-btn fsbtn", html: icon("full"), "aria-label": "\uC804\uCCB4 \uD654\uBA74", onclick: (e) => {
        e.stopPropagation();
        toggleFull(app2.toast);
      } }) : null,
      h("button", { class: "tb-btn", html: icon("pause"), onclick: () => app2.showPause() })
    );
  }
  var roomBg = (src, cls = "") => [h("img", { class: "rbg " + cls, src, draggable: "false" }), h("div", { class: "rveil " + cls })];
  var paper = (cls, ...kids) => h("div", { class: "paper " + cls }, ...kids);
  var friends = (poses = {}) => h("div", { class: "r-friends" }, ["gombi", "luna", "tai"].map((k2) => h("img", { class: "rf rf-" + k2, src: `img/hero/${k2}_${poses[k2] || "idle"}.webp`, draggable: "false" })));
  function titleScene(app2) {
    const s = app2.save, total = ctx.list.filter((c) => c.type !== "BASIC").length + ctx.stampList.length;
    const got = Object.entries(s.dex).filter(([id, v]) => v >= 2 && def2(id)).length;
    music.play("title");
    root().replaceChildren(h(
      "div",
      { class: "title2" },
      h("img", { class: "bg", src: "img/bg/hangang.webp", draggable: "false" }),
      h("div", { class: "veil" }),
      friends({ tai: "idle" }),
      h(
        "div",
        { class: "t2-box" },
        h("div", { class: "t2-small" }, "\uBCC4\uBCC4 \uD55C\uAD6D\uC0AC"),
        h("h1", {}, "\uC5F0\uD45C \uC6D0\uC815\uB300"),
        h("div", { class: "t2-sub", html: "\uCCB4\uD5D8\uD310 \xB7 <b>\uD55C\uAC15\uC758 \uAE38</b> 371\uB144 ~ 554\uB144" }),
        h(
          "div",
          { class: "t2-btns" },
          s.run ? btn("\uC774\uC5B4\uC11C \uD0D0\uD5D8", () => {
            sfx.select();
            app2.resume();
          }, "gold") : null,
          btn(s.stats.runs ? "\uC0C8 \uD0D0\uD5D8" : "\uC2DC\uC791", () => s.run ? app2.confirm("\uC9C4\uD589 \uC911\uC778 \uD0D0\uD5D8\uC744 \uBC84\uB9AC\uACE0 \uC0C8\uB85C \uC2DC\uC791\uD560\uAE4C\uC694?", () => app2.newRun()) : app2.newRun(), s.run ? "" : "gold"),
          btn(`\uD0D0\uD5D8 \uB3C4\uAC10  ${got} / ${total}`, () => dexScene(app2)),
          btn("\uC778\uBB3C \uCE74\uB4DC \uBCF4\uAE30", () => app2.showPersons()),
          btn("\uC124\uC815", () => app2.showSettings()),
          btn("\uB9CC\uB4E0 \uC774 \xB7 \uC790\uB8CC \uCD9C\uCC98", () => creditsScene(app2)),
          window.khHost ? btn("\uB05D\uB0B4\uAE30", () => window.close()) : null
        )
      ),
      needButton() ? h("button", { class: "tb-btn fsbtn fs-title", html: `${icon("full")} \uC804\uCCB4 \uD654\uBA74`, onclick: () => toggleFull(app2.toast) }) : null,
      h("div", { class: "t2-note", html: `\uC2DC\uD5D8\uD310 ${VERSION} \xB7 \uD0D0\uD5D8 ${s.stats.runs}\uBC88 \xB7 \uC644\uC8FC ${s.stats.wins}\uBC88<br>\uCCB4\uD5D8\uD310\uC785\uB2C8\uB2E4. \uADF8\uB9BC\uACFC \uBB38\uAD6C\uC758 \uACE0\uC99D\uC740 \uACC4\uC18D \uB2E4\uB4EC\uACE0 \uC788\uC2B5\uB2C8\uB2E4` })
    ));
    app2.keys = null;
  }
  var ROOM_ICON = { fight: "fight", elite: "elite", boss: "boss", rest: "rest", event: "event", dig: "dig" };
  var ROOM_KIND = { fight: "\uACA8\uB8E8\uAE30", elite: "\uD070 \uACE0\uBE44", boss: "\uC2DC\uB300\uC758 \uACE0\uBE44", rest: "\uC27C\uD130", event: "\uADF8\uB54C \uADF8 \uC21C\uAC04", dig: "\uBC1C\uAD74" };
  var roomPic = (n) => n.enc ? picStyle(ctx.enc[n.enc].lead) : n.type === "event" ? picStyle(ctx.event.lead) : n.type === "dig" ? picStyle("H055") : "";
  function roadScene(app2) {
    music.play("map");
    const R = app2.R, to = R.at + 1, n = ctx.rooms[to], e = n.enc ? ctx.enc[n.enc] : null, X = (i) => 200 + i * 217, Y = (i) => 430 + (i % 2 ? 44 : -28);
    const go = () => {
      sfx.step();
      next(ctx, R);
      app2.afterRoom();
    };
    const line = ctx.rooms.slice(1).map((_, k2) => `<path d="M${X(k2)} ${Y(k2)}Q${(X(k2) + X(k2 + 1)) / 2} ${Y(k2) + (k2 % 2 ? 60 : -60)} ${X(k2 + 1)} ${Y(k2 + 1)}" class="${k2 + 1 <= R.at ? "done" : k2 + 1 === to ? "open" : ""}"/>`).join("");
    root().replaceChildren(h(
      "div",
      { class: "map map2 road" },
      h("img", { class: "rbg", src: sceneImg("map_scroll"), draggable: "false" }),
      h("div", { class: "m-edge" }),
      header(app2, "\uD55C\uAC15\uC758 \uAE38", `${to + 1} / ${ctx.rooms.length}`),
      h("div", { class: "map-svg", html: `<svg viewBox="0 0 1920 1080">${line}</svg>` }),
      ctx.rooms.map((r, i) => {
        const pic2 = roomPic(r);
        return h(
          "div",
          { class: `node n-${r.type} l-b${i === to ? " can" : ""}${i <= R.at ? " past" : ""}`, style: `left:${X(i)}px;top:${Y(i)}px`, onclick: () => {
            if (i === to) go();
          } },
          h("div", { class: "n-ic" + (pic2 ? " pic" : ""), style: pic2 || null, html: pic2 ? "" : icon(ROOM_ICON[r.type]) }),
          pic2 ? h("div", { class: "n-mark", html: icon(ROOM_ICON[r.type]) }) : null,
          h("div", { class: "n-tag" }, h("b", { class: "n-year" }, r.year ? `${r.year}` : ROOM_KIND[r.type]), h("span", { class: "n-name" }, r.place || r.title))
        );
      }),
      R.at >= 0 ? h("img", { class: "m-party", src: "img/hero/tai_idle.webp", style: `left:${X(R.at)}px;top:${Y(R.at) - 104}px`, draggable: "false" }) : null,
      paper(
        "road-next",
        h("i", {}, `${ROOM_KIND[n.type]}${n.year ? ` \xB7 ${n.year}\uB144` : ""}`),
        h("h2", {}, n.title),
        e ? h("p", {}, h("b", {}, `${e.rule.name}: `), e.rule.text) : h("p", {}, n.type === "rest" ? "\uC26C\uC5B4\uC11C \uAE30\uC6B4\uC744 \uB418\uCC3E\uAC70\uB098 \uCE74\uB4DC 1\uC7A5\uC744 \uC775\uD799\uB2C8\uB2E4" : n.type === "dig" ? "\uC720\uBB3C \uCE74\uB4DC 3\uC7A5 \uC911 1\uC7A5\uC744 \uACE8\uB77C \uC5BB\uC2B5\uB2C8\uB2E4" : "\uC138 \uAC00\uC9C0 \uC911 \uD558\uB098\uB97C \uACE0\uB985\uB2C8\uB2E4"),
        btn("\uAC04\uB2E4", go, "gold")
      )
    ));
    app2.keys = (ev) => {
      if (ev.key === "Escape") app2.showPause();
      else if (ev.key === "Enter" && !ev.altKey) go();
    };
  }
  function deckPicker(app2, title, filter, onPick, onCancel) {
    const R = app2.R, ov = $("#overlay");
    const close = () => {
      ov.replaceChildren();
      ov.classList.remove("on");
    };
    const order = R.deck.map((c, i) => ({ c, i })).sort((a, b) => (ctx.cards[a.c.id].year ?? 99999) - (ctx.cards[b.c.id].year ?? 99999));
    ov.classList.add("on");
    ov.replaceChildren(h(
      "div",
      { class: "modal wide" },
      h("h3", {}, title),
      h("div", { class: "grid" }, order.map(({ c, i }) => {
        const ok = !filter || filter(c, i);
        const el2 = cardEl(c, { dis: !ok });
        el2.addEventListener("click", () => {
          if (!ok) {
            sfx.deny();
            return;
          }
          if (onPick) {
            sfx.select();
            close();
            onPick(i);
          } else app2.showDetail(c.id, c.up);
        });
        return el2;
      })),
      h("div", { class: "modal-btns" }, btn(onPick ? "\uCDE8\uC18C" : "\uB2EB\uAE30", () => {
        close();
        onCancel && onCancel();
      }))
    ));
  }
  var WAY = (id) => {
    const d = def2(id), o = d.fx ? d.fx[0].op : "";
    return d.type === "DISPLAY" ? "\uC804\uC2DC" : ["dmg", "dmgAll", "perFlow"].includes(o) ? "\uACF5\uACA9" : o === "shield" ? "\uB9C9\uAE30" : o.startsWith("lower") ? "\uACF5\uACA9 \uB0AE\uCD94\uAE30" : "\uD750\uB984";
  };
  function rewardScene(app2) {
    music.play("map");
    const R = app2.R, room2 = R.room;
    const next2 = () => {
      if (R.phase !== "reward") app2.afterRoom();
      else rewardScene(app2);
    };
    const stampPart = !room2.stampDone ? h(
      "div",
      { class: "rw-block" },
      h("h3", {}, "\uB2F5\uC0AC \uB3C4\uC7A5\uC744 \uD558\uB098 \uACE0\uB974\uC138\uC694 \u2014 \uADDC\uCE59\uC774 \uBC14\uB01D\uB2C8\uB2E4"),
      h("div", { class: "rw-stamps" }, room2.stamps.map((id) => h(
        "div",
        { class: "rw-stamp", "data-stamp": id, onclick: () => {
          sfx.reward();
          takeStamp(ctx, R, id);
          next2();
        } },
        stampEl(id, { big: true }),
        matesIn(R, id).length ? h("div", { class: "rw-bond", html: `${icon("bond")} \uC9DD: ${matesIn(R, id).join(", ")} \u2014 \uC774 \uCE74\uB4DC\uB97C \uB0B4\uBA74 \uC5B8\uC81C\uB098 \uC778\uC5F0 \uC77C\uACA9` }) : null
      )))
    ) : null;
    const cardPart = !room2.cardDone ? h(
      "div",
      { class: "rw-block" },
      h("h3", {}, "\uCE74\uB4DC\uB97C \uD558\uB098 \uBC1B\uC73C\uC138\uC694"),
      h("div", { class: "rw-cards" }, room2.cards.map((id) => {
        const b = matesIn(R, id);
        return h(
          "div",
          { class: "rw-card", "data-card": id },
          (() => {
            const el2 = cardEl({ id, up: false }, { big: true });
            el2.addEventListener("click", () => {
              sfx.reward();
              takeCard(ctx, R, id);
              next2();
            });
            el2.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              app2.showDetail(id, false);
            });
            return el2;
          })(),
          h("div", { class: "rw-bond" + (b.length ? "" : " none"), html: `<i>${WAY(id)}</i>` + (b.length ? `${icon("bond")} \uC9DD: ${b.join(", ")}` : "") })
        );
      })),
      btn("\uAC74\uB108\uB6F0\uAE30", () => {
        takeCard(ctx, R, null);
        next2();
      }, "skip")
    ) : null;
    root().replaceChildren(h("div", { class: "reward" }, roomBg(bgOf(room2.enc), "blur"), header(app2, "\uACA8\uB8E8\uAE30\uB97C \uB9C8\uCCE4\uB2E4", room2.stampDone ? "2 / 2" : "1 / 2"), stampPart || cardPart));
    app2.keys = null;
  }
  function digScene(app2) {
    music.play("room");
    const R = app2.R;
    root().replaceChildren(h(
      "div",
      { class: "reward dig3" },
      roomBg(sceneImg("dig_brick"), "dark"),
      header(app2, "\uBC1C\uAD74 \xB7 \uBB34\uB839\uC655\uB989", "523\uB144"),
      h("div", { class: "rw-block" }, h("h3", {}, "\uC720\uBB3C \uD558\uB098\uB97C \uACE8\uB77C \uC804\uC2DC \uCE74\uB4DC\uB85C \uC5BB\uC73C\uC138\uC694"), h("div", { class: "rw-cards" }, R.room.offer.map((id) => {
        const d = def2(id), b = matesIn(R, id);
        return h(
          "div",
          { class: "rw-card", "data-card": id },
          (() => {
            const el2 = cardEl({ id, up: false }, { big: true });
            el2.addEventListener("click", () => {
              sfx.reward();
              dig(ctx, R, id);
              app2.afterRoom();
            });
            el2.addEventListener("contextmenu", (e) => {
              e.preventDefault();
              app2.showDetail(id, false);
            });
            return el2;
          })(),
          h("div", { class: "rw-bond" + (b.length ? "" : " none"), html: b.length ? `${icon("bond")} \uC9DD: ${b.join(", ")}` : d.fact })
        );
      })))
    ));
    app2.keys = null;
  }
  function restScene(app2) {
    music.play("room");
    const R = app2.R, room2 = R.room, T = ctx.T, heal = Math.min(T.player.hp - R.hp, T.rest.heal);
    let body;
    if (!room2.done) {
      body = h(
        "div",
        { class: "rest-row" },
        h("div", { class: "rest-opt paper", "data-rest": "heal", onclick: () => {
          sfx.shield();
          restHeal(ctx, R);
          restScene(app2);
        } }, h("div", { class: "ro-ic", html: icon("heal") }), h("h3", {}, "\uC26C\uAE30"), h("p", {}, `\uAE30\uC6B4 +${heal}`), h("i", {}, `${R.hp} \u2192 ${R.hp + heal}`)),
        h(
          "div",
          { class: "rest-opt paper", "data-rest": "improve", onclick: () => deckPicker(app2, "\uC775\uD790 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694 (\uD53C\uD574\xB7\uBCF4\uD638\uB9C9 +4, \uB0AE\uCD94\uAE30 +3, \uC804\uC2DC \uCE74\uB4DC\uB294 \uBE44\uC6A9 \u22121)", (c) => canImprove(ctx, c), (i) => {
            restImprove(ctx, R, i, app2.save.settings.quiz);
            sfx.reward();
            restScene(app2);
          }, null) },
          h("div", { class: "ro-ic", html: icon("star") }),
          h("h3", {}, "\uC775\uD788\uAE30"),
          h("p", {}, "\uCE74\uB4DC 1\uC7A5\uC744 \uB354 \uAE4A\uC774 \uC775\uD799\uB2C8\uB2E4"),
          h("i", {}, app2.save.settings.quiz ? "\uD034\uC988\uB97C \uB9DE\uD788\uBA74 \uAE30\uC6B4 +5" : "\uD53C\uD574\xB7\uBCF4\uD638\uB9C9 +4")
        )
      );
    } else if (room2.quiz && room2.quiz.picked === null) {
      const q = room2.quiz;
      body = h(
        "div",
        { class: "quiz" },
        h("div", { class: "quiz-card" }, cardEl({ id: q.id, up: true }, { big: true })),
        h(
          "div",
          { class: "quiz-box paper" },
          h("div", { class: "quiz-h" }, "\uB3C4\uAC10 \uD034\uC988 \u2014 \uB9DE\uD788\uBA74 \uAE30\uC6B4 +5, \uD2C0\uB824\uB3C4 \uC783\uB294 \uAC83\uC740 \uC5C6\uC2B5\uB2C8\uB2E4"),
          h("h2", {}, q.q),
          q.options.map((o, k2) => h("button", { class: "btn quiz-opt", "data-quiz": k2, onclick: () => {
            const ok = answerQuiz(ctx, R, k2);
            ok ? sfx.right() : sfx.wrong();
            restScene(app2);
          } }, o))
        )
      );
    } else {
      const q = room2.quiz, d = room2.improved ? def2(room2.improved) : null;
      body = h(
        "div",
        { class: "rest-done" },
        room2.improved ? h("div", { class: "quiz-card" }, cardEl({ id: room2.improved, up: true }, { big: true })) : null,
        h(
          "div",
          { class: "quiz-box paper" },
          room2.improved ? h("h2", {}, `${d.name} \uCE74\uB4DC\uB97C \uC775\uD614\uB2E4`) : h("h2", {}, `\uD479 \uC26C\uC5C8\uB2E4. \uAE30\uC6B4 +${room2.healed}`),
          room2.improved && d.extra ? h("div", { class: "dex-extra" }, d.extra) : null,
          q ? h("div", { class: "quiz-res " + (q.picked === q.answer ? "ok" : "no") }, q.picked === q.answer ? `\uC815\uB2F5! \uAE30\uC6B4 +${q.bonus}` : `\uC815\uB2F5\uC740 \u300C${q.options[q.answer]}\u300D`) : null,
          btn("\uACC4\uC18D", () => {
            leaveRest(R);
            app2.afterRoom();
          }, "gold")
        )
      );
    }
    root().replaceChildren(h("div", { class: "rest" }, roomBg(sceneImg(room(ctx, R).scene), room2.done ? "dark" : ""), header(app2, room(ctx, R).title, ""), room2.done ? null : friends(), body));
    app2.keys = null;
  }
  function eventScene(app2) {
    music.play("room");
    const R = app2.R, ev = ctx.event, lead = def2(ev.lead), done = () => {
      sfx.reward();
      app2.afterRoom();
    };
    const pick = (k2) => {
      const o = ev.options[k2];
      sfx.select();
      if (o.do === "card") {
        chooseEvent(ctx, R, k2);
        done();
      } else deckPicker(app2, o.do === "improve" ? "\uC775\uD790 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694 (\uD53C\uD574\xB7\uBCF4\uD638\uB9C9 +4, \uB0AE\uCD94\uAE30 +3)" : "\uB371\uC5D0\uC11C \uBE84 \uCE74\uB4DC\uB97C \uACE0\uB974\uC138\uC694", o.do === "improve" ? (c) => canImprove(ctx, c) : null, (i) => {
        chooseEvent(ctx, R, k2, i);
        done();
      }, null);
    };
    root().replaceChildren(h(
      "div",
      { class: "event" },
      roomBg(sceneOf(ev.id)),
      header(app2, "\uADF8\uB54C \uADF8 \uC21C\uAC04", `${ev.year}\uB144`),
      h("div", { class: "ev-lead" }, h("div", { class: "ev-pic", style: picStyle(ev.lead) }), h("div", { class: "ev-name" }, lead.name)),
      paper(
        "ev-paper",
        h("div", { class: "ev-year" }, `${ev.year}\uB144`),
        h("h2", {}, ev.title),
        h("p", {}, ev.text),
        h("div", { class: "ev-fact" }, `\uB3C4\uAC10 \xB7 ${ev.fact}`),
        h("div", { class: "ev-opts" }, ev.options.map((o, k2) => h("button", { class: "btn ev-opt", "data-opt": k2, onclick: () => pick(k2) }, h("b", {}, o.label), h("i", {}, o.result))))
      )
    ));
    app2.keys = null;
  }
  function resultScene(app2, info) {
    const { R, won, fresh } = info;
    const last2 = R.room && R.room.enc ? ctx.enc[R.room.enc] : null;
    music.play(won ? "win" : "title");
    root().replaceChildren(h(
      "div",
      { class: "result res2 " + (won ? "won" : "lost") },
      roomBg(won ? "img/bg/hangang.webp" : bgOf(R.room && R.room.enc), "blur"),
      h(
        "div",
        { class: "rs-head" },
        h("div", { class: "rs-small" }, "\uD55C\uAC15\uC758 \uAE38"),
        h("h1", {}, won ? "\uC5F0\uD45C\uB97C \uC774\uC5C8\uB2E4" : "\uC7A5\uBA74\uC774 \uB2E4\uC2DC \uBA48\uCDC4\uB2E4"),
        h("p", {}, won ? "371\uB144\uC5D0\uC11C 554\uB144\uAE4C\uC9C0, \uC9C0\uC6CC\uC9C4 \uAE00\uC790\uAC00 \uB3CC\uC544\uC654\uB2E4" : last2 ? `${last2.year}\uB144 \u300C${last2.title}\u300D\uC5D0\uC11C \uBB3C\uB7EC\uB0AC\uB2E4` : "\uD0D0\uD5D8\uC744 \uBA48\uCD94\uACE0 \uBC15\uBB3C\uAD00\uC73C\uB85C \uB3CC\uC544\uC654\uB2E4")
      ),
      h(
        "div",
        { class: "res-stats" },
        [["\uACA8\uB8E8\uAE30", R.stats.fights], ["\uB0B8 \uCE74\uB4DC", R.stats.cards], ["\uAC00\uC7A5 \uAE34 \uD750\uB984", R.stats.flowMax], ["\uC778\uC5F0 \uC77C\uACA9", R.stats.bonds], ["\uAC00\uC7A5 \uD070 \uD55C \uBC29", R.stats.bigHit], ["\uB371", R.deck.length + "\uC7A5"], ["\uB2F5\uC0AC \uB3C4\uC7A5", R.stamps.length + "\uAC1C"]].map(([k2, v]) => h("div", { class: "paper" }, h("b", {}, v), h("span", {}, k2)))
      ),
      h("h3", {}, fresh.length ? `\uC0C8\uB85C \uAE30\uB85D\uD55C \uB3C4\uAC10 ${fresh.length}\uC7A5` : "\uC0C8\uB85C \uAE30\uB85D\uD55C \uB3C4\uAC10\uC740 \uC5C6\uC2B5\uB2C8\uB2E4"),
      h("div", { class: "res-dex" }, fresh.slice(0, 18).map((id, i) => h("div", { class: "mini", style: picStyle(id) + `;animation-delay:${i * 60}ms`, "data-tip": `<b>${NAMES[id]}</b>`, onclick: () => app2.showDetail(id, false) }, hasPic(id) ? null : NAMES[id].slice(0, 2)))),
      h("div", { class: "res-btns" }, btn("\uB3C4\uAC10 \uBCF4\uAE30", () => dexScene(app2)), btn("\uB2E4\uC2DC \uD0D0\uD5D8", () => app2.newRun(), "gold"), btn("\uCC98\uC74C \uD654\uBA74", () => titleScene(app2)))
    ));
    app2.keys = null;
  }
  var MUSIC_CREDITS = Object.values(window.KH_TRACKS || {}).map((t) => t.credit).filter((v, i, a) => v && a.indexOf(v) === i);
  var home = (app2) => titleScene(app2);
  function dexScene(app2) {
    const all = [...ctx.list.filter((c) => c.type !== "BASIC"), ...ctx.stampList].sort((a, b) => a.ep.localeCompare(b.ep) || a.id.localeCompare(b.id));
    const st = (id) => app2.save.dex[id] || 0, got = all.filter((c) => st(c.id) >= 2).length;
    const eps = [...new Set(all.map((c) => c.ep))];
    root().replaceChildren(h(
      "div",
      { class: "dexs" },
      roomBg("img/scene/ev_taehak.webp", "dark"),
      h("h2", {}, "\uD0D0\uD5D8 \uB3C4\uAC10"),
      h("div", { class: "sub" }, `\uD55C\uAC15\uC758 \uAE38 \xB7 \uAE30\uB85D ${got} / ${all.length}`),
      h("div", { class: "dex-list" }, eps.map((ep) => h(
        "div",
        { class: "dex-ep-row" },
        h("div", { class: "dex-epn" }, h("b", {}, ep), h("span", {}, all.find((c) => c.ep === ep).epTitle || "")),
        h("div", { class: "dex-cells" }, all.filter((c) => c.ep === ep).map((c) => {
          const s = st(c.id);
          return h(
            "div",
            { class: "cell s" + s, style: s >= 2 ? picStyle(c.id) : "", "data-tip": s === 0 ? "???" : `<b>${c.name}</b>${s === 1 ? "<br>\uC774\uB984\uB9CC \uB4E4\uC5C8\uC5B4\uC694" : s === 3 ? "<br>\uC644\uC804 \uD574\uAE08" : ""}`, onclick: () => {
              if (s >= 2) app2.showDetail(c.id, false);
              else sfx.deny();
            } },
            s === 0 ? "?" : s === 1 ? c.name.slice(0, 3) : hasPic(c.id) ? null : c.name.slice(0, 2),
            h("i", {}, c.id)
          );
        }))
      ))),
      btn("\uB3CC\uC544\uAC00\uAE30", () => home(app2), "back")
    ));
    app2.keys = (e) => {
      if (e.key === "Escape") home(app2);
    };
  }
  function creditsScene(app2) {
    const photos = Object.entries(CREDITS.credits).filter(([, c]) => c.kind === "photo");
    root().replaceChildren(h(
      "div",
      { class: "credits" },
      roomBg("img/scene/ev_taehak.webp", "dark"),
      h("h2", {}, "\uB9CC\uB4E0 \uC774 \xB7 \uC790\uB8CC \uCD9C\uCC98"),
      h(
        "div",
        { class: "cr-cols" },
        h(
          "div",
          {},
          h("h3", {}, "\uAC8C\uC784"),
          h("p", {}, "\uAE30\uD68D\xB7\uC81C\uC791: \uBCC4\uBCC4\uBAA8\uD5D8\uAC00"),
          h("p", {}, "\uC5ED\uC0AC \uC790\uB8CC: \uBCC4\uBCC4 \uD55C\uAD6D\uC0AC \u300C\uD0D0\uD5D8 \uB3C4\uAC10\u300D (KH06~KH12)"),
          h("p", {}, "\uCE74\uB4DC\uC758 \uC0AC\uC2E4 \uBB38\uAD6C\uB294 \uCD08\uC548\uC774\uBA70 \uC5ED\uC0AC \uAC80\uC218 \uC804\uC785\uB2C8\uB2E4."),
          h("h3", {}, "\uADF8\uB9BC"),
          h("p", {}, "\uC778\uBB3C\xB7\uC0C1\uC0C1 \uBCF5\uC6D0 \uADF8\uB9BC: AI \uC77C\uB7EC\uC2A4\uD2B8 (\uD55C\uC9C0 \uACF5\uC608\uD48D)"),
          h("p", {}, "\uBC30\uACBD\xB7\uAD70\uB300\xB7\uD6A8\uACFC \uADF8\uB9BC: AI \uC77C\uB7EC\uC2A4\uD2B8 (Qwen-Image-Edit, \uCD08\uC548)"),
          h("p", {}, "\uACF0\uBE44\xB7\uD0C0\uC774\xB7\uB8E8\uB098: \uBCC4\uBCC4\uBAA8\uD5D8\uAC00"),
          h("h3", {}, "\uAE00\uAF34"),
          h("p", {}, "Pretendard, Noto Serif KR, Nanum Brush Script \u2014 SIL Open Font License 1.1"),
          h("h3", {}, "\uC18C\uB9AC"),
          h("p", {}, MUSIC_CREDITS.length ? "\uC74C\uC545: " + MUSIC_CREDITS.join(" / ") : "\uC74C\uC545: \uC5C6\uC74C"),
          h("p", {}, "\uD6A8\uACFC\uC74C: \uD504\uB85C\uADF8\uB7A8\uC73C\uB85C \uD569\uC131 (\uB179\uC74C \uC74C\uC6D0\uC73C\uB85C \uBC14\uAFC0 \uC608\uC815)")
        ),
        h("div", {}, h("h3", {}, `\uC2E4\uC81C \uC0AC\uC9C4 ${photos.length}\uC810 (\uCE74\uB4DC\uC6A9\uC73C\uB85C \uD3B8\uC9D1)`), h("div", { class: "cr-list" }, photos.map(([id, c]) => h("div", {}, h("b", {}, NAMES[id]), ` \u2014 ${c.author || "?"} \xB7 ${c.licence || "?"} \xB7 ${c.file || ""}`))))
      ),
      btn("\uB3CC\uC544\uAC00\uAE30", () => home(app2), "back")
    ));
    app2.keys = (e) => {
      if (e.key === "Escape") home(app2);
    };
  }
  function settingsBox(app2, onClose) {
    const s = app2.save.settings, row = (label, el2) => h("label", { class: "set-row" }, h("span", {}, label), el2);
    const tog = (key, after) => {
      const b = h("button", { class: "btn tog" + (s[key] ? " on" : ""), onclick: () => {
        s[key] = !s[key];
        b.classList.toggle("on", s[key]);
        b.textContent = s[key] ? "\uCF2C" : "\uB054";
        after && after();
        app2.writeSave();
        sfx.click();
      } }, s[key] ? "\uCF2C" : "\uB054");
      return b;
    };
    return h(
      "div",
      { class: "modal" },
      h("h3", {}, "\uC124\uC815"),
      row("\uD6A8\uACFC\uC74C", tog("sound", () => {
        sound.on = s.sound;
      })),
      row("\uD6A8\uACFC\uC74C \uD06C\uAE30", h("input", { type: "range", min: 0, max: 100, value: Math.round(s.volume * 100), oninput: (e) => {
        s.volume = e.target.value / 100;
        sound.volume = s.volume;
        app2.writeSave();
      } })),
      row("\uBC30\uACBD\uC74C\uC545", tog("bgm", () => {
        music.on = s.bgm;
        music.volume(s.music);
      })),
      row("\uBC30\uACBD\uC74C\uC545 \uD06C\uAE30", h("input", { type: "range", min: 0, max: 100, value: Math.round((s.music ?? 0.5) * 100), oninput: (e) => {
        s.music = e.target.value / 100;
        music.volume(s.music);
        app2.writeSave();
      } })),
      row("\uC27C\uD130 \uD034\uC988", tog("quiz")),
      row("\uBE60\uB978 \uC9C4\uD589", tog("fast", () => {
        speed.fast = s.fast;
      })),
      row("\uB3C4\uC6C0\uB9D0", tog("hints")),
      window.khHost ? row("\uC804\uCCB4 \uD654\uBA74 (Alt+Enter)", h("button", { class: "btn", onclick: () => window.khHost.fullscreen() }, "\uBC14\uAFB8\uAE30")) : null,
      h("div", { class: "modal-btns" }, btn("\uB2EB\uAE30", onClose))
    );
  }

  // app/main.js
  var app = {
    save: loadSave(),
    R: null,
    S: null,
    fui: null,
    keys: null,
    redraw: null,
    dexBefore: {},
    writeSave() {
      writeSave(app.save);
    },
    newRun() {
      const seed = Date.now() ^ Math.random() * 2147483647 | 0;
      app.R = newRun(ctx, app.seedOverride ?? seed, { first: app.save.stats.wins === 0, teach: app.save.stats.runs === 0 });
      next(ctx, app.R);
      app.S = null;
      app.fui = null;
      app.dexBefore = { ...app.save.dex };
      app.afterRoom();
    },
    resume() {
      app.R = JSON.parse(JSON.stringify(app.save.run));
      app.S = null;
      app.fui = null;
      app.dexBefore = app.save.runDexBefore || { ...app.save.dex };
      app.route();
    },
    // called whenever the phase of the run may have changed: stores the run and shows the right screen
    afterRoom() {
      const R = app.R, s = app.save;
      for (const [id, v] of Object.entries(R.dex)) if ((s.dex[id] || 0) < v) s.dex[id] = v;
      if (R.phase === "won" || R.phase === "lost") {
        s.stats.runs += 1;
        if (R.phase === "won") s.stats.wins += 1;
        s.stats.bestFlow = Math.max(s.stats.bestFlow || 0, R.stats.flowMax);
        s.history.push({ t: Date.now(), won: R.phase === "won", path: R.path, log: R.log, stats: R.stats, hp: R.hp, deck: R.deck.map((c) => c.id + (c.up ? "+" : "")), stamps: R.stamps, at: R.room && R.room.enc || null, v: VERSION });
        if (s.history.length > 60) s.history.shift();
        s.run = null;
        s.runDexBefore = null;
      } else {
        s.run = JSON.parse(JSON.stringify(R));
        s.runDexBefore = app.dexBefore;
      }
      app.writeSave();
      app.route();
    },
    route() {
      $("#tip").classList.remove("on");
      $("#tip").innerHTML = "";
      const R = app.R;
      app.keys = null;
      app.redraw = null;
      closeOverlay();
      $("#toast").replaceChildren();
      if (!R) return titleScene(app);
      const p = R.phase;
      if (p === "road") roadScene(app);
      else if (p === "fight") fightScene(app);
      else if (p === "reward") rewardScene(app);
      else if (p === "dig") digScene(app);
      else if (p === "rest") restScene(app);
      else if (p === "event") eventScene(app);
      else {
        const fresh = Object.keys(R.dex).filter((id) => R.dex[id] >= 2 && (app.dexBefore[id] || 0) < 2 && def2(id));
        const info = { R, won: p === "won", fresh };
        app.R = null;
        if (info.won) sfx.win();
        resultScene(app, info);
      }
    },
    // ---- overlays ----
    showDeck() {
      deckPicker(app, `\uB371 ${app.R.deck.length}\uC7A5 (\uC5F0\uB3C4 \uC21C\uC11C)`, null, null, null);
    },
    showPile(title, cards) {
      const ov = $("#overlay");
      ov.classList.add("on");
      ov.replaceChildren(h(
        "div",
        { class: "modal wide" },
        h("h3", {}, `${title} ${cards.length}\uC7A5`),
        h("div", { class: "grid" }, cards.map((c) => cardEl(c))),
        h("div", { class: "modal-btns" }, h("button", { class: "btn", onclick: closeOverlay }, "\uB2EB\uAE30"))
      ));
    },
    // every person of the era, sorted by grade (title button of the slice)
    showPersons() {
      const ov = $("#overlay");
      ov.classList.add("on");
      const ps = ctx.list.filter((c) => c.grade !== void 0), note = ["\uB4F1\uAE09\uC744 \uB9E4\uAE30\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4", "\uC0AC\uAC74\uC5D0 \uD568\uAED8\uD55C \uC778\uBB3C. \uC775\uD788\uBA74 \uAC00\uC7A5 \uB9CE\uC774 \uC790\uB78D\uB2C8\uB2E4", "\uD55C \uC0AC\uAC74\uC774\uB098 \uC5C5\uC801\uC758 \uC911\uC2EC\uC5D0 \uC788\uB358 \uC778\uBB3C", "\uB098\uB77C\uB97C \uC138\uC6E0\uB2E4\uACE0 \uC804\uD558\uAC70\uB098 \uC81C\uB3C4\xB7\uC601\uD1A0\xB7\uBB38\uD654\uB97C \uC774\uB048 \uC778\uBB3C", "\uB098\uB77C\uC758 \uC804\uC131\uAE30\uB97C \uC5F4\uAC70\uB098 \uC2DC\uB300\uC758 \uBC29\uD5A5\uC744 \uBC14\uAFBC \uC778\uBB3C"];
      ov.replaceChildren(h(
        "div",
        { class: "modal wide g-modal" },
        h("h3", {}, `\uC778\uBB3C \uCE74\uB4DC ${ps.length}\uC7A5`),
        h("div", { class: "g-list" }, [4, 3, 2, 1, 0].map((g2) => h(
          "div",
          {},
          h("div", { class: "g-head" }, h("span", { class: "g-tag g" + g2 }, gradeTip(g2)), note[g2]),
          h("div", { class: "g-row" }, ps.filter((c) => c.grade === g2).sort((a, b) => a.year - b.year).map((c) => {
            const el2 = cardEl({ id: c.id, up: false });
            el2.addEventListener("click", () => app.showDetail(c.id, false));
            return el2;
          }))
        ))),
        h("div", { class: "modal-btns" }, h("button", { class: "btn", onclick: closeOverlay }, "\uB2EB\uAE30"))
      ));
    },
    showDetail(id, up) {
      const ov = $("#overlay"), prev = [...ov.childNodes], was = ov.classList.contains("on");
      const back = () => {
        ov.replaceChildren(...prev);
        ov.classList.toggle("on", was);
      };
      ov.classList.add("on");
      ov.replaceChildren(detailEl(id, { up, state: app.save.dex[id] || 0, onClose: back }));
    },
    showSettings() {
      const ov = $("#overlay");
      ov.classList.add("on");
      ov.replaceChildren(settingsBox(app, closeOverlay));
    },
    showPause() {
      const ov = $("#overlay");
      ov.classList.add("on");
      const b = (t, f, cls = "") => h("button", { class: "btn wide " + cls, onclick: () => {
        sfx.click();
        f();
      } }, t);
      ov.replaceChildren(h(
        "div",
        { class: "modal" },
        h("h3", {}, "\uC7A0\uC2DC \uBA48\uCDA4"),
        b("\uACC4\uC18D\uD558\uAE30", closeOverlay, "gold"),
        b("\uC124\uC815", () => app.showSettings()),
        b("\uC800\uC7A5\uD558\uACE0 \uCC98\uC74C \uD654\uBA74\uC73C\uB85C", () => {
          closeOverlay();
          app.R = null;
          app.S = null;
          app.fui = null;
          music.stop(400);
          clear();
          titleScene(app);
        }),
        b("\uD0D0\uD5D8 \uD3EC\uAE30", () => app.confirm("\uC774\uBC88 \uD0D0\uD5D8\uC744 \uD3EC\uAE30\uD560\uAE4C\uC694?", () => {
          const R = app.R;
          R.phase = "lost";
          R.room = { type: "lost", enc: R.room && R.room.enc };
          app.S = null;
          app.fui = null;
          app.afterRoom();
        }), "danger"),
        h("div", { class: "modal-note" }, app.R && app.R.phase === "fight" ? "\uACA8\uB8E8\uAE30 \uB3C4\uC911\uC5D0 \uB098\uAC00\uBA74 \uC774 \uACA8\uB8E8\uAE30\uB294 \uCC98\uC74C\uBD80\uD130 \uB2E4\uC2DC \uC2DC\uC791\uD569\uB2C8\uB2E4." : "")
      ));
    },
    confirm(text, yes) {
      const ov = $("#overlay");
      ov.classList.add("on");
      ov.replaceChildren(h("div", { class: "modal" }, h("h3", {}, text), h(
        "div",
        { class: "modal-btns" },
        h("button", { class: "btn danger", onclick: () => {
          closeOverlay();
          yes();
        } }, "\uC608"),
        h("button", { class: "btn", onclick: closeOverlay }, "\uC544\uB2C8\uC694")
      )));
    },
    toast(text, ms = 1800) {
      const t = $("#toast"), el2 = h("div", { class: "toast" }, text);
      t.append(el2);
      setTimeout(() => el2.remove(), ms);
    },
    // a hint is shown once per save file
    hint(key, text) {
      const s = app.save;
      if (!s.settings.hints || s.hints[key]) return;
      if ($("#toast .hint")) return;
      s.hints[key] = 1;
      app.writeSave();
      const t = $("#toast"), el2 = h("div", { class: "toast hint" }, h("b", {}, "\uB3C4\uC6C0\uB9D0"), text, h("button", { onclick: () => el2.remove() }, "\uC54C\uACA0\uC5B4\uC694"));
      t.append(el2);
      setTimeout(() => el2.remove(), 14e3);
    }
  };
  function closeOverlay() {
    const ov = $("#overlay");
    ov.replaceChildren();
    ov.classList.remove("on");
    if (app.redraw && app.R && app.R.phase === "fight") app.redraw();
  }
  function fit() {
    const k2 = Math.min(window.innerWidth / 1920, window.innerHeight / 1080), st = $("#stage");
    st.style.transform = `translate(-50%, -50%) scale(${k2})`;
    document.body.classList.toggle("small", k2 < 0.56);
  }
  window.addEventListener("resize", fit);
  fit();
  var tipTimer = null;
  document.addEventListener("mouseover", (e) => {
    const el2 = e.target.closest && e.target.closest("[data-tip]"), tip = $("#tip");
    clearTimeout(tipTimer);
    if (!el2) {
      tip.classList.remove("on");
      return;
    }
    tipTimer = setTimeout(() => {
      tip.innerHTML = el2.getAttribute("data-tip");
      tip.classList.add("on");
      const s = $("#stage").getBoundingClientRect(), r = el2.getBoundingClientRect(), k2 = 1920 / s.width;
      let x = (r.left + r.width / 2 - s.left) * k2, y = (r.bottom - s.top) * k2 + 12;
      const w = tip.offsetWidth, hh = tip.offsetHeight;
      x = Math.max(12, Math.min(1920 - w - 12, x - w / 2));
      if (y + hh > 1068) y = (r.top - s.top) * k2 - hh - 12;
      tip.style.left = x + "px";
      tip.style.top = y + "px";
    }, 250);
  });
  document.addEventListener("keydown", (e) => {
    if ($("#overlay").classList.contains("on")) {
      if (e.key === "Escape") closeOverlay();
      return;
    }
    if (app.keys) app.keys(e);
  });
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  sound.on = app.save.settings.sound;
  sound.volume = app.save.settings.volume;
  speed.fast = app.save.settings.fast;
  music.set(window.KH_TRACKS);
  music.on = app.save.settings.bgm;
  music.volume(app.save.settings.music ?? 0.5);
  audioLifeCycle();
  preload(FIGHT_PICS);
  setupFull();
  window.__kh = { music, app, ctx, G: game_exports, RULES: rules_exports, VERSION, speed };
  titleScene(app);
})();
