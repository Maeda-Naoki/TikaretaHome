import type { IconName } from './icons';
import { results, type TypeId } from './quiz';

export const typeIds = Object.keys(results) as TypeId[];

interface Guide {
  icon: IconName;
  related: [TypeId, TypeId];
  ja: { example: string; observation: string };
  en: { example: string; observation: string };
}

export const walkingTypes: Record<TypeId, Guide> = {
  'shade-hunter': {
    icon: 'thermometer',
    related: ['cold-sensitive', 'stamina-saver'],
    ja: {
      example: '公園に入ると、広い芝生を横切らず、木陰が続く小道へ。休むときも木の下を選びます。',
      observation:
        '同じ道でも、日陰の位置が変わると休む場所も移りますか？ 涼しい時間に歩いて確かめましょう。',
    },
    en: {
      example:
        'At the park, your dog skirts the open lawn to follow a shady trail and settles under a tree.',
      observation:
        'Walk at cooler times of day. As the shadows shift, do favorite rest stops shift too?',
    },
  },
  'cold-sensitive': {
    icon: 'cloud',
    related: ['shade-hunter', 'evening-relaxer'],
    ja: {
      example: '冷たい風が吹く朝は玄関で足踏み。日なたに出ると、少しずつ歩幅が広がります。',
      observation:
        '風の当たる角と、建物に囲まれた道で歩き方を比べてみましょう。震えたら無理せず暖かい場所へ。',
    },
    en: {
      example:
        'Your dog hesitates at the door on chilly mornings but takes longer strides in the sunshine.',
      observation:
        'Compare windy corners with sheltered streets. Head somewhere warm if your dog shivers.',
    },
  },
  'morning-enjoyer': {
    icon: 'sunrise',
    related: ['evening-relaxer', 'toughness'],
    ja: {
      example: '朝はリードを見せる前から玄関へ。最初の角でもう、公園へ向かう長い道を選びます。',
      observation: '朝と夕方で、出発の支度への反応や最初の5分の足取りに違いはありますか？',
    },
    en: {
      example:
        'Before you even pick up the leash in the morning, your dog is at the door, ready for the long route to the park.',
      observation:
        'Compare the first five minutes of morning and evening walks. When does your dog set a brisker pace?',
    },
  },
  'evening-relaxer': {
    icon: 'moon',
    related: ['morning-enjoyer', 'my-pace'],
    ja: {
      example:
        '夕方になると窓辺でそわそわ。日が傾く頃の川沿いでは、何度も足を止めながら遠くを眺めます。',
      observation:
        '夕暮れのどの時間帯に外へ行きたがりますか？ 通りの人や車の多さも一緒に記録してみましょう。',
    },
    en: {
      example:
        'Your dog waits by the window in late afternoon and pauses along the river to watch the world go by at dusk.',
      observation:
        'Note when your dog asks to go out around sunset and how busy the street is then.',
    },
  },
  toughness: {
    icon: 'zap',
    related: ['morning-enjoyer', 'stamina-saver'],
    ja: {
      example:
        '公園を一周した帰り道でも歩調は軽快。家の前を通り過ぎて、もう一周したそうに振り返ります。',
      observation:
        '行きと帰りで歩幅や呼吸がどう変わるか見てみましょう。元気そうでも途中で水分と休憩を。',
    },
    en: {
      example:
        'After a lap of the park, your dog strides right past home and looks back as if asking for another round.',
      observation:
        'Compare stride and breathing on the way out and back. Offer water and breaks even when your dog seems eager.',
    },
  },
  'my-pace': {
    icon: 'clock',
    related: ['stamina-saver', 'routine-keeper'],
    ja: {
      example:
        'ほかの犬が追い越しても、のんびり同じ歩幅で進みます。曲がり角ではじっくり行き先を決めます。',
      observation:
        'リードが緩んでいるときの自然な歩調に注目。静かな道とにぎやかな道で比べてみましょう。',
    },
    en: {
      example:
        'Other dogs trot past, but yours keeps a leisurely pace and takes time to choose a direction at each corner.',
      observation:
        'Watch your dog’s natural pace on a loose leash. Does it change between quiet and busy streets?',
    },
  },
  explorer: {
    icon: 'search',
    related: ['marking-king', 'wildlife-watcher'],
    ja: {
      example:
        '草むらに鼻を寄せ、塀のすき間まで匂いをたどります。通り過ぎた場所に戻って嗅ぎ直すことも。',
      observation:
        '鼻を下げて歩き始めた場所を覚えておきましょう。雨上がりには匂いを追う道筋が変わりますか？',
    },
    en: {
      example:
        'Nose down, your dog follows a scent from a grassy verge to a gap in the fence, then doubles back for another sniff.',
      observation:
        'Note where that nose goes down. Does the scent trail take a different turn after rain?',
    },
  },
  cautious: {
    icon: 'info',
    related: ['delicate-care', 'routine-keeper'],
    ja: {
      example:
        '見慣れない看板の手前で立ち止まり、少し離れた場所から様子をうかがって、大回りで通過します。',
      observation:
        'どのくらい離れると自分から歩き出しますか？ 近づけようとせず、安心できる距離を探しましょう。',
    },
    en: {
      example:
        'A new sign on the sidewalk brings your dog to a halt. After watching from a distance, they take a wide detour.',
      observation:
        'Give your dog room. How far away are they when they choose to start walking again?',
    },
  },
  'stamina-saver': {
    icon: 'battery-full',
    related: ['my-pace', 'shade-hunter'],
    ja: {
      example:
        '坂を上った先のベンチでひと休み。水を飲んでしばらく座ると、自分から次の道へ進みます。',
      observation: '出発から最初の休憩までの時間と、その直前の坂道や段差を記録してみましょう。',
    },
    en: {
      example:
        'At the bench above the hill, your dog sits down for a drink and a pause before setting off again.',
      observation: 'Note the time until the first break and any hills or stairs just before it.',
    },
  },
  'marking-king': {
    icon: 'map-pin',
    related: ['explorer', 'routine-keeper'],
    ja: {
      example:
        '道沿いの木を一本ずつ嗅いで、気になる場所に少しずつマーキング。帰りにも同じ木を確認します。',
      observation:
        '匂いを嗅ぐだけの場所と、マーキングする場所を比べてみましょう。周囲のルールやマナーも忘れずに。',
    },
    en: {
      example:
        'Your dog sniffs each tree, marks a select few, then checks those same trees on the return trip.',
      observation:
        'Which spots get just a sniff and which get a mark? Respect local rules and private property.',
    },
  },
  'wildlife-watcher': {
    icon: 'target',
    related: ['explorer', 'cautious'],
    ja: {
      example: '植え込みから音がすると耳がぴんと立ち、枝を移る小鳥を目で追いかけます。',
      observation:
        '耳が動いた瞬間、視線の先には何がいますか？ 追いかけずに済む距離から一緒に眺めましょう。',
    },
    en: {
      example:
        'A rustle in the hedge makes your dog prick up their ears and follow a bird from branch to branch with their eyes.',
      observation:
        'When those ears turn, follow your dog’s gaze. Stay far enough away to watch without chasing.',
    },
  },
  'routine-keeper': {
    icon: 'route',
    related: ['my-pace', 'marking-king'],
    ja: {
      example:
        '別の道から公園に入っても、お気に入りのベンチへまっすぐ。帰りもいつもの角で曲がります。',
      observation: '何日かの散歩の地図を重ねてみましょう。道順が違っても立ち寄る場所はありますか？',
    },
    en: {
      example:
        'Even from a different park entrance, your dog heads straight to the usual bench and turns at the familiar corner on the way home.',
      observation:
        'Compare several days of walk maps. Which stops stay the same even when the route changes?',
    },
  },
  'delicate-care': {
    icon: 'flower',
    related: ['cautious', 'cuddle-seeker'],
    ja: {
      example:
        'いつもの道でも、工事の音が響いたり足元が砂利に変わったりすると、飼い主の顔を見上げます。',
      observation:
        '表情やしっぽの位置が変わる直前の音や足触りをメモして、落ち着ける道を探しましょう。',
    },
    en: {
      example:
        'Even on a familiar path, your dog looks up at you when drilling starts or pavement gives way to gravel.',
      observation:
        'Note sounds and surfaces just before your dog’s expression or tail position changes. Look for a calmer route.',
    },
  },
  'cuddle-seeker': {
    icon: 'heart',
    related: ['delicate-care', 'stamina-saver'],
    ja: {
      example: '散歩の途中で飼い主の足元にぴたり。なでる手を止めると、鼻先でそっと手を押します。',
      observation:
        '数秒なでて手を止めたとき、もう一度寄ってきますか？ 離れたときはそのまま見守りましょう。',
    },
    en: {
      example:
        'Mid-walk, your dog leans against your legs and nudges your hand when you stop petting them.',
      observation:
        'Pause after a few seconds of petting. Does your dog lean in again? Give them space if they move away.',
    },
  },
};
