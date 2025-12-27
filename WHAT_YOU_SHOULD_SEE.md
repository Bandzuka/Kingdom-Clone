# 👀 What You Should See - Kingdom Clash Web

Visual guide to verify everything is working correctly.

---

## 🎮 Game Screen Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│  💰 Gold: 100   ❤️ Lives: 20   🌊 Wave: 0/10   ⭐ Score: 0          │  ← HUD (Top)
├──────────────────────────────────────────────────────────────────────┤
│                                                                        │
│   🟢                                                                   │ ← Build spots (green circles)
│         ╔═══════════════════════════════════════════╗                │
│         ║ Brown Path (enemies follow this) ·········║                │ ← Path (brown)
│   🟢    ║                                            ║    🟢          │
│         ║        🟢              🟢                  ║                │
│         ║                                            ║                │
│         ╚═══════════════════════════════════════════╝                │
│                                                                        │
│                     🚀 Start Game                                      │ ← Start button (centered bottom)
│                                                                        │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 🎬 Step-by-Step Visual Guide

### 1️⃣ Initial Screen (Game Loaded)

**You should see**:
- ✅ Dark green background
- ✅ Brown curved path across the screen
- ✅ 6 green semi-transparent circles (build spots)
- ✅ Top bar showing: Gold: 100, Lives: 20, Wave: 0/10, Score: 0
- ✅ "🚀 Start Game" button at bottom center

**If missing**:
- Check browser console (F12) for errors
- Verify running at http://localhost:5174

---

### 2️⃣ After Clicking "Start Game"

**You should see**:
- ✅ Button changes to "⏸️ Pause"
- ✅ Wave counter updates to "1/10"
- ✅ Red circles (enemies) start appearing at the left side
- ✅ Enemies move along the brown path
- ✅ Enemies are animated (moving smoothly)

**After 5 seconds**:
- ✅ Multiple red circles (Grunt enemies) visible
- ✅ They follow the curves of the path
- ✅ Lives start decreasing as enemies reach the end

---

### 3️⃣ Clicking a Build Spot (Green Circle)

**You should see**:
- ✅ Screen darkens slightly (overlay)
- ✅ Build menu appears at click location
- ✅ Menu shows "Build Tower" title
- ✅ 4 tower options displayed:
  - 🏹 Archer Tower - 50g - "Fast single-target damage"
  - 🔮 Mage Tower - 75g - "High damage, ignores armor"
  - 💣 Artillery - 100g - "Area-of-effect splash damage"
  - ⚔️ Barracks - 60g - "Spawns melee units"

**If you click outside the menu**:
- ✅ Menu closes
- ✅ Overlay disappears

---

### 4️⃣ After Building a Tower (e.g., Archer)

**You should see**:
- ✅ Brown tower sprite appears at the build spot
- ✅ Gold decreases from 100 to 50
- ✅ Menu closes automatically
- ✅ Tower starts rotating/aiming at enemies
- ✅ **Yellow dots (projectiles)** shoot from tower to enemies
- ✅ Enemies' health decreases (they may flash or shrink - visual feedback)
- ✅ Enemies disappear when killed
- ✅ Gold increases when enemies die (+10 per Grunt)
- ✅ Score increases

---

### 5️⃣ Tower Combat in Action

**Visual indicators**:
```
   🏹 (Brown circle with tower shape)
    │
    │ Yellow projectile traveling
    ↓
   🔴 (Red enemy circle)
```

**What happens**:
1. Tower detects enemy in range
2. Small yellow circle (projectile) shoots from tower
3. Projectile travels toward enemy
4. Projectile hits enemy (disappears)
5. Enemy takes damage
6. Enemy dies → disappears → you get gold + score

---

### 6️⃣ Multiple Towers Working

**After building 3 towers, you should see**:
```
Archer (brown)  →  shooting  →  Enemies
   🏹              💛💛          🔴🔴🔴

Mage (purple)   →  shooting  →  Enemies  
   🔮              💛💛          🔴🔴🔴

Artillery (gray) → shooting  →  Enemies
   💣              💛           🔴🔴
```

- ✅ Each tower fires independently
- ✅ Different fire rates visible
- ✅ Multiple projectiles in air simultaneously
- ✅ Gold counter going up as enemies die

---

### 7️⃣ Enemy Types Visual Differences

**Grunt** (Basic enemy):
- 🔴 Small red circle
- Fast spawn rate
- Dies quickly
- +10 gold

