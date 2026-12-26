/* 직접 지은 겨울 가락 5곡. 소리 파일 없이 브라우저가 연주해요. */
var SONGS = (function () {
  var NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(n) { var m = /^([A-G])(#|b)?(\d)$/.exec(n); var s = NAMES[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; return 440 * Math.pow(2, (s - 69) / 12); }
  var CH = { C: ["C3", "E4", "G4"], Am: ["A2", "C4", "E4"], F: ["F2", "A3", "C4"], G: ["G2", "B3", "D4"], Em: ["E3", "G4", "B4"], Dm: ["D3", "F4", "A4"], D: ["D3", "F#4", "A4"], Bm: ["B2", "D4", "F#4"], A: ["A2", "C#4", "E4"] };
  function p(s) { return s.trim().split(/\s+/).map(function (x) { var a = x.split(":"); return [a[0], +a[1]]; }); }
  var list = [
    { id: "a", name: "① 함박눈 왈츠", desc: "살랑살랑 3박자, 오르골 소리", beat: .36, meter: 3, style: "waltz", tone: "box",
      mel: p("E5:2 G5:1 C6:2 B5:1 A5:2 F5:1 A5:3 G5:2 E5:1 G5:2 C5:1 D5:2 E5:1 D5:3 E5:2 G5:1 C6:2 D6:1 E6:2 C6:1 A5:3 F5:1 A5:1 D6:1 C6:2 G5:1 B5:2 D6:1 C6:3"),
      chords: "C C F F C C G G C C Am F F C G C" },
    { id: "b", name: "② 눈사람 행진", desc: "통통 튀는 밝은 곡, 아이들 느낌", beat: .27, meter: 4, style: "march", tone: "xylo",
      mel: p("C5:1 E5:1 G5:1 E5:1 A5:1 G5:1 E5:2 F5:1 F5:1 D5:1 D5:1 E5:1 F5:1 G5:2 C5:1 E5:1 G5:1 C6:1 B5:1 A5:1 G5:2 F5:1 A5:1 G5:1 B4:1 C5:4"),
      chords: "C C Dm G C Em F C" },
    { id: "c", name: "③ 눈 오는 밤", desc: "느리고 조용한 자장가", beat: .55, meter: 4, style: "arp", tone: "soft",
      mel: p("A5:2 F#5:1 D5:1 E5:3 F#5:1 G5:2 B5:1 A5:1 F#5:4 A5:2 D6:1 C#6:1 B5:3 G5:1 F#5:2 E5:1 C#5:1 D5:4"),
      chords: "D A G D D G A D" },
    { id: "d", name: "④ 썰매 타는 날", desc: "신나게 달리는 곡", beat: .22, meter: 4, style: "march", tone: "xylo",
      mel: p("G5:1 G5:1 B5:1 D6:1 E6:2 D6:2 C6:1 B5:1 A5:1 C6:1 B5:2 G5:2 E5:1 G5:1 C6:1 E6:1 D6:2 B5:2 C6:1 A5:1 F#5:1 A5:1 G5:4"),
      chords: "G G Am G C G D G" },
    { id: "e", name: "⑤ 따뜻한 코코아", desc: "포근하고 부드러운 곡", beat: .42, meter: 4, style: "arp", tone: "soft",
      mel: p("E5:1.5 F5:.5 G5:2 C6:1.5 B5:.5 G5:2 A5:1.5 G5:.5 F5:1 E5:1 D5:4 E5:1.5 F5:.5 G5:2 A5:1.5 B5:.5 C6:2 F5:1 A5:1 G5:1 B4:1 C5:4"),
      chords: "C Em F G C Am Dm C" }
  ];
  var ctx = null, timer = null, out = null;
  function note(t, f, len, vol, tone) {
    var partials = tone === "box" ? [[1, 1, "sine"], [3, .22, "sine"], [5.2, .06, "sine"]] : tone === "xylo" ? [[1, 1, "triangle"], [4, .12, "sine"]] : [[1, 1, "sine"], [2, .25, "sine"], [3, .08, "sine"]];
    var tail = tone === "xylo" ? len * 1.1 + .1 : len * 1.5 + .35;
    partials.forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = p[2]; o.frequency.value = f * p[0];
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * p[1], t + (tone === "soft" ? .06 : .008));
      g.gain.exponentialRampToValueAtTime(.0001, t + tail);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + tail + .05);
    });
  }
  function once(s) {
    var t0 = ctx.currentTime + .1, t = t0, B = s.beat;
    s.mel.forEach(function (n) { note(t, hz(n[0]), n[1] * B, .2, s.tone); t += n[1] * B; });
    s.chords.split(" ").forEach(function (c, i) {
      var k = CH[c], st = t0 + i * s.meter * B;
      if (s.style === "waltz") { note(st, hz(k[0]), B, .12, "soft"); [1, 2].forEach(function (j) { note(st + j * B, hz(k[1]), B * .5, .045, "soft"); note(st + j * B, hz(k[2]), B * .5, .045, "soft"); }); }
      else if (s.style === "march") { [0, 2].forEach(function (j) { note(st + j * B, hz(k[0]), B, .12, "soft"); note(st + (j + 1) * B, hz(k[1]), B * .5, .05, "xylo"); note(st + (j + 1) * B, hz(k[2]), B * .5, .05, "xylo"); }); }
      else { [0, 1, 2, 1].forEach(function (j, q) { note(st + q * B, hz(k[j]), B * 1.4, j ? .05 : .11, "soft"); }); }
    });
    timer = setTimeout(function () { once(s); }, (t - ctx.currentTime + B * 2) * 1000);
  }
  function stop() { clearTimeout(timer); if (ctx) { ctx.close(); ctx = null; } }
  function play(id) {
    stop();
    var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); ctx.resume();
    out = ctx.createGain(); out.gain.value = .9; out.connect(ctx.destination);
    once(list.filter(function (s) { return s.id === id; })[0]);
  }
  return { list: list, play: play, stop: stop };
})();
