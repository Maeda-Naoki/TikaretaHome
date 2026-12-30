// Keep IDs and labels aligned with Tikareta/src/messages/{ja,en}/diagnosis.json.
export const results = {
  'shade-hunter': {
    ja: { name: '日陰ハンター', tagline: '涼しさを見極めるプロハンター' },
    en: { name: 'Shade Hunter', tagline: 'Master of finding cool spots' },
  },
  'cold-sensitive': {
    ja: { name: 'ぬくぬく布団番長', tagline: '寒さには勝てない、ぬくぬく至上主義' },
    en: { name: 'Warm Blanket Boss', tagline: 'Snuggle-loving, cold-hating boss' },
  },
  'morning-enjoyer': {
    ja: { name: '朝日ダッシャー', tagline: '朝日とともに全力疾走' },
    en: { name: 'Sunrise Sprinter', tagline: 'Full speed with the morning sun' },
  },
  'evening-relaxer': {
    ja: { name: '黄昏ロマンチスト', tagline: '夕暮れの街をゆっくり味わう' },
    en: { name: 'Twilight Romanticist', tagline: 'Savoring streets at dusk' },
  },
  toughness: {
    ja: { name: '無限スタミナモンスター', tagline: '止まらない、疲れ知らずの超人犬' },
    en: { name: 'Infinite Stamina Monster', tagline: 'Never tires, never stops' },
  },
  'my-pace': {
    ja: { name: 'スローライフ賢者', tagline: '急がない、焦らない、マイペースが一番' },
    en: { name: 'Slow Life Sage', tagline: 'Slow and steady wins the day' },
  },
  explorer: {
    ja: { name: 'お鼻の名探偵', tagline: 'どんな匂いも見逃さない' },
    en: { name: 'Super Sniffer', tagline: 'No scent goes unnoticed' },
  },
  cautious: {
    ja: { name: 'ビビり騎士(ナイト)', tagline: '慎重に進むのも勇気のうち' },
    en: { name: 'Timid Knight', tagline: 'Caution is its own kind of courage' },
  },
  'stamina-saver': {
    ja: { name: '休憩プロフェッショナル', tagline: '上手に休むのが長続きの秘訣' },
    en: { name: 'Break Pro', tagline: 'Knows when to take a breather' },
  },
  'marking-king': {
    ja: { name: 'ご近所マーキング王', tagline: 'この道は全部ぼくの縄張り' },
    en: { name: 'Neighborhood Marking King', tagline: 'Every street is my kingdom' },
  },
  'wildlife-watcher': {
    ja: { name: '動物ウォッチャー博士', tagline: '虫も鳥も見逃さない観察力' },
    en: { name: 'Wildlife Watcher', tagline: 'Spots every bug and bird' },
  },
  'routine-keeper': {
    ja: { name: 'いつメン愛好家', tagline: 'いつもの場所がいちばん落ち着く' },
    en: { name: 'Usual Spot Lover', tagline: 'Same place, same comfort' },
  },
  'delicate-care': {
    ja: { name: 'ガラスのハート繊細さん', tagline: 'ちょっとした変化もすぐキャッチ' },
    en: { name: 'Delicate Heart', tagline: 'Catches every tiny change' },
  },
  'cuddle-seeker': {
    ja: { name: 'なでなでコレクター', tagline: 'なでられるために生まれてきた' },
    en: { name: 'Cuddle Collector', tagline: 'Born to be petted' },
  },
};
export type TypeId = keyof typeof results;
function option(ja: string, en: string, primary: TypeId, secondary: TypeId) {
  return { ja, en, primary, secondary };
}
export const questions = [
  {
    ja: '一番はりきるのはどんなとき？',
    en: 'When is your dog most eager to walk?',
    choices: [
      option('朝起きてすぐ', 'First thing in the morning', 'morning-enjoyer', 'toughness'),
      option('夕暮れの静かな時間', 'On a quiet evening', 'evening-relaxer', 'my-pace'),
      option(
        '寒い日も日なたが暖まってから',
        'Once the sun warms things up',
        'cold-sensitive',
        'delicate-care'
      ),
      option('涼しい木陰に入ったとき', 'In the cool shade', 'shade-hunter', 'stamina-saver'),
      option('いつもの時間になったら', 'At the usual time', 'routine-keeper', 'cautious'),
    ],
  },
  {
    ja: '歩き始めの様子は？',
    en: 'How do walks start?',
    choices: [
      option('勢いよく飛び出す', 'Bursts into a run', 'toughness', 'morning-enjoyer'),
      option('のんびり一歩ずつ', 'Takes it slow', 'my-pace', 'evening-relaxer'),
      option('まず周りを確かめる', 'Checks the surroundings', 'cautious', 'delicate-care'),
      option('地面のにおいを追いかける', 'Follows a scent', 'explorer', 'marking-king'),
      option(
        '寒いとおうちに戻りたがる',
        'Turns back in the cold',
        'cold-sensitive',
        'stamina-saver'
      ),
    ],
  },
  {
    ja: '足を止めるきっかけは？',
    en: 'What makes your dog stop?',
    choices: [
      option('鳥や虫の動き', 'A bird or a bug', 'wildlife-watcher', 'explorer'),
      option('マーキングしたい電柱', 'A post to mark', 'marking-king', 'routine-keeper'),
      option('優しそうな人', 'A friendly face', 'cuddle-seeker', 'evening-relaxer'),
      option('急に吹いた冷たい風', 'A sudden chilly breeze', 'delicate-care', 'cold-sensitive'),
      option('ひと休みできるベンチ', 'A bench for a break', 'stamina-saver', 'shade-hunter'),
    ],
  },
  {
    ja: '分かれ道で選びそうなのは？',
    en: 'Which path would your dog pick?',
    choices: [
      option(
        '顔なじみの人に会えるいつもの道',
        'The usual route with familiar faces',
        'routine-keeper',
        'cuddle-seeker'
      ),
      option('知らないにおいがする小道', 'A trail with new scents', 'explorer', 'wildlife-watcher'),
      option('木陰が続く並木道', 'A shady avenue', 'shade-hunter', 'my-pace'),
      option('人が集まる広場', 'A plaza full of people', 'cuddle-seeker', 'morning-enjoyer'),
      option('車の音がしない道', 'A street with no traffic noise', 'cautious', 'delicate-care'),
    ],
  },
  {
    ja: '帰り道でもしたいことは？',
    en: 'What is worth one last stop on the way home?',
    choices: [
      option('飼い主さんのもとへダッシュ', 'A sprint back to you', 'toughness', 'cuddle-seeker'),
      option('ゆっくり景色を楽しむ', 'Taking in the view', 'evening-relaxer', 'my-pace'),
      option('木陰に座ってひと休み', 'A break in the shade', 'stamina-saver', 'shade-hunter'),
      option('いつもの場所に印を残す', 'Marking a favorite spot', 'marking-king', 'routine-keeper'),
      option(
        '草むらの生き物を観察',
        'Watching critters in the grass',
        'wildlife-watcher',
        'explorer'
      ),
    ],
  },
];

// 主タイプとして選べる機会が少ないタイプは、同点の場合だけ優先する。
const opportunities = new Map<TypeId, number>();
for (const { choices } of questions) {
  for (const { primary } of choices) {
    opportunities.set(primary, (opportunities.get(primary) ?? 0) + 1);
  }
}

export function predict(answers: number[]): TypeId {
  if (answers.length !== questions.length) throw new Error('Incomplete quiz');
  const scores = new Map<TypeId, number>();
  // 得点も選択機会も同じなら後半の具体的な行動を優先し、同じ設問では主タイプを優先。
  for (const [index, question] of [...questions.entries()].reverse()) {
    const choice = question.choices[answers[index]];
    if (!choice) throw new Error('Invalid answer');
    scores.set(choice.primary, (scores.get(choice.primary) ?? 0) + 2);
    scores.set(choice.secondary, (scores.get(choice.secondary) ?? 0) + 1);
  }
  return [...scores].sort(
    ([a, scoreA], [b, scoreB]) => scoreB - scoreA || opportunities.get(a)! - opportunities.get(b)!
  )[0][0];
}
