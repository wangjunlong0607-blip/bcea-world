// Tasks for two: one sits on the Chinese side of a table (A), one on the American side (B). Each sees only half of what is needed, so the two have to talk.
// The server, the page and the tests all use this file: what each side is dealt, how answers are checked, and how a pair gets to lay a plank on the bridge.
export const SIDES = { A: { zh: "中国这边", en: "China side" }, B: { zh: "美国这边", en: "US side" } };
export const other = s => (s === "A" ? "B" : "A");
const rng = a => () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- 1. order for four guests ----------
// Side A knows what the Hebei dishes are, side B what the Iowa dishes are. The guests who want a Hebei dish have told side B, and the other way round.
export const DISHES = {
  A: [
    { id: "donkey", zh: "驴肉火烧", en: "Lǘròu huǒshāo", about: { zh: "刚烤好的饼，外面是脆的，横着切开，夹上切碎的驴肉。拿在手上吃。保定的饼是圆的，河间的是长的。", en: "A flatbread straight from the oven, crisp outside, split open and stuffed with chopped donkey meat. You hold it in your hand. In Baoding it is round, in Hejian it is long." },
      wish: { zh: "想吃咬下去是脆的，里面要夹肉。赶时间，拿在手上边走边吃。", en: "Something crisp with meat inside. In a hurry, so it has to be eaten while walking." } },
    { id: "doumo", zh: "豆沫", en: "Dòumò", about: { zh: "邯郸的早饭。小米面熬成稠稠的一碗，咸的，里面有黄豆、花生、粉条和青菜，上面撒芝麻。没有肉。", en: "Breakfast in Handan. A thick, savory bowl cooked from millet flour, with soybeans, peanuts, glass noodles and greens, and sesame on top. No meat." },
      wish: { zh: "不吃肉。外面很冷，想捧着一碗热的，要咸的，不要甜的。", en: "No meat. It is cold outside, so a hot bowl to hold. Savory, not sweet." } },
    { id: "zhaobing", zh: "牛肉罩饼", en: "Niúròu zhàobǐng", about: { zh: "保定的吃法。饼撕成小块放进碗里，铺上牛肉，用热汤一勺一勺浇透，再撒葱花。要坐下来吃。", en: "From Baoding. Pancake torn into a bowl, slices of beef on top, hot broth ladled over again and again until it soaks through, then scallions. You sit down for this one." },
      wish: { zh: "想吃牛肉，也想喝热汤。不赶时间，坐下来慢慢吃。", en: "Beef, and hot broth too. No hurry, happy to sit down and take time." } },
    { id: "ganglu", zh: "缸炉烧饼", en: "Gānglú shāobing", about: { zh: "炉子是一口大陶缸做的，饼贴在缸壁上烤熟。鼓鼓的，焦黄，面上全是芝麻。我们这一份是不夹馅的。", en: "The oven is built from a big clay vat, and the bread bakes stuck to its wall. Puffy, golden, covered in sesame. This one has nothing inside." },
      wish: { zh: "不吃肉，喜欢芝麻。想要烤出来的、干的，不要汤。", en: "No meat, loves sesame. Something baked and dry, no soup." } },
  ],
  B: [
    { id: "pizza", zh: "早餐披萨", en: "Breakfast pizza", about: { zh: "饼上铺炒蛋、奶酪，再加香肠或培根。爱荷华很多人是在加油站买的，一块一块卖。", en: "Scrambled eggs and cheese on a pizza crust, with sausage or bacon. Many Iowans buy it by the slice at a gas station." },
      wish: { zh: "想吃有鸡蛋、有奶酪的，切成一块一块。最好路上加油的时候就能买到。", en: "Eggs and cheese, cut into slices. Best if it can be picked up while filling the car." } },
    { id: "kolache", zh: "科拉奇", en: "Kolache", about: { zh: "圆圆的甜面包，中间按一个窝，放水果馅或者罂粟籽馅。是捷克移民带到爱荷华的，锡达拉皮兹有。没有肉。", en: "A round, soft, sweet bun with a dent in the middle for fruit or poppy-seed filling. Czech immigrants brought it to Iowa; you find it in Cedar Rapids. No meat." },
      wish: { zh: "不吃肉。想吃甜的、软的，里面有水果。", en: "No meat. Something sweet and soft with fruit in it." } },
    { id: "loose", zh: "碎牛肉三明治", en: "Loose-meat sandwich", about: { zh: "牛肉末加调料炒散，直接舀进圆面包里，不压成肉饼，所以会一直掉，要配个勺子。1926 年一位马斯卡廷的肉铺老板开始卖的。", en: "Seasoned ground beef, cooked loose and scooped onto a bun. It is never pressed into a patty, so it falls out and you need a spoon. A butcher in Muscatine began selling it in 1926." },
      wish: { zh: "想吃面包夹牛肉，但不要一整块肉饼。掉一桌也没关系。", en: "Beef in a bun, but not a solid patty. Does not mind making a mess." } },
    { id: "chili", zh: "辣豆汤配肉桂卷", en: "Chili with a cinnamon roll", about: { zh: "一碗热的，牛肉末和豆子炖的，有点辣，旁边放一个甜的肉桂卷。爱荷华很多人是在学校食堂吃着它长大的。为什么这么配，没人说得清。", en: "A hot, slightly spicy bowl of ground beef and beans, with a sweet cinnamon roll next to it. Many Iowans grew up on it in the school cafeteria. Nobody knows for sure why the two go together." },
      wish: { zh: "想要一碗热的，带点辣，旁边还要有个甜的。", en: "Something hot in a bowl, a little spicy, with something sweet on the side." } },
  ],
};
const GUESTS = [{ zh: "第一位客人", en: "Guest 1" }, { zh: "第二位客人", en: "Guest 2" }, { zh: "第三位客人", en: "Guest 3" }, { zh: "第四位客人", en: "Guest 4" }];

