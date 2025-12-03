const vocabularyList = [
    // Unit 1: bl, cl, br, cr, fl, gl
    { unit: 1, word: "black", translation: "黑色" },
    { unit: 1, word: "blanket", translation: "毛毯" },
    { unit: 1, word: "clock", translation: "時鐘" },
    { unit: 1, word: "club", translation: "社團" },
    { unit: 1, word: "broom", translation: "掃帚" },
    { unit: 1, word: "bride", translation: "新娘" },
    { unit: 1, word: "crab", translation: "螃蟹" },
    { unit: 1, word: "crocodile", translation: "鱷魚" },
    { unit: 1, word: "fly", translation: "蒼蠅" },
    { unit: 1, word: "flag", translation: "旗子" },
    { unit: 1, word: "globe", translation: "地球儀" },
    { unit: 1, word: "glass", translation: "玻璃杯" },

    // Unit 2: fr, gr, pl, sl, dr, tr
    { unit: 2, word: "frog", translation: "青蛙" },
    { unit: 2, word: "Friday", translation: "星期五" },
    { unit: 2, word: "green", translation: "綠色" },
    { unit: 2, word: "grass", translation: "草" },
    { unit: 2, word: "plate", translation: "盤子" },
    { unit: 2, word: "play", translation: "玩" },
    { unit: 2, word: "slide", translation: "溜滑梯" },
    { unit: 2, word: "sleep", translation: "睡覺" },
    { unit: 2, word: "drum", translation: "鼓" }, // Corrected from 'frum' to 'drum' based on context (dr pair)
    { unit: 2, word: "dress", translation: "洋裝" },
    { unit: 2, word: "truck", translation: "卡車" },
    { unit: 2, word: "tree", translation: "樹" },

    // Unit 3: sm, sn, sp, sw, st
    { unit: 3, word: "smile", translation: "微笑" },
    { unit: 3, word: "smoke", translation: "煙" },
    { unit: 3, word: "snack", translation: "點心" },
    { unit: 3, word: "snow", translation: "雪" },
    { unit: 3, word: "spoon", translation: "湯匙" },
    { unit: 3, word: "spot", translation: "斑點" },
    { unit: 3, word: "swing", translation: "盪鞦韆" },
    { unit: 3, word: "swim", translation: "游泳" },
    { unit: 3, word: "stop", translation: "停止" },
    { unit: 3, word: "test", translation: "考試" },
    { unit: 3, word: "stamp", translation: "郵票" },
    { unit: 3, word: "fast", translation: "快" },

    // Unit 4: sh, ch, tch, ph, wh
    { unit: 4, word: "shell", translation: "貝殼" },
    { unit: 4, word: "fish", translation: "魚" },
    { unit: 4, word: "sheep", translation: "綿羊" },
    { unit: 4, word: "brush", translation: "刷子" },
    { unit: 4, word: "chick", translation: "小雞" },
    { unit: 4, word: "lunch", translation: "午餐" },
    { unit: 4, word: "watch", translation: "手錶" },
    { unit: 4, word: "catch", translation: "抓" },
    { unit: 4, word: "phone", translation: "電話" },
    { unit: 4, word: "dolphin", translation: "海豚" },
    { unit: 4, word: "whale", translation: "鯨魚" },
    { unit: 4, word: "white", translation: "白色" },

    // Unit 5: th, ck, qu
    { unit: 5, word: "this", translation: "這個" },
    { unit: 5, word: "that", translation: "那個" },
    { unit: 5, word: "mother", translation: "母親" },
    { unit: 5, word: "father", translation: "父親" },
    { unit: 5, word: "three", translation: "三" },
    { unit: 5, word: "teeth", translation: "牙齒" },
    { unit: 5, word: "think", translation: "想" },
    { unit: 5, word: "bath", translation: "洗澡" },
    { unit: 5, word: "duck", translation: "鴨子" },
    { unit: 5, word: "rocket", translation: "火箭" },
    { unit: 5, word: "queen", translation: "女王" },
    { unit: 5, word: "quilt", translation: "棉被" },

    // Unit 6: ng, nk, nd, nt, lt, mp
    { unit: 6, word: "king", translation: "國王" },
    { unit: 6, word: "long", translation: "長" },
    { unit: 6, word: "bank", translation: "銀行" },
    { unit: 6, word: "pink", translation: "粉紅色" },
    { unit: 6, word: "wind", translation: "風" },
    { unit: 6, word: "hand", translation: "手" },
    { unit: 6, word: "tent", translation: "帳篷" },
    { unit: 6, word: "paint", translation: "油漆" },
    { unit: 6, word: "belt", translation: "皮帶" },
    { unit: 6, word: "adult", translation: "成人" },
    { unit: 6, word: "lamp", translation: "檯燈" },
    { unit: 6, word: "camp", translation: "露營" },

    // Unit 7: sk, sc, sch, spr, str, spl, squ
    { unit: 7, word: "skunk", translation: "臭鼬" },
    { unit: 7, word: "desk", translation: "書桌" },
    { unit: 7, word: "scale", translation: "磅秤" },
    { unit: 7, word: "school", translation: "學校" },
    { unit: 7, word: "spray", translation: "噴灑" },
    { unit: 7, word: "spring", translation: "春天" },
    { unit: 7, word: "string", translation: "繩子" },
    { unit: 7, word: "strong", translation: "強壯" },
    { unit: 7, word: "splash", translation: "潑水" },
    { unit: 7, word: "splint", translation: "夾板" },
    { unit: 7, word: "squid", translation: "魷魚" },
    { unit: 7, word: "square", translation: "正方形" },

    // Unit 8: c, g, s
    { unit: 8, word: "rice", translation: "米飯" },
    { unit: 8, word: "city", translation: "城市" },
    { unit: 8, word: "ice cream", translation: "冰淇淋" },
    { unit: 8, word: "cellphone", translation: "手機" },
    { unit: 8, word: "giraffe", translation: "長頸鹿" },
    { unit: 8, word: "orange", translation: "橘子" },
    { unit: 8, word: "giant", translation: "巨人" },
    { unit: 8, word: "cage", translation: "籠子" },
    { unit: 8, word: "rose", translation: "玫瑰" },
    { unit: 8, word: "jeans", translation: "牛仔褲" },
    { unit: 8, word: "cheese", translation: "起司" },
    { unit: 8, word: "legs", translation: "腿" },
];

// 如果是在 Node.js 環境下測試
if (typeof module !== 'undefined' && module.exports) {
    module.exports = vocabularyList;
}
