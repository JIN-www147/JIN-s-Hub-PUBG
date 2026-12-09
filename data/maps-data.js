/* 由 data/maps.json 自动生成的本地离线直读脚本，消除 file:// 协议下的 fetch 跨域限制 */
window.PUBG_MAPS_DATA = {
  "source": "https://github.com/adzpm/pubg-map",
  "imagerySource": "https://pubg.gs/maps/",
  "tileRoot": "tiles",
  "tileSize": 256,
  "zoomLevels": [0, 1, 2, 3, 4, 5],
  "nativeZoom": 5,
  "sourcePx": 8192,
  "tileUrlTemplate": "tiles/{id}/{z}/{y}/{x}.webp",
  "tileUrlNote": "注意顺序是 {z}/{y}/{x}，不是 Leaflet 默认的 {z}/{x}/{y}；dzsave 的 y 轴自上而下",
  "scaleBasis": "源图 8192px 覆盖 格数×1.02 km（pubg.gs 实测 8×8→8.16km、4×4→4.08km、2×2→2.04km），不是 格数×1.0 km",
  "mortar": {
    "maxRangeM": 700,
    "maxRangeElevationDeg": 45,
    "formula": "R = (L + tan(beta) * (M - sqrt(M^2 - 2*L*M*tan(beta) - L^2))) / (tan(beta)^2 + 1)，M = 700"
  },
  "maps": [
    { "id": "erangel",  "nameEn": "Erangel",  "nameZh": "艾伦格", "cells": [8, 8], "extentM": 8160, "mPerPx": 0.9960938, "pxPerKm": 1003.92, "tiles": 1365, "version": "6ab4a113", "sizeMB": 11.5 },
    { "id": "miramar",  "nameEn": "Miramar",  "nameZh": "米拉玛", "cells": [8, 8], "extentM": 8160, "mPerPx": 0.9960938, "pxPerKm": 1003.92, "tiles": 1365, "version": "ecc67e93", "sizeMB": 16.3 },
    { "id": "vikendi",  "nameEn": "Vikendi",  "nameZh": "维寒迪", "cells": [8, 8], "extentM": 8160, "mPerPx": 0.9960938, "pxPerKm": 1003.92, "tiles": 1365, "version": "94d1adc7", "sizeMB": 12.1 },
    { "id": "taego",    "nameEn": "Taego",    "nameZh": "泰戈",   "cells": [8, 8], "extentM": 8160, "mPerPx": 0.9960938, "pxPerKm": 1003.92, "tiles": 1365, "version": "7a968f9b", "sizeMB": 10.7 },
    { "id": "deston",   "nameEn": "Deston",   "nameZh": "帝斯顿", "cells": [8, 8], "extentM": 8160, "mPerPx": 0.9960938, "pxPerKm": 1003.92, "tiles": 1365, "version": "8dde92cf", "sizeMB": 8.8 },
    { "id": "rondo",    "nameEn": "Rondo",    "nameZh": "荣都",   "cells": [8, 8], "extentM": 8160, "mPerPx": 0.9960938, "pxPerKm": 1003.92, "tiles": 1365, "version": "674734d9", "sizeMB": 15.4 },
    { "id": "sanhok",   "nameEn": "Sanhok",   "nameZh": "萨诺",   "cells": [4, 4], "extentM": 4080, "mPerPx": 0.4980469, "pxPerKm": 2007.84, "tiles": 1365, "version": "58578a69", "sizeMB": 9.9 },
    { "id": "paramo",   "nameEn": "Paramo",   "nameZh": "帕拉莫", "cells": [3, 3], "extentM": 3060, "mPerPx": 0.3735352, "pxPerKm": 2677.12, "tiles": 1365, "version": "c36d8c2a", "sizeMB": 8.7 },
    { "id": "karakin",  "nameEn": "Karakin",  "nameZh": "卡拉金", "cells": [2, 2], "extentM": 2040, "mPerPx": 0.2490234, "pxPerKm": 4015.69, "tiles": 1365, "version": "ca73e87a", "sizeMB": 10.0 }
  ]
}
;