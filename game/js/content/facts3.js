// NIGHTS THREE AND FOUR. Everything worth writing down.
export const FACTS3 = {
  301: { night: 3, ch: 2, big: 1, text: 'There are six stations on the line', keys: [['stations', 'station', 'line', 'map'], ['n:6']], alt: 'seven', q: 'HOW MANY STATIONS ON THE LINE', a: 'Six', wrong: ['Five', 'Seven', 'It depends who is waiting'] },
  302: { night: 3, ch: 2, big: 1, text: 'The board has five lines and there are only four of us', keys: [['board', 'lines', 'line'], ['n:5', 'fifth', 'extra', 'blank']], alt: 'x', q: 'HOW MANY LINES ON THE BOARD', a: 'Five', wrong: ['Four', 'Six', 'As many as you need'] },
  303: { night: 3, ch: 3, big: 1, text: '63 people in the tunnel, and that includes Ellen', keys: [['n:63'], ['including', 'includes', 'counting', 'ellen', 'her', 'driver', 'with']], alt: '64', q: 'HOW MANY IN THE TUNNEL', a: '63', wrong: ['62', '64', 'Nobody has counted'] },
  304: { night: 3, ch: 3, big: 1, text: 'The way out of the tunnel is behind them, 300 yards back to Pell Street', keys: [['tunnel', 'out', 'way', 'pell'], ['behind', 'back', 'n:300', 'backwards']], alt: 'ahead', q: 'WHICH WAY IS OUT', a: 'Behind you', wrong: ['Straight on', 'There is a platform', 'Follow the light'] },
  305: { night: 3, ch: 2, text: 'Len Astley is out on the track until 06:00', keys: [['p:Len Astley', 'track'], ['t:06:00', 'track', 'out']], alt: 'Ken Astley', q: 'WHO IS OUT ON THE TRACK', a: 'Len Astley', wrong: ['Ken Astley', 'Len Ashley', 'You are'] },
  306: { night: 3, ch: 3, text: 'There were fourteen cows', keys: [['cows', 'cow'], ['n:14']], alt: 'fifteen', q: 'HOW MANY COWS', a: '14', wrong: ['13', '15', 'Those were not cows'] },
  307: { night: 3, ch: 2, text: '368 010 is running on one motor and mustn\u2019t stop on the hill at Thornholt', keys: [['n:10'], ['motor', 'hill', 'thornholt', 'stop', 'one']], alt: '012', q: 'WHICH UNIT IS ON ONE MOTOR', a: '368 010', wrong: ['368 012', '368 001', '368 019'] },
  308: { night: 3, ch: 3, big: 1, text: 'The breaker at Thornholt can only be reset once', keys: [['breaker', 'thornholt', 'reset', 'power'], ['once', 'n:1', 'one']], alt: 'twice', q: 'HOW MANY TIMES CAN IT BE RESET', a: 'Once', wrong: ['Twice', 'As often as you like', 'It resets itself'] },
  309: { night: 3, ch: 3, text: 'The screens all said 14 March 2011', keys: [['screens', 'screen', 'date', 'day'], ['march', 'n:2011']], alt: '15 March 2011', q: 'WHAT DATE DID THE SCREENS SAY', a: '14 March 2011', wrong: ['15 March 2011', '14 May 2011', 'Today'] },
  310: { night: 3, ch: 2, text: 'Maureen\u2019s off sick. She left her handover written down', keys: [['p:Maureen Bask'], ['sick', 'off', 'ill', 'written']], alt: 'x' },
  311: { night: 3, ch: 5, big: 1, text: 'Whatever the fifth line does, you sign for', keys: [['fifth', 'line', 'n:5', 'blank'], ['sign', 'signed', 'signature', 'name']], alt: 'x' },

  501: { night: 0, ch: 1, text: 'Ellen Sharrock has left her lunch box at Cold Ashing', keys: [['lunch', 'lunchbox', 'box', 'p:Ellen Sharrock'], ['ashing', 'cold']], alt: 'x' },

  401: { night: 4, ch: 2, big: 1, text: 'Ivy Calder should have relieved Keith Tarrow at 06:00 on 14 March 2011', keys: [['p:Ivy Calder'], ['relieve', 'relieved', 'relief', 'keith', 'tarrow', 't:06:00', 'n:2011']], alt: 'Ida Calder', q: 'WHO WAS COMING', a: 'Ivy Calder', wrong: ['Ida Calder', 'Ivy Carder', 'Nobody was'] },
  402: { night: 4, ch: 3, big: 1, text: 'She rang at 05:20 to say she\u2019d be late', keys: [['ivy', 'calder', 'she', 'rang', 'call', 'phone'], ['t:05:20', 'late']], alt: '05:02', q: 'WHEN DID SHE RING', a: '05:20', wrong: ['05:02', '05:52', 'She did not'] },
  403: { night: 4, ch: 3, big: 1, who: 'graham', text: 'Graham Tull took the call and never passed it on', keys: [['p:Graham Tull'], ['call', 'phone', 'passed', 'message', 'took']], alt: 'x' },
  404: { night: 4, ch: 3, text: 'The road at Vennor was under water', keys: [['road', 'vennor'], ['water', 'flood', 'flooded']], alt: 'x', q: 'WHY WAS SHE LATE', a: 'The road was flooded', wrong: ['She overslept', 'She was not late', 'Nobody told her'] },
  405: { night: 4, ch: 4, big: 1, text: 'Keith\u2019s handover: twelve roads, eleven units, one fault on the doors, one train outstanding', keys: [['n:12', 'roads', 'keith'], ['n:11', 'units', 'doors', 'outstanding']], alt: 'x' },
  406: { night: 4, ch: 2, text: 'It\u2019s Graham\u2019s last night tonight', keys: [['p:Graham Tull'], ['last', 'retires', 'leaving', 'tonight']], alt: 'x' },
  407: { night: 4, ch: 2, big: 1, text: 'Joan\u2019s got a new code for the gate tonight: 4417', keys: [['p:Joan Pellow', 'gate', 'code'], ['n:4417']], alt: '4471', q: 'WHAT IS THE CODE', a: '4417', wrong: ['4471', '1447', 'She will ring twice'] },
  408: { night: 4, ch: 2, big: 1, text: 'Tonight is the fourth night', keys: [['fourth', 'n:4', 'four', 'last'], ['night', 'tonight', 'nights']], alt: 'third', q: 'WHICH NIGHT IS IT', a: 'The fourth', wrong: ['The third', 'The first', 'The fifth'] },
};