// ---------- 2. find a time to call ----------
// Two invented students on a winter school day. h: the start in half hours of the local clock; free: nothing on. Iowa is 14 hours behind China in winter.
const D = (zh, en) => ({ zh, en }), DAYS = [
  { A: [[12.5, 13, 1, D("午休，可以用手机", "Noon break, phone allowed")], [13, 17.5, 0, D("上课", "Classes")], [17.5, 18, 1, D("吃晚饭", "Dinner")], [18, 21, 0, D("晚自习", "Evening study hall")], [21, 21.5, 1, D("晚自习下课，洗漱前", "Study hall is over, before washing up")], [21.5, 30, 0, D("睡觉", "Asleep")]],
    B: [[6.5, 7, 0, D("起床，赶着吃早饭", "Up, rushing through breakfast")], [7, 7.5, 1, D("等校车", "Waiting for the school bus")], [7.5, 15, 0, D("上课", "Classes")], [15, 17, 0, D("篮球训练", "Basketball practice")], [19, 20, 1, D("吃完晚饭，写作业前", "After dinner, before homework")], [22, 30.5, 0, D("睡觉", "Asleep")]], ok: [21, 7] },
  { A: [[6, 6.5, 1, D("起床后，早读前", "Up, before morning reading")], [6.5, 12, 0, D("早读和上课", "Morning reading and classes")], [12, 12.5, 1, D("吃午饭", "Lunch")], [12.5, 18, 0, D("上课", "Classes")], [18, 21.5, 0, D("晚自习", "Evening study hall")], [21.5, 30, 0, D("睡觉", "Asleep")]],
    B: [[7, 7.5, 1, D("吃早饭", "Breakfast")], [8, 15, 0, D("上课", "Classes")], [15, 16, 0, D("乐队排练", "Band practice")], [16, 16.5, 1, D("排练完，等家里人来接", "Band is over, waiting for a ride home")], [17, 19, 0, D("在超市打工", "Shift at the grocery store")], [20.5, 21, 1, D("打工回来", "Home from work")], [22.5, 31, 0, D("睡觉", "Asleep")]], ok: [6, 16] },
  { A: [[6.5, 7, 0, D("赶着上学", "Rushing to school")], [7, 12.5, 0, D("上课", "Classes")], [12.5, 13, 1, D("吃完午饭，在操场上", "After lunch, out on the playground")], [13, 17.5, 0, D("上课", "Classes")], [18, 18.5, 1, D("吃完晚饭", "After dinner")], [18.5, 21.5, 0, D("晚自习", "Evening study hall")], [22, 30.5, 0, D("睡觉", "Asleep")]],
    B: [[7.5, 15, 0, D("上课", "Classes")], [15.5, 16, 1, D("放学路上", "On the way home")], [16, 18.5, 0, D("在家里的农场帮忙", "Chores on the family farm")], [20, 22, 0, D("写作业", "Homework")], [22.5, 23, 1, D("写完作业，睡觉前", "Homework is done, before bed")], [23, 30, 0, D("睡觉", "Asleep")]], ok: [12.5, 22.5] },
];
export const AHEAD = 14;
export const clockText = h => { const q = (h % 24 + 24) % 24; return `${q | 0}:${q % 1 ? "30" : "00"}`; };

