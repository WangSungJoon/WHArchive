# data/*.json → data.js (window.DATA) — file:// 로 열어도 동작하게 fetch 대신 스크립트로 싣는다
import json, pathlib

d = pathlib.Path(__file__).parent / "data"
cars = [json.loads((d / f"{k}.json").read_text()) for k in ("tucson", "santafe", "gv70") if (d / f"{k}.json").exists()]
common = json.loads((d / "common.json").read_text()) if (d / "common.json").exists() else {}
out = "window.DATA = " + json.dumps({"cars": cars, "common": common}, ensure_ascii=False, indent=1) + ";\n"
(d.parent / "data.js").write_text(out)
print(f"data.js: cars={[c['id'] for c in cars]} common={'yes' if common else 'no'}")
