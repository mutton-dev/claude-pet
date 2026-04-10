// 全種族ファイルをインポートすることで registerSprite() が実行され、レジストリに登録される
import "./common.ts"
import "./dragon.ts"
import "./slime.ts"
import "./golem.ts"
import "./phoenix.ts"
import "./fairy.ts"
import "./mecha.ts"
import "./ghost.ts"
import "./cat.ts"

export { registerSprite, getSprite, spriteId } from "./registry.ts"
export { getEmotionFrames, detectEmotion } from "./emotions.ts"