// ---------- 3. the same idea ----------
export const SAYINGS = [
  { id: "caocao", A: "说曹操，曹操到", B: "Speak of the devil", a: { zh: "正说起一个人，他就来了。曹操是一千八百年前的人。", en: "Word for word: talk of Cao Cao, and Cao Cao arrives. He was a warlord 1,800 years ago." }, b: { zh: "字面是“说到魔鬼”。后半句是“他就会出现”，平时都省掉不说。", en: "The rest of it, 'and he shall appear', is usually left out." } },
  { id: "rome", A: "入乡随俗", B: "When in Rome, do as the Romans do", a: { zh: "到了一个地方，就照那里的规矩来。", en: "Word for word: enter a village, follow its customs." }, b: { zh: "字面是“在罗马，就照罗马人那样做”。", en: "Behave the way people around you do." } },
  { id: "birds", A: "一箭双雕", B: "Kill two birds with one stone", a: { zh: "射一支箭，得到两只雕。", en: "Word for word: one arrow, two eagles." }, b: { zh: "字面是“一块石头打两只鸟”。", en: "One action, two results." } },
  { id: "heads", A: "三个臭皮匠，赛过诸葛亮", B: "Two heads are better than one", a: { zh: "几个普通人凑在一起，能胜过一个很聪明的人。诸葛亮以聪明出名。", en: "Word for word: three cobblers together beat Zhuge Liang, a man famous for being clever." }, b: { zh: "字面是“两个脑袋比一个好”。", en: "Think together and you will do better." } },
  { id: "haste", A: "欲速则不达", B: "Haste makes waste", a: { zh: "越想快，越到不了。出自《论语》。", en: "Word for word: want speed, and you will not arrive. From the Analects." }, b: { zh: "字面是“匆忙造成浪费”。", en: "Hurry, and you will have to do it again." } },
  { id: "reap", A: "种瓜得瓜，种豆得豆", B: "You reap what you sow", a: { zh: "种下什么，就收什么。", en: "Word for word: plant melons, get melons; plant beans, get beans." }, b: { zh: "字面是“你播下什么，就收割什么”。", en: "What you do now comes back to you later." } },
  { id: "friend", A: "患难见真情", B: "A friend in need is a friend indeed", a: { zh: "遇到难处的时候，才看得出谁是真朋友。", en: "Word for word: hardship shows true feelings." }, b: { zh: "字面是“需要时的朋友，才是真的朋友”。", en: "You learn who your friends are when things go wrong." } },
  { id: "cover", A: "人不可貌相", B: "Don't judge a book by its cover", a: { zh: "看人不能只看长相。", en: "Word for word: a person cannot be judged by looks." }, b: { zh: "字面是“不要凭封面判断一本书”。", en: "What you see first is not the whole story." } },
];

