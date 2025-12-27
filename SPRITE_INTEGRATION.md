# 🎨 Sprite Integration - Level Backgrounds

## ✅ What I Did

### 1. Created Background Configuration
- **File**: `frontend/src/assets/levelBackgrounds.ts`
- Maps each level to its sprite assets
- Each level has: baseLayer, landLayer, roadTiles, decorations, stones, trees, etc.

### 2. Updated GameRenderer
- **File**: `frontend/src/rendering/GameRenderer.ts`
- Added `loadTiledBackground()` method
- Loads base layer + land layer (full screen 1280x720)
- **Easy revert**: Set `useTiledBackground = false` at line ~28

### 3. Updated GameManager
- **File**: `frontend/src/game/GameManager.ts`
- Calls `loadTiledBackground()` before loading level paths
- Made `initializeLevel()` async to wait for background loading

---

## 🎯 What You'll See

### Current Implementation:
- ✅ **Base layer** (main_bg.png) - stretched to 1280x720
- ✅ **Land layer** (land.png) - stretched to 1280x720
- ⏳ **Road tiles** - NOT YET PLACED (will overlay on path)
- ⏳ **Decorations** - NOT YET PLACED

### Your Brown Path:
- Still draws the brown path on top of backgrounds
- This helps us see where to place road tiles

---

## 🔄 How to Revert (If It Breaks)

### Option 1: Quick Toggle
In `frontend/src/rendering/GameRenderer.ts` line ~28:
```typescript
private useTiledBackground = false; // Change true → false
```

### Option 2: Full Revert
In `frontend/src/rendering/GameRenderer.ts` line ~43:
```typescript
backgroundColor: 0x2d5016, // Change 0x87CEEB → 0x2d5016 (dark green)
```

---

## 📋 Next Steps (After Testing)

If backgrounds look good:
1. ✅ Place **road tiles** along the brown path
2. ✅ Scatter **decorations** (trees, stones, bushes)
3. ✅ Add **level-specific elements** (lake for L2, river for L3)
4. ✅ Replace enemy circles with animated sprites

---

## 🐛 Troubleshooting

### If you see errors:
- Check browser console (F12)
- Look for "Failed to load background" messages
- Verify files are in `frontend/public/Level X Sprites/`

### If backgrounds don't appear:
- They might be the wrong size (not 1280x720)
- Files might not be PNG format
- Paths in config might be wrong

---

## 📁 Current Structure

```
frontend/public/
├── Level 1 Sprites/
│   └── game_background_2/
│       ├── game_background_2.png (composite)
│       └── layers/
│           ├── main_bg.png ← LOADED
│           ├── land.png     ← LOADED
│           ├── road_1.png   ← Not yet used
│           └── decor_1.png  ← Not yet used
```

---

## 🎮 Test the Game!

1. Open the game (should already be running)
2. Start a new game or load a save
3. Check if you see the new backgrounds
4. Test all 3 levels

**Let me know what you see!** 🚀




