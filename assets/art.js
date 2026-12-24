/* Card diagrams. Each returns a list of frames: { svg, say }. Canvas is 400 x 170.
   Classes: .on = active, .off = ruled out, .ok = result, .ln = line, .t = text. */
(function () {
  const text = (x, y, s, c = '') => `<text class="t ${c}" x="${x}" y="${y}">${s}</text>`;
  const box = (x, y, w, h, s, c = '') => `<g class="${c}"><rect class="bx" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="7"/>${text(x, y + 5, s)}</g>`;
  const line = (x1, y1, x2, y2, c = '') => `<line class="ln ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const arrow = (x1, y1, x2, y2, c = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${(x2 - 9 * Math.cos(a + d)).toFixed(1)},${(y2 - 9 * Math.sin(a + d)).toFixed(1)}`;
    return `<g class="${c}">${line(x1, y1, x2, y2)}<polygon class="hd" points="${x2},${y2} ${p(.45)} ${p(-.45)}"/></g>`;
  };

  // Two pointers on a sorted array: the frames come from running the algorithm.
  function pointers() {
    const a = [1, 3, 4, 6, 8, 11], target = 10, out = [];
    let l = 0, r = a.length - 1;
    while (l < r) {
      const sum = a[l] + a[r], hit = sum === target, X = i => 70 + i * 52;
      const cells = a.map((v, i) => box(X(i), 78, 44, 44, v, i === l || i === r ? (hit ? 'ok' : 'on') : i < l || i > r ? 'off' : '')).join('');
      out.push({
        svg: cells + arrow(X(l), 134, X(l), 107, 'on') + arrow(X(r), 134, X(r), 107, 'on') + text(X(l), 152, 'left') + text(X(r), 152, 'right') + text(200, 34, `target ${target}`),
        say: `${a[l]} + ${a[r]} = ${sum}: ` + (hit ? 'found it' : sum > target ? 'too big, step right inwards' : 'too small, step left inwards'),
      });
      if (hit) break;
      sum > target ? r-- : l++;
    }
    return out;
  }

  const scaling = () => [
    { svg: arrow(100, 85, 222, 85) + box(62, 85, 76, 38, 'users') + box(270, 85, 96, 38, 'server', 'on'), say: 'Start with one server' },
    { svg: arrow(100, 85, 152, 85) + arrow(248, 85, 296, 85, 'on') + box(62, 85, 76, 38, 'users') + box(200, 85, 96, 38, 'server') + box(340, 85, 88, 38, 'database', 'on'), say: 'Move the data to its own machine' },
    { svg: arrow(76, 85, 106, 85) + arrow(150, 85, 182, 48, 'on') + arrow(150, 85, 182, 122, 'on') + arrow(262, 48, 302, 78) + arrow(262, 122, 302, 92) + box(42, 85, 68, 38, 'users') + box(128, 85, 44, 38, 'LB', 'on') + box(222, 48, 80, 38, 'server') + box(222, 122, 80, 38, 'server', 'on') + box(346, 85, 88, 38, 'database'), say: 'Add servers behind a load balancer' },
    { svg: arrow(76, 85, 106, 85) + arrow(150, 85, 182, 48) + arrow(150, 85, 182, 122) + arrow(262, 48, 302, 48, 'on') + arrow(262, 114, 302, 62, 'on') + arrow(262, 122, 302, 122) + box(42, 85, 68, 38, 'users') + box(128, 85, 44, 38, 'LB') + box(222, 48, 80, 38, 'server') + box(222, 122, 80, 38, 'server') + box(346, 48, 88, 38, 'cache', 'on') + box(346, 122, 88, 38, 'database'), say: 'Answer repeat reads from a cache' },
  ];

  // Two Availability Zones: one fails, the other takes the traffic, a replacement starts.
  function zones() {
    const f = (a, b, toA, toB, say, name = 'server') => ({
      svg: `<rect class="zn" x="216" y="8" width="172" height="70" rx="9"/><rect class="zn" x="216" y="92" width="172" height="70" rx="9"/>` + text(350, 48, 'zone A') + text(350, 132, 'zone B') +
        arrow(80, 85, 106, 85) + (toA ? arrow(150, 85, 224, 48, toA) : '') + arrow(150, 85, 224, 122, toB) +
        box(44, 85, 72, 38, 'users') + box(128, 85, 44, 38, 'LB') + box(268, 43, 84, 38, name, a) + box(268, 127, 84, 38, 'server', b),
      say,
    });
    return [f('', '', ' ', ' ', 'Two zones share the traffic'), f('off', '', '', ' ', 'Zone A fails its health check', 'down'), f('off', 'on', '', 'on', 'All traffic goes to zone B', 'down'), f('ok', '', 'on', ' ', 'A replacement starts and traffic returns', 'new')];
  }

  function handshake() {
    const msgs = [['SYN  seq=100', 1, 'The client asks to connect'], ['SYN-ACK  seq=300  ack=101', 0, 'The server agrees and waits'], ['ACK  ack=301', 1, 'The connection is open']];
    return msgs.map((m, n) => ({
      svg: line(70, 42, 70, 164) + line(330, 42, 330, 164) + box(70, 26, 76, 32, 'client') + box(330, 26, 76, 32, 'server', n === 1 ? 'on' : n === 2 ? 'ok' : '') +
        msgs.slice(0, n + 1).map(([s, right], i) => { const y = 72 + i * 36; return arrow(right ? 74 : 326, y, right ? 326 : 74, y + 8, i === n ? 'on' : '') + text(200, y - 5, s); }).join(''),
      say: m[2],
    }));
  }

  function pubsub() {
    const f = (pub, out, say) => ({
      svg: arrow(120, 85, 152, 85, pub ? 'on' : '') + (out < 0 ? arrow(292, 44, 248, 74, 'on') + arrow(292, 126, 248, 96, 'on') : arrow(248, 74, 292, 44, out ? 'on' : '') + arrow(248, 96, 292, 126, out ? 'on' : '')) +
        box(70, 85, 96, 38, 'sensor', pub ? 'on' : '') + box(200, 85, 92, 38, 'broker', !pub && out > 0 ? 'on' : '') + box(340, 40, 92, 38, 'phone', out ? 'on' : '') + box(340, 130, 92, 38, 'database', out ? 'on' : '') + (pub || out > 0 ? text(200, 34, 'temp = 24.5') : ''),
      say,
    });
    return [f(0, -1, 'Two clients subscribe to a topic'), f(1, 0, 'The sensor publishes one reading'), f(0, 1, 'The broker sends it to both')];
  }

  // Used when a site has no "art" of its own.
  const cards = () => ['Read the idea', 'Try it yourself', 'Check the answer'].map((say, n) => ({
    svg: [0, 1, 2].map(i => box(90 + i * 110, 85, 88, 104, ['read', 'try', 'check'][i], i === n ? 'on' : '')).join(''), say,
  }));

  window.ART = { pointers, scaling, zones, handshake, pubsub, cards };
})();