// ---------- the three tasks ----------
export const TASKS = {
  guests: {
    zh: { name: "给四位客人点菜", lead: "河北的菜一半人知道，爱荷华的菜另一半人知道。客人的要求也分开放着。" }, en: { name: "Order for four guests", lead: "One of you knows the Hebei dishes, the other the Iowa dishes. What the guests want is split between you too." },
    how: { zh: ["先念一位客人的要求，再听对方介绍他家乡的菜。", "四位客人每人一道菜，下面的表两个人一起填。"], en: ["Read out what one guest wants, then listen as your partner describes the dishes from home.", "One dish for each guest. You fill in the list together."] },
    end: { zh: "聊聊：对方介绍的菜里，你最想尝哪一样？", en: "Talk about it: which of your partner's dishes would you like to try most?" }, review: "驴肉火烧、豆沫、牛肉罩饼、缸炉烧饼的说法请河北同学核对；爱荷华四样请爱荷华同学核对。",
    source: ["https://www.ihchina.cn/news_1_details/27767.html", "https://www.visitbeijing.com.cn/article/47Qn0XhQOwB", "https://i.ifeng.com/c/8x5PNSz9h2y", "https://m.maigoo.com/citiao/245172.html", "https://www.onlyinyourstate.com/food/iowa/10-weird-foods-every-ia-grew-up-with", "https://issuu.com/iasoybeans/docs/fpm25_winter_hrpages/s/64119377", "https://littlevillagemag.com/iowas-loose-meat-sandwiches/", "https://www.thegazette.com/?p=376321"],
  },
  call: {
    zh: { name: "约一个通话时间", lead: "两个高中生想打半小时电话，一个在河北，一个在爱荷华。你们每人手里有一个人的一天。" }, en: { name: "Find a time to call", lead: "Two high school students want half an hour on the phone, one in Hebei, one in Iowa. Each of you has one student's day." },
    how: { zh: ["先告诉对方你这边现在几点，算出差几个小时。", "各自选自己这边的时间。两个时间必须是同一刻，两个人都有空。"], en: ["Tell each other what time it is on your side, and work out the difference.", "Each of you picks a time on your own side. It must be the same moment, with both students free."] },
    end: { zh: "聊聊：你自己平常几点到几点有空？如果你们俩真的要打电话，选什么时候？", en: "Talk about it: when are you free on a normal day? If the two of you really wanted to call, when would it be?" }, review: "两位学生和他们的作息是我们编的例子，不代表所有学校。冬天相差 14 小时，美国夏令时期间相差 13 小时。",
    note: { zh: "两位学生是我们编的，各地各校的作息不一样。冬天两边差 14 个小时，美国夏令时的时候差 13 个小时。", en: "We made these two students up; schools differ. In winter the difference is 14 hours, and 13 while the US is on daylight saving time." }, source: null,
  },
  sayings: {
    zh: { name: "同一个意思", lead: "一个人手里是中文老话，一个人手里是英文老话。有五对说的是同一个意思。" }, en: { name: "The same idea", lead: "One of you has old sayings in Chinese, the other in English. Five pairs mean the same thing." },
    how: { zh: ["不要直接翻译，用自己的话讲这句是什么意思，或者举个例子。", "给每句中文找到对应的字母。英文里有两句是多出来的。"], en: ["Don't just translate. Say what it means in your own words, or give an example.", "Find the letter that goes with each Chinese saying. Two of the English ones are extra."] },
    end: { zh: "聊聊：你家里人常说哪一句老话？对方那边有没有差不多的？", en: "Talk about it: which saying does your family use a lot? Is there one like it on the other side?" }, review: "对应关系是意思相近，不是逐字相同。请两边的语文老师看一眼。", source: null,
  },
};
export const LETTERS = "ABCDEFG";
/** Everything about one round: the same numbers give the same round on every machine. */
export function deal(task, seed) {
  const r = rng(seed * 7919 + 17);
  if (task === "guests") { const a = mix(DISHES.A, r).slice(0, 2), b = mix(DISHES.B, r).slice(0, 2), order = mix([...a.map(d => ({ dish: d, from: "A" })), ...b.map(d => ({ dish: d, from: "B" }))], r); return { task, guests: order.map((q, i) => ({ id: String(i), name: GUESTS[i], wish: q.dish.wish, told: other(q.from), from: q.from, right: q.dish.id })), menu: { A: mix(DISHES.A, r), B: mix(DISHES.B, r) } }; }
  if (task === "call") { const d = DAYS[(seed % DAYS.length + DAYS.length) % DAYS.length], now = [9, 10, 20][seed % 3]; return { task, day: d, now: { A: now, B: now - AHEAD }, right: { A: String(d.ok[0]), B: String(d.ok[1]) } }; }
  const five = mix(SAYINGS, r).slice(0, 7), ask = five.slice(0, 5), opts = mix(five, r); return { task, ask: ask.map((s, i) => ({ id: String(i), s, right: LETTERS[opts.indexOf(s)] })), opts: opts.map((s, i) => ({ letter: LETTERS[i], s })) };
}
/** The places to fill in, and what may go there. who: only that side may fill it in. */
export function slots(d) {
  if (d.task === "guests") return d.guests.map(g => ({ id: g.id, right: g.right, may: [...d.menu.A, ...d.menu.B].map(m => m.id) }));
  if (d.task === "call") return ["A", "B"].map(s => ({ id: s, who: s, right: d.right[s], may: d.day[s].filter(q => q[2]).flatMap(q => { const o = []; for (let h = q[0]; h < q[1]; h += .5) o.push(String(h)); return o; }) }));
  return d.ask.map(q => ({ id: q.id, right: q.right, may: d.opts.map(o => o.letter) }));
}

