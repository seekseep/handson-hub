import sys, pathlib
sys.path.insert(0, str(next(p / ".claude/skills/genfig" for p in pathlib.Path(__file__).resolve().parents if (p / ".claude/skills/genfig").is_dir())))
from genfig import Canvas

c = Canvas(640, 360)

c.text(320, 44, "設定で音を ON / OFF", scale="title", anchor="middle")

# 設定（歯車）
c.node(140, 200, "設定", emoji_cp="2699", color="gray")

# ON 側（効果音・BGM を鳴らす）
c.node(490, 130, "音あり ON", emoji_cp="1f50a", color="green")

# OFF 側（鳴らさない）
c.node(490, 275, "音なし OFF", emoji_cp="1f507", color="gray")

# 歯車からトグルで切り替え
c.connector(210, 178, 430, 130, label="ON", primary=True)
c.connector(210, 222, 430, 272, label="OFF", primary=False)

c.text(320, 340, "localStorage に保存して次回も記憶", scale="caption", anchor="middle")

c.save("00-thumbnail.svg")