**Brute** (Appears in later waves):
- 🔴 **Larger** red circle
- Gray armor overlay (if rendered)
- Takes more hits to kill
- +25 gold

---

### 8️⃣ Wave Progression

**Between waves**:
- ✅ All enemies cleared from screen
- ✅ 3-second pause
- ✅ Wave counter increases (1/10 → 2/10)
- ✅ New wave spawns automatically

**Wave difficulty**:
- Wave 1: ~7 Grunts
- Wave 2: ~9 Grunts
- Wave 3: ~11 Grunts (pattern continues)
- Each wave has more enemies

---

### 9️⃣ When Lives Reach Zero

**Game Over Screen**:
```
┌──────────────────────────────────────────┐
│                                            │
│           Game Over                        │
│                                            │
│       Final Score: 450                     │
│       Waves Survived: 3                    │
│                                            │
└──────────────────────────────────────────┘
```

- ✅ Dark overlay covers screen
- ✅ "Game Over" in large red text
- ✅ Final score displayed
- ✅ Waves survived count
- ✅ Game simulation stops

---

## 🎨 Color Reference

| Element | Color | Visual |
|---------|-------|--------|
| **Background** | Dark green (#2d5016) | Forest theme |
| **Path** | Brown (#8b7355) | Dirt road |
| **Build Spots** | Green (#3d5a3d) | Semi-transparent |
| **Archer Tower** | Brown (#8b4513) | Wooden tower |
| **Mage Tower** | Purple (#9370db) | Magical |
| **Artillery** | Gray (#696969) | Metal cannon |
| **Grunt Enemy** | Red (#ff0000) | Basic enemy |
| **Brute Enemy** | Dark red (#8b0000) | Armored |
| **Projectiles** | Yellow (#ffff00) | Bullets/arrows |
| **HUD** | Black/Gold | Overlay UI |

---

## 🐛 Troubleshooting Visuals

### Problem: Black Screen
**Cause**: PixiJS not loading  
**Check**:
```javascript
// Open browser console (F12)
// Should see:
"PixiJS initialized"
```

### Problem: No Enemies Appearing
**Cause**: Game not started  
**Fix**: Click "Start Game" button

### Problem: Towers Not Shooting
**Cause**: No enemies in range  
**Check**:
- Are enemies spawning?
- Is tower within 150px of enemy path?
- Try building closer to path

### Problem: Projectiles Going Wrong Direction
**This is a bug** - reload the page

---

## 📏 Exact Dimensions

**Canvas Size**: 1280x720 pixels  
**Tower Range** (visual circles):
- Archer: 150px radius
- Mage: 120px radius  
- Artillery: 180px radius

**Enemy Size**: 15-25px radius  
**Tower Size**: 20px base + decoration  
**Projectile Size**: 5px radius  

---

## ✅ Visual Checklist

When everything is working, you should see:

- [ ] Game canvas renders (1280x720)
- [ ] HUD visible at top with 4 stats
- [ ] Brown path visible
- [ ] 6 green build spots
- [ ] Start button at bottom
- [ ] Enemies spawn when game starts
- [ ] Enemies move along path
- [ ] Build menu appears on click
- [ ] Towers appear after building
- [ ] Projectiles shoot from towers
- [ ] Enemies die and disappear
- [ ] Gold increases on kills
- [ ] Wave counter advances
- [ ] Game over screen on loss

If all checked, **THE GAME IS WORKING PERFECTLY!** ✨

---

## 🎥 Expected Animation Flow

1. **Smooth enemy movement** - 60 FPS
2. **Projectiles arc slightly** - Travel at 300 px/s
3. **Tower aiming** - Sprites could rotate (not implemented yet)
4. **Hit effects** - Simple disappear (could add flash)
5. **Wave transitions** - 3-second pause between waves

---

## 🖱️ Interaction Guide

### Mouse Actions
1. **Click build spot** → Opens tower menu
2. **Click tower type** → Builds tower (if enough gold)
3. **Click outside menu** → Closes menu
4. **Click Start Game** → Begins spawning
5. **Click Pause** → Freezes simulation

### Keyboard (not implemented yet)
- Space: Pause/Resume
- 1-4: Quick tower selection
- Esc: Close menu

---

## 📸 What to Screenshot for Portfolio

1. **Early game** - A few towers, first wave
2. **Mid game** - Multiple towers shooting, many enemies
3. **Tower menu** - Shows UI design
4. **Game over** - Final score screen

---

**If you see all of this, congratulations! The game is fully functional!** 🎉

Now go play and try to survive all 10 waves! 🏰⚔️







