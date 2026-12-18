// 2026-12-18 checked. 魔力暴走率アップ大はGameWithとhyperWikiで照合。
const ACCESSORY_RECIPES=[
  {
    "name": "ときどきバイキルト",
    "gold": 10000,
    "materials": [
      {
        "name": "アレキサンドライト",
        "count": 3
      },
      {
        "name": "ドラゴンのツノ",
        "count": 6
      },
      {
        "name": "つけもの石",
        "count": 10
      }
    ]
  },
  {
    "name": "ときどきスカラ",
    "gold": 10000,
    "materials": [
      {
        "name": "たそがれの樹木",
        "count": 3
      },
      {
        "name": "まじゅうの皮",
        "count": 6
      },
      {
        "name": "小さなこうら",
        "count": 10
      }
    ]
  },
  {
    "name": "ときどきピオラ",
    "gold": 10000,
    "materials": [
      {
        "name": "天使のソーマ",
        "count": 3
      },
      {
        "name": "ちょうのはね",
        "count": 6
      },
      {
        "name": "かぜきりのはね",
        "count": 10
      }
    ]
  },
  {
    "name": "ときどきインテ",
    "gold": 10000,
    "materials": [
      {
        "name": "やみのなみだ",
        "count": 3
      },
      {
        "name": "まほうの樹木",
        "count": 6
      },
      {
        "name": "白い貝がら",
        "count": 10
      }
    ]
  },
  {
    "name": "ときどきまもりの霧",
    "gold": 10000,
    "materials": [
      {
        "name": "せいじゃのはい",
        "count": 3
      },
      {
        "name": "やわらかウール",
        "count": 6
      },
      {
        "name": "ふさふさの毛皮",
        "count": 10
      }
    ]
  },
  {
    "name": "ちからため",
    "gold": 10000,
    "materials": [
      {
        "name": "オリハルコン",
        "count": 3
      },
      {
        "name": "するどい爪",
        "count": 6
      },
      {
        "name": "小さなうろこ",
        "count": 10
      }
    ]
  },
  {
    "name": "癒やしの力",
    "gold": 5000,
    "materials": [
      {
        "name": "かがやきそう",
        "count": 6
      },
      {
        "name": "けものの皮",
        "count": 10
      },
      {
        "name": "どうのこうせき",
        "count": 10
      }
    ]
  },
  {
    "name": "魔力の風",
    "gold": 5000,
    "materials": [
      {
        "name": "まりょくの土",
        "count": 6
      },
      {
        "name": "あまつゆのいと",
        "count": 10
      },
      {
        "name": "きよめの水",
        "count": 10
      }
    ]
  },
  {
    "name": "火のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "魔竜の皮",
        "count": 3
      },
      {
        "name": "オリハルコン",
        "count": 3
      },
      {
        "name": "赤い宝石",
        "count": 6
      }
    ]
  },
  {
    "name": "水のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "スライムのかんむり",
        "count": 3
      },
      {
        "name": "にじいろの布きれ",
        "count": 3
      },
      {
        "name": "赤いサンゴ",
        "count": 6
      }
    ]
  },
  {
    "name": "風のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "アレキサンドライト",
        "count": 3
      },
      {
        "name": "ときのすいしょう",
        "count": 3
      },
      {
        "name": "みかわしそう",
        "count": 6
      }
    ]
  },
  {
    "name": "地のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "オリハルコン",
        "count": 3
      },
      {
        "name": "アレキサンドライト",
        "count": 3
      },
      {
        "name": "ヘビーメタル",
        "count": 6
      }
    ]
  },
  {
    "name": "爆発のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "魔竜の皮",
        "count": 3
      },
      {
        "name": "せいじゃのはい",
        "count": 3
      },
      {
        "name": "せいれいせき",
        "count": 6
      }
    ]
  },
  {
    "name": "氷結のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "ときのすいしょう",
        "count": 3
      },
      {
        "name": "やみのなみだ",
        "count": 3
      },
      {
        "name": "やわらかウール",
        "count": 6
      }
    ]
  },
  {
    "name": "電撃のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "にじいろの布きれ",
        "count": 3
      },
      {
        "name": "たそがれの樹木",
        "count": 3
      },
      {
        "name": "いかずちのたま",
        "count": 6
      }
    ]
  },
  {
    "name": "光のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "スライムのかんむり",
        "count": 3
      },
      {
        "name": "天使のソーマ",
        "count": 3
      },
      {
        "name": "ひかりの石",
        "count": 6
      }
    ]
  },
  {
    "name": "闇のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "やみのなみだ",
        "count": 3
      },
      {
        "name": "たそがれの樹木",
        "count": 3
      },
      {
        "name": "やみの樹木",
        "count": 6
      }
    ]
  },
  {
    "name": "回復のコツ",
    "gold": 15000,
    "materials": [
      {
        "name": "せいじゃのはい",
        "count": 3
      },
      {
        "name": "天使のソーマ",
        "count": 3
      },
      {
        "name": "かがやきそう",
        "count": 6
      }
    ]
  },
  {
    "name": "ギャンブルボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "オリハルコン",
        "count": 3
      },
      {
        "name": "プラチナこうせき",
        "count": 6
      },
      {
        "name": "ホワイトパール",
        "count": 10
      }
    ]
  },
  {
    "name": "やいばのボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "魔竜の皮",
        "count": 3
      },
      {
        "name": "するどい爪",
        "count": 6
      },
      {
        "name": "きれいな枝",
        "count": 10
      }
    ]
  },
  {
    "name": "どくどくボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "たそがれの樹木",
        "count": 3
      },
      {
        "name": "緑の宝石",
        "count": 6
      },
      {
        "name": "ガマのあぶら",
        "count": 10
      }
    ]
  },
  {
    "name": "ヘロヘロボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "魔竜の皮",
        "count": 3
      },
      {
        "name": "よるのとばり",
        "count": 6
      },
      {
        "name": "みがきずな",
        "count": 10
      }
    ]
  },
  {
    "name": "スヤスヤボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "ときのすいしょう",
        "count": 3
      },
      {
        "name": "青い宝石",
        "count": 6
      },
      {
        "name": "ブルーアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "ぐるぐるボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "にじいろの布きれ",
        "count": 3
      },
      {
        "name": "さとりそう",
        "count": 6
      },
      {
        "name": "うるわしきのこ",
        "count": 10
      }
    ]
  },
  {
    "name": "ビリビリボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "天使のソーマ",
        "count": 3
      },
      {
        "name": "黄色の宝石",
        "count": 6
      },
      {
        "name": "ホワイトパール",
        "count": 10
      }
    ]
  },
  {
    "name": "マホキテボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "やみのなみだ",
        "count": 3
      },
      {
        "name": "まりょくの土",
        "count": 6
      },
      {
        "name": "ようせいの綿花",
        "count": 10
      }
    ]
  },
  {
    "name": "キラキラボディ",
    "gold": 10000,
    "materials": [
      {
        "name": "スライムのかんむり",
        "count": 3
      },
      {
        "name": "かがやきそう",
        "count": 6
      },
      {
        "name": "かがやきの樹液",
        "count": 10
      }
    ]
  },
  {
    "name": "みかわしアップ小",
    "gold": 1000,
    "materials": [
      {
        "name": "かぜきりのはね",
        "count": 5
      },
      {
        "name": "しおかぜ草",
        "count": 5
      },
      {
        "name": "ガマのあぶら",
        "count": 5
      }
    ]
  },
  {
    "name": "みかわしアップ大",
    "gold": 5000,
    "materials": [
      {
        "name": "みかわしそう",
        "count": 6
      },
      {
        "name": "かぜきりのはね",
        "count": 10
      },
      {
        "name": "しおかぜ草",
        "count": 10
      }
    ]
  },
  {
    "name": "アンチみかわし",
    "gold": 5000,
    "materials": [
      {
        "name": "赤い宝石",
        "count": 6
      },
      {
        "name": "スライムゼリー",
        "count": 10
      },
      {
        "name": "ふしぎな海草",
        "count": 10
      }
    ]
  },
  {
    "name": "会心率アップ小",
    "gold": 1000,
    "materials": [
      {
        "name": "てっこうせき",
        "count": 5
      },
      {
        "name": "小さなうろこ",
        "count": 5
      },
      {
        "name": "こおりの樹木",
        "count": 5
      }
    ]
  },
  {
    "name": "会心率アップ大",
    "gold": 5000,
    "materials": [
      {
        "name": "プラチナこうせき",
        "count": 6
      },
      {
        "name": "てっこうせき",
        "count": 10
      },
      {
        "name": "小さなうろこ",
        "count": 10
      }
    ]
  },
  {
    "name": "ピンチで会心",
    "gold": 5000,
    "materials": [
      {
        "name": "ドラゴンのツノ",
        "count": 6
      },
      {
        "name": "レッドアイ",
        "count": 10
      },
      {
        "name": "ふしぎなひだね",
        "count": 10
      }
    ]
  },
  {
    "name": "魔力暴走率アップ小",
    "gold": 1000,
    "materials": [
      {
        "name": "ふしぎな海草",
        "count": 5
      },
      {
        "name": "こうもりのはね",
        "count": 5
      },
      {
        "name": "ブルーアイ",
        "count": 5
      }
    ]
  },
  {
    "name": "ピンチで魔力暴走",
    "gold": 5000,
    "materials": [
      {
        "name": "やみの樹木",
        "count": 6
      },
      {
        "name": "パープルアイ",
        "count": 10
      },
      {
        "name": "ようせいの綿花",
        "count": 10
      }
    ]
  },
  {
    "name": "自動HP回復",
    "gold": 1000,
    "materials": [
      {
        "name": "けものの皮",
        "count": 5
      },
      {
        "name": "どうのこうせき",
        "count": 5
      },
      {
        "name": "コットン草",
        "count": 5
      }
    ]
  },
  {
    "name": "自動MP回復",
    "gold": 1000,
    "materials": [
      {
        "name": "あまつゆのいと",
        "count": 5
      },
      {
        "name": "きよめの水",
        "count": 5
      },
      {
        "name": "かがやきの樹液",
        "count": 5
      }
    ]
  },
  {
    "name": "消費MPせつやく",
    "gold": 1000,
    "materials": [
      {
        "name": "ふしぎなひだね",
        "count": 5
      },
      {
        "name": "コットン草",
        "count": 5
      },
      {
        "name": "うるわしきのこ",
        "count": 5
      }
    ]
  },
  {
    "name": "スライムキラー",
    "gold": 5000,
    "materials": [
      {
        "name": "赤いサンゴ",
        "count": 6
      },
      {
        "name": "スライムゼリー",
        "count": 10
      },
      {
        "name": "ブルーアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "ドラゴンキラー",
    "gold": 5000,
    "materials": [
      {
        "name": "ドラゴンのツノ",
        "count": 6
      },
      {
        "name": "小さなうろこ",
        "count": 10
      },
      {
        "name": "グリーンアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "魔獣キラー",
    "gold": 5000,
    "materials": [
      {
        "name": "まじゅうの皮",
        "count": 6
      },
      {
        "name": "けものの皮",
        "count": 10
      },
      {
        "name": "ふさふさの毛皮",
        "count": 10
      }
    ]
  },
  {
    "name": "自然キラー",
    "gold": 5000,
    "materials": [
      {
        "name": "まほうの樹木",
        "count": 6
      },
      {
        "name": "こおりの樹木",
        "count": 10
      },
      {
        "name": "しおかぜ草",
        "count": 10
      }
    ]
  },
  {
    "name": "悪魔キラー",
    "gold": 5000,
    "materials": [
      {
        "name": "ひかりの石",
        "count": 6
      },
      {
        "name": "こうもりのはね",
        "count": 10
      },
      {
        "name": "ようせいの綿花",
        "count": 10
      }
    ]
  },
  {
    "name": "ゾンビキラー",
    "gold": 5000,
    "materials": [
      {
        "name": "せいれいせき",
        "count": 6
      },
      {
        "name": "けもののホネ",
        "count": 10
      },
      {
        "name": "へびのぬけがら",
        "count": 10
      }
    ]
  },
  {
    "name": "物質キラー",
    "gold": 5000,
    "materials": [
      {
        "name": "プラチナこうせき",
        "count": 6
      },
      {
        "name": "どうのこうせき",
        "count": 10
      },
      {
        "name": "かがみ石",
        "count": 10
      }
    ]
  },
  {
    "name": "？？？キラー",
    "gold": 5000,
    "materials": [
      {
        "name": "紫の宝石",
        "count": 6
      },
      {
        "name": "パープルアイ",
        "count": 10
      },
      {
        "name": "ふしぎなひだね",
        "count": 10
      }
    ]
  },
  {
    "name": "どく攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "たそがれの樹木",
        "count": 3
      },
      {
        "name": "緑の宝石",
        "count": 6
      },
      {
        "name": "グリーンアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "ショック攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "魔竜の皮",
        "count": 3
      },
      {
        "name": "よるのとばり",
        "count": 6
      },
      {
        "name": "白い貝がら",
        "count": 10
      }
    ]
  },
  {
    "name": "ねむり攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "ときのすいしょう",
        "count": 3
      },
      {
        "name": "青い宝石",
        "count": 6
      },
      {
        "name": "イエローアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "こんらん攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "にじいろの布きれ",
        "count": 3
      },
      {
        "name": "さとりそう",
        "count": 6
      },
      {
        "name": "けもののホネ",
        "count": 10
      }
    ]
  },
  {
    "name": "マヒ攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "天使のソーマ",
        "count": 3
      },
      {
        "name": "黄色の宝石",
        "count": 6
      },
      {
        "name": "けものの皮",
        "count": 10
      }
    ]
  },
  {
    "name": "ザキ攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "せいじゃのはい",
        "count": 3
      },
      {
        "name": "紫の宝石",
        "count": 6
      },
      {
        "name": "へびのぬけがら",
        "count": 10
      }
    ]
  },
  {
    "name": "ミラクル攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "アレキサンドライト",
        "count": 3
      },
      {
        "name": "かがやきそう",
        "count": 6
      },
      {
        "name": "きよめの水",
        "count": 10
      }
    ]
  },
  {
    "name": "マホトラ攻撃",
    "gold": 10000,
    "materials": [
      {
        "name": "やみのなみだ",
        "count": 3
      },
      {
        "name": "まりょくの土",
        "count": 6
      },
      {
        "name": "みがきずな",
        "count": 10
      }
    ]
  },
  {
    "name": "メタルハンター",
    "gold": 1000,
    "materials": [
      {
        "name": "パープルアイ",
        "count": 5
      },
      {
        "name": "小さなこうら",
        "count": 5
      },
      {
        "name": "てっこうせき",
        "count": 5
      }
    ]
  },
  {
    "name": "メタルキラー",
    "gold": 5000,
    "materials": [
      {
        "name": "ヘビーメタル",
        "count": 6
      },
      {
        "name": "あまつゆのいと",
        "count": 10
      },
      {
        "name": "ふしぎなひだね",
        "count": 10
      }
    ]
  },
  {
    "name": "プレッシャー",
    "gold": 10000,
    "materials": [
      {
        "name": "やみのなみだ",
        "count": 3
      },
      {
        "name": "いかずちのたま",
        "count": 6
      },
      {
        "name": "こおりの樹木",
        "count": 10
      }
    ]
  },
  {
    "name": "きょうせんし",
    "gold": 3000,
    "materials": [
      {
        "name": "さとりそう",
        "count": 6
      },
      {
        "name": "うるわしきのこ",
        "count": 10
      },
      {
        "name": "けもののホネ",
        "count": 10
      }
    ]
  },
  {
    "name": "ねがえり",
    "gold": 3000,
    "materials": [
      {
        "name": "青い宝石",
        "count": 6
      },
      {
        "name": "ブルーアイ",
        "count": 10
      },
      {
        "name": "イエローアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "たいでんたいしつ",
    "gold": 3000,
    "materials": [
      {
        "name": "黄色の宝石",
        "count": 6
      },
      {
        "name": "ホワイトパール",
        "count": 10
      },
      {
        "name": "けものの皮",
        "count": 10
      }
    ]
  },
  {
    "name": "ツッコミ",
    "gold": 10000,
    "materials": [
      {
        "name": "たそがれの樹木",
        "count": 3
      },
      {
        "name": "まじゅうの皮",
        "count": 6
      },
      {
        "name": "あやかしそう",
        "count": 10
      }
    ]
  },
  {
    "name": "セラピー",
    "gold": 10000,
    "materials": [
      {
        "name": "せいじゃのはい",
        "count": 3
      },
      {
        "name": "やわらかウール",
        "count": 6
      },
      {
        "name": "コットン草",
        "count": 10
      }
    ]
  },
  {
    "name": "星のおくりもの",
    "gold": 10000,
    "materials": [
      {
        "name": "天使のソーマ",
        "count": 3
      },
      {
        "name": "ミスリルこうせき",
        "count": 6
      },
      {
        "name": "レッドアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "くじけぬ心",
    "gold": 5000,
    "materials": [
      {
        "name": "ひかりの石",
        "count": 6
      },
      {
        "name": "どうのこうせき",
        "count": 10
      },
      {
        "name": "ガマのあぶら",
        "count": 10
      }
    ]
  },
  {
    "name": "てんしのきまぐれ",
    "gold": 5000,
    "materials": [
      {
        "name": "かがやきそう",
        "count": 6
      },
      {
        "name": "ようせいの綿花",
        "count": 10
      },
      {
        "name": "へびのぬけがら",
        "count": 10
      }
    ]
  },
  {
    "name": "しっぺがえし",
    "gold": 15000,
    "materials": [
      {
        "name": "オリハルコン",
        "count": 3
      },
      {
        "name": "にじいろの布きれ",
        "count": 3
      },
      {
        "name": "やみの樹木",
        "count": 6
      }
    ]
  },
  {
    "name": "とうそうほんのう",
    "gold": 5000,
    "materials": [
      {
        "name": "ドラゴンのツノ",
        "count": 6
      },
      {
        "name": "てっこうせき",
        "count": 10
      },
      {
        "name": "レッドアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "ぼうえいほんのう",
    "gold": 5000,
    "materials": [
      {
        "name": "まじゅうの皮",
        "count": 6
      },
      {
        "name": "小さなこうら",
        "count": 10
      },
      {
        "name": "グリーンアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "かいひほんのう",
    "gold": 5000,
    "materials": [
      {
        "name": "みかわしそう",
        "count": 6
      },
      {
        "name": "かぜきりのはね",
        "count": 10
      },
      {
        "name": "パープルアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "背水の陣",
    "gold": 5000,
    "materials": [
      {
        "name": "せいれいせき",
        "count": 6
      },
      {
        "name": "かがみ石",
        "count": 10
      },
      {
        "name": "かがやきの樹液",
        "count": 10
      }
    ]
  },
  {
    "name": "ファイターズハイ",
    "gold": 5000,
    "materials": [
      {
        "name": "プラチナこうせき",
        "count": 6
      },
      {
        "name": "ガマのあぶら",
        "count": 10
      },
      {
        "name": "きれいな枝",
        "count": 10
      }
    ]
  },
  {
    "name": "マジシャンズハイ",
    "gold": 5000,
    "materials": [
      {
        "name": "まほうの樹木",
        "count": 6
      },
      {
        "name": "あまつゆのいと",
        "count": 10
      },
      {
        "name": "ふしぎな海草",
        "count": 10
      }
    ]
  },
  {
    "name": "経験値アップ小",
    "gold": 1000,
    "materials": [
      {
        "name": "スライムゼリー",
        "count": 5
      },
      {
        "name": "ふさふさの毛皮",
        "count": 5
      },
      {
        "name": "グリーンアイ",
        "count": 5
      }
    ]
  },
  {
    "name": "経験値アップ中",
    "gold": 5000,
    "materials": [
      {
        "name": "ヘビーメタル",
        "count": 6
      },
      {
        "name": "スライムゼリー",
        "count": 10
      },
      {
        "name": "ふさふさの毛皮",
        "count": 10
      }
    ]
  },
  {
    "name": "経験値アップ大",
    "gold": 10000,
    "materials": [
      {
        "name": "スライムのかんむり",
        "count": 3
      },
      {
        "name": "ヘビーメタル",
        "count": 6
      },
      {
        "name": "スライムゼリー",
        "count": 10
      }
    ]
  },
  {
    "name": "ゴールドアップ小",
    "gold": 1000,
    "materials": [
      {
        "name": "かがやきの樹液",
        "count": 5
      },
      {
        "name": "きれいな枝",
        "count": 5
      },
      {
        "name": "かがみ石",
        "count": 5
      }
    ]
  },
  {
    "name": "ゴールドアップ中",
    "gold": 5000,
    "materials": [
      {
        "name": "いかずちのたま",
        "count": 6
      },
      {
        "name": "かがやきの樹液",
        "count": 10
      },
      {
        "name": "きれいな枝",
        "count": 10
      }
    ]
  },
  {
    "name": "ゴールドアップ大",
    "gold": 10000,
    "materials": [
      {
        "name": "オリハルコン",
        "count": 3
      },
      {
        "name": "いかずちのたま",
        "count": 6
      },
      {
        "name": "かがやきの樹液",
        "count": 10
      }
    ]
  },
  {
    "name": "アイテム％アップ小",
    "gold": 1000,
    "materials": [
      {
        "name": "レッドアイ",
        "count": 5
      },
      {
        "name": "つけもの石",
        "count": 5
      },
      {
        "name": "へびのぬけがら",
        "count": 5
      }
    ]
  },
  {
    "name": "アイテム％アップ中",
    "gold": 5000,
    "materials": [
      {
        "name": "赤いサンゴ",
        "count": 6
      },
      {
        "name": "レッドアイ",
        "count": 10
      },
      {
        "name": "つけもの石",
        "count": 10
      }
    ]
  },
  {
    "name": "アイテム％アップ大",
    "gold": 10000,
    "materials": [
      {
        "name": "アレキサンドライト",
        "count": 3
      },
      {
        "name": "赤いサンゴ",
        "count": 6
      },
      {
        "name": "レッドアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "スカウト％アップ",
    "gold": 5000,
    "materials": [
      {
        "name": "ミスリルこうせき",
        "count": 6
      },
      {
        "name": "白い貝がら",
        "count": 10
      },
      {
        "name": "きよめの水",
        "count": 10
      }
    ]
  },
  {
    "name": "火ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "赤い宝石",
        "count": 6
      },
      {
        "name": "ふしぎなひだね",
        "count": 10
      },
      {
        "name": "レッドアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "火ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "赤い宝石",
        "count": 6
      },
      {
        "name": "ふしぎなひだね",
        "count": 10
      },
      {
        "name": "レッドアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "水ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "赤いサンゴ",
        "count": 6
      },
      {
        "name": "きよめの水",
        "count": 10
      },
      {
        "name": "あまつゆのいと",
        "count": 10
      }
    ]
  },
  {
    "name": "水ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "赤いサンゴ",
        "count": 6
      },
      {
        "name": "きよめの水",
        "count": 10
      },
      {
        "name": "あまつゆのいと",
        "count": 10
      }
    ]
  },
  {
    "name": "風ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "みかわしそう",
        "count": 6
      },
      {
        "name": "かぜきりのはね",
        "count": 10
      },
      {
        "name": "しおかぜ草",
        "count": 10
      }
    ]
  },
  {
    "name": "風ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "みかわしそう",
        "count": 6
      },
      {
        "name": "かぜきりのはね",
        "count": 10
      },
      {
        "name": "しおかぜ草",
        "count": 10
      }
    ]
  },
  {
    "name": "地ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "ヘビーメタル",
        "count": 6
      },
      {
        "name": "てっこうせき",
        "count": 10
      },
      {
        "name": "コットン草",
        "count": 10
      }
    ]
  },
  {
    "name": "地ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "ヘビーメタル",
        "count": 6
      },
      {
        "name": "てっこうせき",
        "count": 10
      },
      {
        "name": "コットン草",
        "count": 10
      }
    ]
  },
  {
    "name": "爆発ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "せいれいせき",
        "count": 6
      },
      {
        "name": "どうのこうせき",
        "count": 10
      },
      {
        "name": "つけもの石",
        "count": 10
      }
    ]
  },
  {
    "name": "爆発ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "せいれいせき",
        "count": 6
      },
      {
        "name": "どうのこうせき",
        "count": 10
      },
      {
        "name": "つけもの石",
        "count": 10
      }
    ]
  },
  {
    "name": "氷結ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "やわらかウール",
        "count": 6
      },
      {
        "name": "こおりの樹木",
        "count": 10
      },
      {
        "name": "ふさふさの毛皮",
        "count": 10
      }
    ]
  },
  {
    "name": "氷結ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "やわらかウール",
        "count": 6
      },
      {
        "name": "こおりの樹木",
        "count": 10
      },
      {
        "name": "ふさふさの毛皮",
        "count": 10
      }
    ]
  },
  {
    "name": "電撃ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "いかずちのたま",
        "count": 6
      },
      {
        "name": "イエローアイ",
        "count": 10
      },
      {
        "name": "スライムゼリー",
        "count": 10
      }
    ]
  },
  {
    "name": "電撃ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "いかずちのたま",
        "count": 6
      },
      {
        "name": "イエローアイ",
        "count": 10
      },
      {
        "name": "スライムゼリー",
        "count": 10
      }
    ]
  },
  {
    "name": "光ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "ひかりの石",
        "count": 6
      },
      {
        "name": "かがみ石",
        "count": 10
      },
      {
        "name": "かがやきの樹液",
        "count": 10
      }
    ]
  },
  {
    "name": "光ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "ひかりの石",
        "count": 6
      },
      {
        "name": "かがみ石",
        "count": 10
      },
      {
        "name": "かがやきの樹液",
        "count": 10
      }
    ]
  },
  {
    "name": "闇ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "やみの樹木",
        "count": 6
      },
      {
        "name": "こうもりのはね",
        "count": 10
      },
      {
        "name": "あやかしそう",
        "count": 10
      }
    ]
  },
  {
    "name": "闇ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "やみの樹木",
        "count": 6
      },
      {
        "name": "こうもりのはね",
        "count": 10
      },
      {
        "name": "あやかしそう",
        "count": 10
      }
    ]
  },
  {
    "name": "弱体化ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "するどい爪",
        "count": 6
      },
      {
        "name": "小さなこうら",
        "count": 10
      },
      {
        "name": "小さなうろこ",
        "count": 10
      }
    ]
  },
  {
    "name": "弱体化ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "するどい爪",
        "count": 6
      },
      {
        "name": "小さなこうら",
        "count": 10
      },
      {
        "name": "小さなうろこ",
        "count": 10
      }
    ]
  },
  {
    "name": "幻惑ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "ちょうのはね",
        "count": 6
      },
      {
        "name": "あやかしそう",
        "count": 10
      },
      {
        "name": "パープルアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "幻惑ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "ちょうのはね",
        "count": 6
      },
      {
        "name": "あやかしそう",
        "count": 10
      },
      {
        "name": "パープルアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "封じブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "ミスリルこうせき",
        "count": 6
      },
      {
        "name": "ふしぎな海草",
        "count": 10
      },
      {
        "name": "きれいな枝",
        "count": 10
      }
    ]
  },
  {
    "name": "封じガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "ミスリルこうせき",
        "count": 6
      },
      {
        "name": "ふしぎな海草",
        "count": 10
      },
      {
        "name": "きれいな枝",
        "count": 10
      }
    ]
  },
  {
    "name": "MP吸収ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "まりょくの土",
        "count": 6
      },
      {
        "name": "ようせいの綿花",
        "count": 10
      },
      {
        "name": "みがきずな",
        "count": 10
      }
    ]
  },
  {
    "name": "MP吸収ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "まりょくの土",
        "count": 6
      },
      {
        "name": "ようせいの綿花",
        "count": 10
      },
      {
        "name": "みがきずな",
        "count": 10
      }
    ]
  },
  {
    "name": "こんらんブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "さとりそう",
        "count": 6
      },
      {
        "name": "うるわしきのこ",
        "count": 10
      },
      {
        "name": "けもののホネ",
        "count": 10
      }
    ]
  },
  {
    "name": "こんらんガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "さとりそう",
        "count": 6
      },
      {
        "name": "うるわしきのこ",
        "count": 10
      },
      {
        "name": "けもののホネ",
        "count": 10
      }
    ]
  },
  {
    "name": "ねむりブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "青い宝石",
        "count": 6
      },
      {
        "name": "ブルーアイ",
        "count": 10
      },
      {
        "name": "イエローアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "ねむりガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "青い宝石",
        "count": 6
      },
      {
        "name": "ブルーアイ",
        "count": 10
      },
      {
        "name": "イエローアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "マヒブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "黄色の宝石",
        "count": 6
      },
      {
        "name": "ホワイトパール",
        "count": 10
      },
      {
        "name": "けものの皮",
        "count": 10
      }
    ]
  },
  {
    "name": "マヒガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "黄色の宝石",
        "count": 6
      },
      {
        "name": "ホワイトパール",
        "count": 10
      },
      {
        "name": "けものの皮",
        "count": 10
      }
    ]
  },
  {
    "name": "休みブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "よるのとばり",
        "count": 6
      },
      {
        "name": "みがきずな",
        "count": 10
      },
      {
        "name": "白い貝がら",
        "count": 10
      }
    ]
  },
  {
    "name": "休みガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "よるのとばり",
        "count": 6
      },
      {
        "name": "みがきずな",
        "count": 10
      },
      {
        "name": "白い貝がら",
        "count": 10
      }
    ]
  },
  {
    "name": "どくブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "緑の宝石",
        "count": 6
      },
      {
        "name": "ガマのあぶら",
        "count": 10
      },
      {
        "name": "グリーンアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "どくガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "緑の宝石",
        "count": 6
      },
      {
        "name": "ガマのあぶら",
        "count": 10
      },
      {
        "name": "グリーンアイ",
        "count": 10
      }
    ]
  },
  {
    "name": "即死ブレイク小",
    "gold": 5000,
    "materials": [
      {
        "name": "紫の宝石",
        "count": 6
      },
      {
        "name": "けもののホネ",
        "count": 10
      },
      {
        "name": "へびのぬけがら",
        "count": 10
      }
    ]
  },
  {
    "name": "即死ガード小",
    "gold": 5000,
    "materials": [
      {
        "name": "紫の宝石",
        "count": 6
      },
      {
        "name": "けもののホネ",
        "count": 10
      },
      {
        "name": "へびのぬけがら",
        "count": 10
      }
    ]
  }
];
ACCESSORY_RECIPES.push({name:'魔力暴走率アップ大',gold:5000,materials:[{name:'まほうの樹木',count:6},{name:'ふしぎな海草',count:10},{name:'こうもりのはね',count:10}]});
const ACCESSORY_SOURCE='https://hyperwiki.jp/dqm4/equip/';
function accessoryNorm(v){return String(v||'').normalize('NFKC').toLowerCase().replace(/眠り/g,'ねむり').replace(/混乱/g,'こんらん').replace(/毒/g,'どく').replace(/癒し/g,'癒やし').replace(/\s/g,'');}
function accessoryMatches(q){const terms=String(q||'').trim().split(/\s+/).map(accessoryNorm);return ACCESSORY_RECIPES.filter(r=>terms.every(t=>accessoryNorm(r.name+' '+r.materials.map(m=>m.name).join(' ')).includes(t)));}
function accessoryRecipeHtml(r){return '<div class="route"><strong>'+esc(r.name)+'</strong><div class="small">アクセサリー強化1回：'+r.gold.toLocaleString('ja-JP')+'G</div><table style="width:100%;text-align:left"><tbody>'+r.materials.map(m=>'<tr><td>'+esc(m.name)+'</td><td style="text-align:right">×'+m.count+'</td></tr>').join('')+'</tbody></table></div>';}
function accessorySkillHtml(name){if(typeof ACCESSORY_RECIPES==='undefined')return '';const skill=findSkill(name);const names=[name,...(skill?.abilities||[]).map(a=>a.name)].map(accessoryNorm);const rows=ACCESSORY_RECIPES.filter(r=>names.includes(accessoryNorm(r.name)));return rows.length?'<h2>アクセサリーへの付与素材</h2><p class="small">スキルそのものではなく、対応する特性を装備に付与します。</p>'+rows.map(accessoryRecipeHtml).join('')+sourceLink(ACCESSORY_SOURCE)+sourceLink('https://gamewith.jp/monsters4/563430'):'';}
function accessorySearchHtml(q,scope){if(scope!=='all'&&scope!=='accessory'&&scope!=='name'&&scope!=='ability')return '';if(!q.trim()&&scope!=='accessory')return '';const rows=accessoryMatches(q);return '<section class="card"><h2>アクセサリー付与素材（'+rows.length+'件）</h2><p class="small">カレキの町の強化屋。素材・必要Gは1回分。特性名・素材名で検索できます。</p>'+ (rows.length?rows.map(accessoryRecipeHtml).join(''):'<p>該当する確認済みレシピはありません。</p>')+''+sourceLink(ACCESSORY_SOURCE)+'</section>';}