// ---------- the sentence on the plank ----------
/** Chinese characters count double. */
export const weight = s => [...s].reduce((n, c) => n + (c.codePointAt(0) > 0x2000 ? 2 : 1), 0);
export const LINE = 60;
/** Why a sentence cannot go on the bridge, or null. Everybody can read it there, so no addresses, no numbers. */
export function lineTrouble(s) { const q = s.trim(); if (weight(q) < 4) return "short"; if (weight(q) > LINE) return "long"; if (/https?:|www\.|\S@\S|\.(com|cn|org|net|edu)\b/i.test(q)) return "link"; if (/\d(?:[\s-]?\d){5,}/.test(q)) return "number"; return null; }

/** One table. Side: "A" or "B". act() returns what happened: false, true, or "plank" when both have agreed on the sentence. */
export class Duo {
  constructor() { this.seat = { A: null, B: null }; this.clear(); }
  clear() { this.task = null; this.seed = 0; this.pick = {}; this.tries = 0; this.score = null; this.done = false; this.line = ""; this.ok = { A: false, B: false }; this.plank = null; }
  get full() { return !!(this.seat.A && this.seat.B); }
  sit(side, who) { if (!SIDES[side] || this.seat[side]) return false; this.seat[side] = who; return true; }
  leave(side) { if (!this.seat[side]) return false; this.seat[side] = null; if (!this.seat.A && !this.seat.B) this.clear(); this.ok = { A: false, B: false }; return true; }
  start(task, seed) { this.clear(); this.task = task; this.seed = seed; }
  act(side, m) {
    if (!this.seat[side]) return false;
    if (m.act === "choose") { if (!this.full || !Object.hasOwn(TASKS, m.task) || this.task && !this.plank) return false; this.start(m.task, Number.isInteger(m.seed) ? m.seed : Math.random() * 1e6 | 0); return true; }
    if (m.act === "drop") { if (!this.task) return false; this.clear(); return true; }
    if (!this.task || this.plank) return false;
    if (m.act === "pick") { if (this.done) return false; const s = slots(deal(this.task, this.seed)).find(q => q.id === m.id); if (!s || s.who && s.who !== side || !(m.v === null || s.may.includes(m.v))) return false; if (m.v === null) delete this.pick[m.id]; else this.pick[m.id] = m.v; this.score = null; return true; }
    if (m.act === "check") { const s = slots(deal(this.task, this.seed)); if (this.done || s.some(q => !(q.id in this.pick))) return false; const right = s.filter(q => q.right === this.pick[q.id]).map(q => q.id); this.tries++; this.done = right.length === s.length; this.score = { n: right.length, of: s.length, right: this.tries > 1 && this.task !== "call" ? right : null }; return true; }
    if (!this.done) return false;
    if (m.act === "line") { const s = String(m.text ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, "").slice(0, 80); if (s === this.line) return false; this.line = s; this.ok = { A: false, B: false }; return true; }
    if (m.act === "ok") { if (lineTrouble(this.line)) return false; this.ok[side] = !this.ok[side]; return this.full && this.ok.A && this.ok.B ? "plank" : true; }
    return false;
  }
  view() { const { task, seed, pick, tries, score, done, line, ok, plank } = this; return { seat: this.seat, task, seed, pick, tries, score, done, line, ok, plank }; }
}

/** What a practice partner on this side can be asked, and the answers. */
export function partnerTalk(d, side, lang) {
  const zh = lang === "zh";
  if (d.task === "guests") return [...d.guests.filter(g => g.told === side).map(g => [zh ? `${g.name.zh}想吃什么？` : `What does ${g.name.en.toLowerCase()} want?`, g.wish[lang]]), ...d.menu[side].map(m => [zh ? `${m.zh}是什么？` : `What is ${m.en}?`, m.about[lang]])];
  if (d.task === "call") return [[zh ? "你那边现在几点？" : "What time is it on your side?", clockText(d.now[side])], [zh ? "你一天里什么时候有空？" : "When are you free during the day?", d.day[side].filter(q => q[2]).map(q => `${clockText(q[0])}–${clockText(q[1])} ${q[3][lang]}`).join(zh ? "；" : "; ")]];
  return side === "B" ? d.opts.map(o => [zh ? `${o.letter} 是什么意思？` : `What does ${o.letter} mean?`, `${o.s.B}. ${o.s.b[lang]}`]) : d.ask.map((q, i) => [zh ? `第 ${i + 1} 句是什么意思？` : `What does number ${i + 1} mean?`, `${q.s.A}。${q.s.a[lang]}`]);
}
