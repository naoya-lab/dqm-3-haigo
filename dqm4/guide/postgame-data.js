// 攻略情報の単一管理元
const POSTGAME_GUIDE = {
  "checkedAt": "2026-12-18",
  "sourceUrl": "https://gamewith.jp/monsters4/591734",
  "bosses": [
    {
      "boss": "ジャミ",
      "floor": "1階",
      "weak": "なし",
      "proofs": [
        {
          "skill": "超回復SP",
          "proof": "超回復の証"
        },
        {
          "skill": "衝撃ガードSP",
          "proof": "衝撃ガードの証"
        }
      ]
    },
    {
      "boss": "ゴンズ",
      "floor": "4階",
      "weak": "氷結",
      "proofs": [
        {
          "skill": "けんごうSP",
          "proof": "けんごうの証"
        },
        {
          "skill": "爆風ガードSP",
          "proof": "爆風ガードの証"
        }
      ]
    },
    {
      "boss": "ゲマ",
      "floor": "7階",
      "weak": "電撃・幻惑",
      "proofs": [
        {
          "skill": "闇の爆炎SP",
          "proof": "闇の爆炎の証"
        },
        {
          "skill": "流氷ガードSP",
          "proof": "流氷ガードの証"
        }
      ]
    },
    {
      "boss": "イブール",
      "floor": "9階",
      "weak": "水・地",
      "proofs": [
        {
          "skill": "聖なる吹雪SP",
          "proof": "聖なる吹雪の証"
        },
        {
          "skill": "白黒ガードSP",
          "proof": "白黒ガードの証"
        }
      ]
    },
    {
      "boss": "ミルドラース",
      "floor": "13階",
      "weak": "水",
      "proofs": [
        {
          "skill": "グランドブレスSP",
          "proof": "グランドブレスの証"
        },
        {
          "skill": "溶岩ガードSP",
          "proof": "溶岩ガードの証"
        }
      ]
    },
    {
      "boss": "エスターク",
      "floor": "頂上",
      "weak": "爆発",
      "proofs": [
        {
          "skill": "グランスペルSP",
          "proof": "グランスペルの証"
        },
        {
          "skill": "稲妻ガードSP",
          "proof": "稲妻ガードの証"
        }
      ]
    }
  ]
};
const POSTGAME_PROOFS = Object.fromEntries(POSTGAME_GUIDE.bosses.flatMap(b=>b.proofs.map(p=>[p.skill,{boss:b.boss,floor:b.floor,weak:b.weak,proof:p.proof}])));
