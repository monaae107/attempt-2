import { useState, useRef } from "react";

const COLORS = {
  bg: "#FFF9F0",
  pink: "#FF6B9D",
  yellow: "#FFD93D",
  mint: "#6BCB77",
  blue: "#4D96FF",
  purple: "#C77DFF",
  orange: "#FF9A3C",
  dark: "#1A1A2E",
  card: "#FFFFFF",
};

const CATEGORIES = ["👕 Tops", "👖 Bottoms", "👗 Dresses", "🧥 Outerwear", "👟 Shoes", "👜 Accessories"];

const TAG_COLORS = [COLORS.pink, COLORS.blue, COLORS.mint, COLORS.purple, COLORS.orange, COLORS.yellow];

function Pill({ label, color, onClick, small }) {
  return (
    <span
      onClick={onClick}
      style={{
        background: color + "22",
        color: color,
        border: `1.5px solid ${color}`,
        borderRadius: 999,
        padding: small ? "2px 10px" : "4px 14px",
        fontSize: small ? 11 : 12,
        fontWeight: 700,
        cursor: onClick ? "pointer" : "default",
        whiteSpace: "nowrap",
        fontFamily: "'Nunito', sans-serif",
      }}
    >
      {label}
    </span>
  );
}

function ClothingCard({ item, onSelect, selected, onRemove }) {
  return (
    <div
      onClick={() => onSelect && onSelect(item)}
      style={{
        background: COLORS.card,
        borderRadius: 18,
        border: `2.5px solid ${selected ? COLORS.pink : "#F0E6FF"}`,
        boxShadow: selected ? `0 0 0 3px ${COLORS.pink}44` : "0 4px 16px #0001",
        overflow: "hidden",
        cursor: onSelect ? "pointer" : "default",
        transition: "all 0.18s",
        position: "relative",
        transform: selected ? "scale(1.03)" : "scale(1)",
      }}
    >
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
          style={{
            position: "absolute", top: 7, right: 7, zIndex: 2,
            background: "#fff", border: "none", borderRadius: 999,
            width: 22, height: 22, fontSize: 13, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#aaa", boxShadow: "0 1px 4px #0002",
          }}
        >✕</button>
      )}
      <div style={{
        width: "100%", aspectRatio: "1/1", background: "#F9F4FF",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 52, overflow: "hidden",
      }}>
        {item.image
          ? <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span>{item.emoji || "👕"}</span>
        }
      </div>
      <div style={{ padding: "10px 12px 12px" }}>
        <div style={{ fontWeight: 800, fontSize: 13, color: COLORS.dark, fontFamily: "'Nunito', sans-serif", marginBottom: 4 }}>
          {item.name}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          <Pill label={item.category.split(" ").slice(1).join(" ")} color={TAG_COLORS[CATEGORIES.indexOf(item.category) % TAG_COLORS.length]} small />
          {item.color && <Pill label={item.color} color={COLORS.orange} small />}
        </div>
      </div>
    </div>
  );
}

function OutfitCard({ outfit, onDelete }) {
  return (
    <div style={{
      background: COLORS.card,
      borderRadius: 20,
      border: "2px solid #F0E6FF",
      boxShadow: "0 4px 20px #0001",
      padding: 16,
      position: "relative",
    }}>
      {onDelete && (
        <button onClick={() => onDelete(outfit.id)} style={{
          position: "absolute", top: 10, right: 10,
          background: "#fff", border: "none", borderRadius: 999,
          width: 24, height: 24, fontSize: 14, cursor: "pointer",
          color: "#aaa", boxShadow: "0 1px 4px #0002",
        }}>✕</button>
      )}
      <div style={{ fontWeight: 800, fontSize: 15, color: COLORS.dark, fontFamily: "'Nunito', sans-serif", marginBottom: 8 }}>
        {outfit.name}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
        {outfit.items.map(item => (
          <div key={item.id} style={{
            width: 52, height: 52, borderRadius: 12,
            background: "#F9F4FF", overflow: "hidden",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, border: "1.5px solid #EEE",
          }}>
            {item.image
              ? <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : item.emoji || "👕"
            }
          </div>
        ))}
      </div>
      {outfit.note && <div style={{ fontSize: 12, color: "#999", fontFamily: "'Nunito', sans-serif" }}>📝 {outfit.note}</div>}
    </div>
  );
}

function LoadingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
      {[0,1,2].map(i => (
        <span key={i} style={{
          width: 7, height: 7, borderRadius: "50%", background: COLORS.pink,
          display: "inline-block",
          animation: `bounce 0.9s ${i * 0.15}s infinite`,
        }} />
      ))}
      <style>{`@keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)} }`}</style>
    </span>
  );
}

// ---- Main App ----
export default function WardrobeAI() {
  const [tab, setTab] = useState("wardrobe");
  const [wardrobe, setWardrobe] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);
  const [pendingImage, setPendingImage] = useState(null);
  const [outfitBuilderItems, setOutfitBuilderItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [outfitNote, setOutfitNote] = useState("");
  const [aiOutfit, setAiOutfit] = useState(null);
  const [genSeason, setGenSeason] = useState("");
  const [genOccasion, setGenOccasion] = useState("");
  const [genMustId, setGenMustId] = useState("");
  const [genStep, setGenStep] = useState(""); // "searching" | "styling" | ""
  const [filterCat, setFilterCat] = useState("All");
  const [successMsg, setSuccessMsg] = useState("");
  const fileRef = useRef();
  const cameraRef = useRef();

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 2500);
  };

  // Analyze image with Claude
  const analyzeClothing = async (base64, mimeType) => {
    setAnalyzing(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mimeType, data: base64 } },
              { type: "text", text: `Analyze this clothing item and respond ONLY with a JSON object (no markdown, no backticks) with these fields:
{
  "name": "short descriptive name (e.g. White Linen Shirt)",
  "category": one of exactly these: "👕 Tops", "👖 Bottoms", "👗 Dresses", "🧥 Outerwear", "👟 Shoes", "👜 Accessories",
  "color": "main color(s)",
  "style": "brief style tag (e.g. Casual, Formal, Sporty)",
  "emoji": "one relevant emoji"
}` }
            ]
          }]
        })
      });
      const data = await response.json();
      const text = data.content.map(b => b.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      return JSON.parse(clean);
    } catch (e) {
      return { name: "New Item", category: "👕 Tops", color: "Unknown", style: "Casual", emoji: "👕" };
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      const base64 = dataUrl.split(",")[1];
      const mimeType = file.type;
      setAnalyzing(true);
      const info = await analyzeClothing(base64, mimeType);
      setPendingItem({ ...info, image: dataUrl, id: Date.now() });
      setPendingImage(dataUrl);
      setAnalyzing(false);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const confirmAddItem = () => {
    if (!pendingItem) return;
    setWardrobe(prev => [pendingItem, ...prev]);
    setPendingItem(null);
    setPendingImage(null);
    showSuccess("✨ Added to your wardrobe!");
  };

  const removeItem = (id) => setWardrobe(prev => prev.filter(i => i.id !== id));

  // AI Outfit Generator with web search for style references
  const generateOutfit = async ({ season, occasion, mustIncludeId }) => {
    if (wardrobe.length < 2) return;
    setAiLoading(true);
    setAiOutfit(null);
    setGenStep("searching");
    try {
      const catalog = wardrobe.map(i => `ID:${i.id} | ${i.name} | ${i.category} | ${i.color} | ${i.style}`).join("\n");
      const mustLine = mustIncludeId ? `\nYou MUST include item with ID:${mustIncludeId} in the outfit.` : "";

      // Step 1: Use web search to get real style references first
      setGenStep("searching");
      const mustItem = mustIncludeId ? wardrobe.find(i => i.id === mustIncludeId) : null;
      const searchContext = mustItem
        ? `${mustItem.name} ${occasion} outfit ${season} fashion styling`
        : `${season} ${occasion} outfit ideas fashion styling combinations`;

      const searchResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: [{
            role: "user",
            content: `Search for: "${searchContext} site:pinterest.com OR site:whowhatwear.com OR site:refinery29.com OR site:byrdie.com"

Find real outfit combinations and styling rules for ${season} ${occasion} looks. What clothing pieces work well together? What color combinations are stylish? What should and shouldn't be paired? Give me concrete fashion rules based on the results.`
          }]
        })
      });

      const searchData = await searchResponse.json();
      const styleInsights = searchData.content
        .map(b => b.type === "text" ? b.text : "")
        .filter(Boolean).join("\n");

      // Step 2: Use those insights to pick from the actual wardrobe
      setGenStep("styling");
      const outfitResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 800,
          messages: [{
            role: "user",
            content: `You are a fashion stylist. You just researched current style trends and here are your notes:

---STYLE RESEARCH---
${styleInsights}
---END RESEARCH---

Now, using ONLY the items below (do not invent items), pick 2-4 pieces that form a genuinely stylish, cohesive outfit. Apply the fashion rules from your research — think about color harmony, proportion, style compatibility, and occasion-appropriateness. Reject any combinations that clash or look bad together.

MY WARDROBE (ONLY use these):
${catalog}

Requirements:
- Season: ${season}
- Occasion: ${occasion}${mustLine}
- Items must actually look good together based on real fashion principles
- Consider color, texture, and style compatibility

Respond ONLY with JSON (no backticks, no markdown):
{"outfitName":"creative outfit name","itemIds":[IDs as numbers],"tip":"specific styling tip mentioning why these pieces work together","styleReason":"one sentence explaining the color/style harmony"}`
          }]
        })
      });

      const outfitData = await outfitResponse.json();
      const text = outfitData.content.map(b => b.text || "").join("");
      const clean = text.replace(/\`\`\`json|\`\`\`/g, "").trim();
      const result = JSON.parse(clean);
      const outfitItems = result.itemIds.map(id => wardrobe.find(i => i.id == id)).filter(Boolean);
      setAiOutfit({ ...result, items: outfitItems });
    } catch (e) {
      setAiOutfit({ outfitName: "Oops!", items: [], tip: "Couldn't generate — try again!" });
    } finally {
      setAiLoading(false);
      setGenStep("");
    }
  };

  const saveAiOutfit = () => {
    if (!aiOutfit || !aiOutfit.items.length) return;
    setOutfits(prev => [{ id: Date.now(), name: aiOutfit.outfitName, items: aiOutfit.items, note: aiOutfit.tip }, ...prev]);
    setAiOutfit(null);
    showSuccess("💾 Outfit saved!");
  };

  // Manual outfit builder
  const toggleOutfitItem = (item) => {
    setOutfitBuilderItems(prev =>
      prev.find(i => i.id === item.id) ? prev.filter(i => i.id !== item.id) : [...prev, item]
    );
  };

  const saveManualOutfit = () => {
    if (!outfitBuilderItems.length || !outfitName.trim()) return;
    setOutfits(prev => [{ id: Date.now(), name: outfitName, items: outfitBuilderItems, note: outfitNote }, ...prev]);
    setOutfitBuilderItems([]);
    setOutfitName("");
    setOutfitNote("");
    showSuccess("💾 Outfit saved!");
  };

  const filtered = filterCat === "All" ? wardrobe : wardrobe.filter(i => i.category === filterCat);

  const tabStyle = (t) => ({
    flex: 1, padding: "10px 0", border: "none", borderRadius: 14,
    background: tab === t ? COLORS.dark : "transparent",
    color: tab === t ? "#fff" : "#888",
    fontWeight: 800, fontSize: 13, cursor: "pointer",
    fontFamily: "'Nunito', sans-serif",
    transition: "all 0.18s",
  });

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, fontFamily: "'Nunito', sans-serif",
      backgroundImage: "radial-gradient(circle at 15% 10%, #FFD93D22 0%, transparent 50%), radial-gradient(circle at 85% 80%, #C77DFF22 0%, transparent 50%)",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, textarea { font-family: 'Nunito', sans-serif; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-thumb { background: #ddd; border-radius: 3px; }
        .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
      `}</style>

      {/* Header */}
      <div style={{ background: COLORS.dark, padding: "18px 20px 14px", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 26 }}>✨</span>
            <div>
              <div style={{ color: "#fff", fontWeight: 900, fontSize: 20, letterSpacing: -0.5 }}>StyleAI</div>
              <div style={{ color: "#aaa", fontSize: 11 }}>Your AI Wardrobe Assistant</div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
              <span style={{ background: COLORS.pink + "33", color: COLORS.pink, borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>
                {wardrobe.length} items
              </span>
              <span style={{ background: COLORS.mint + "33", color: COLORS.mint, borderRadius: 999, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>
                {outfits.length} outfits
              </span>
            </div>
          </div>
          <div style={{ display: "flex", background: "#ffffff11", borderRadius: 16, padding: 4, gap: 2 }}>
            {[["wardrobe","👗 Wardrobe"],["generate","🪄 AI Outfit"],["create","✏️ Build"],["saved","💾 Saved"]].map(([t,l]) => (
              <button key={t} style={tabStyle(t)} onClick={() => setTab(t)}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {successMsg && (
        <div style={{
          position: "fixed", top: 80, left: "50%", transform: "translateX(-50%)",
          background: COLORS.dark, color: "#fff", borderRadius: 999, padding: "10px 22px",
          fontWeight: 800, fontSize: 14, zIndex: 999, boxShadow: "0 8px 32px #0003",
          animation: "fadeIn 0.2s",
        }}>
          {successMsg}
          <style>{`@keyframes fadeIn{from{opacity:0;transform:translateX(-50%) translateY(-8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}`}</style>
        </div>
      )}

      <div style={{ maxWidth: 520, margin: "0 auto", padding: "20px 16px 100px" }}>

        {/* ===== WARDROBE TAB ===== */}
        {tab === "wardrobe" && (
          <>
            {/* Upload */}
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageUpload} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={handleImageUpload} />

            {analyzing ? (
              <div style={{
                background: "linear-gradient(135deg, #FF6B9D22, #C77DFF22)",
                border: `2.5px dashed ${COLORS.pink}`,
                borderRadius: 20, padding: "22px", textAlign: "center", marginBottom: 20,
              }}>
                <LoadingDots />
                <div style={{ marginTop: 8, color: COLORS.pink, fontWeight: 700, fontSize: 14 }}>Analyzing your item...</div>
              </div>
            ) : (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#bbb", textAlign: "center", marginBottom: 10, letterSpacing: 0.5 }}>ADD CLOTHING ITEM</div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => cameraRef.current.click()}
                    style={{
                      flex: 1, padding: "18px 10px", borderRadius: 18,
                      background: "linear-gradient(135deg, #FF6B9D, #FF9A3C)",
                      border: "none", color: "#fff", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                      boxShadow: "0 4px 16px #FF6B9D44",
                    }}
                  >
                    <span style={{ fontSize: 28 }}>📷</span>
                    <span style={{ fontWeight: 800, fontSize: 13, fontFamily: "'Nunito', sans-serif" }}>Take Photo</span>
                    <span style={{ fontSize: 10, opacity: 0.85, fontFamily: "'Nunito', sans-serif" }}>Open camera</span>
                  </button>
                  <button
                    onClick={() => fileRef.current.click()}
                    style={{
                      flex: 1, padding: "18px 10px", borderRadius: 18,
                      background: "linear-gradient(135deg, #C77DFF, #4D96FF)",
                      border: "none", color: "#fff", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
                      boxShadow: "0 4px 16px #C77DFF44",
                    }}
                  >
                    <span style={{ fontSize: 28 }}>🖼️</span>
                    <span style={{ fontWeight: 800, fontSize: 13, fontFamily: "'Nunito', sans-serif" }}>Photo Library</span>
                    <span style={{ fontSize: 10, opacity: 0.85, fontFamily: "'Nunito', sans-serif" }}>Choose existing</span>
                  </button>
                </div>
              </div>
            )}

            {/* Pending item preview */}
            {pendingItem && (
              <div style={{
                background: "#fff", borderRadius: 20, border: `2px solid ${COLORS.yellow}`,
                boxShadow: `0 0 0 3px ${COLORS.yellow}33`, padding: 16, marginBottom: 20,
              }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: COLORS.dark, marginBottom: 10 }}>✅ AI identified this item:</div>
                <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div style={{ width: 72, height: 72, borderRadius: 14, overflow: "hidden", flexShrink: 0, background: "#F9F4FF" }}>
                    {pendingImage && <img src={pendingImage} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <input
                      value={pendingItem.name}
                      onChange={e => setPendingItem(p => ({ ...p, name: e.target.value }))}
                      style={{
                        fontWeight: 800, fontSize: 15, color: COLORS.dark, border: "none",
                        borderBottom: `2px solid ${COLORS.yellow}`, background: "transparent",
                        width: "100%", marginBottom: 6, outline: "none", padding: "2px 0",
                      }}
                    />
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      <Pill label={pendingItem.category} color={COLORS.purple} small />
                      <Pill label={pendingItem.color} color={COLORS.orange} small />
                      <Pill label={pendingItem.style} color={COLORS.blue} small />
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button onClick={confirmAddItem} style={{
                    flex: 1, padding: "10px", borderRadius: 14, border: "none",
                    background: COLORS.dark, color: "#fff", fontWeight: 800, fontSize: 14, cursor: "pointer",
                  }}>Add to Wardrobe ✨</button>
                  <button onClick={() => { setPendingItem(null); setPendingImage(null); }} style={{
                    padding: "10px 16px", borderRadius: 14, border: `2px solid #eee`,
                    background: "#fff", color: "#aaa", fontWeight: 700, fontSize: 14, cursor: "pointer",
                  }}>Cancel</button>
                </div>
              </div>
            )}

            {/* Filter */}
            {wardrobe.length > 0 && (
              <div style={{ display: "flex", gap: 6, overflowX: "auto", marginBottom: 14, paddingBottom: 4 }}>
                {["All", ...CATEGORIES].map((cat, i) => (
                  <Pill
                    key={cat}
                    label={cat === "All" ? "All 🌈" : cat}
                    color={cat === filterCat ? COLORS.pink : "#aaa"}
                    onClick={() => setFilterCat(cat)}
                  />
                ))}
              </div>
            )}

            {wardrobe.length === 0 && !pendingItem && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#ccc" }}>
                <div style={{ fontSize: 48, marginBottom: 10 }}>👗</div>
                <div style={{ fontWeight: 700 }}>Your wardrobe is empty</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Upload your first clothing item above!</div>
              </div>
            )}

            <div className="card-grid">
              {filtered.map(item => (
                <ClothingCard key={item.id} item={item} onRemove={removeItem} />
              ))}
            </div>
          </>
        )}

        {/* ===== GENERATE TAB ===== */}
        {tab === "generate" && (
          <>
            {/* Header */}
            <div style={{
              background: "linear-gradient(135deg, #FF6B9D, #C77DFF)",
              borderRadius: 22, padding: "20px 20px 18px", marginBottom: 18, color: "#fff",
            }}>
              <div style={{ fontSize: 32, marginBottom: 4 }}>🪄</div>
              <div style={{ fontWeight: 900, fontSize: 18 }}>AI Outfit Generator</div>
              <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>
                {wardrobe.length < 2 ? "Add at least 2 items first" : `${wardrobe.length} items in your wardrobe`}
              </div>
            </div>

            {/* Season picker */}
            <div style={{ background: "#fff", borderRadius: 18, border: "2px solid #F0E6FF", padding: 16, marginBottom: 12 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: COLORS.dark, marginBottom: 10 }}>🌤 What season?</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[["🌸","Spring"],["☀️","Summer"],["🍂","Fall"],["❄️","Winter"],["🌈","Any"]].map(([emoji, s]) => (
                  <button key={s} onClick={() => setGenSeason(s)} style={{
                    padding: "8px 14px", borderRadius: 12, border: `2px solid ${genSeason === s ? COLORS.purple : "#eee"}`,
                    background: genSeason === s ? COLORS.purple + "18" : "#fafafa",
                    color: genSeason === s ? COLORS.purple : "#777",
                    fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Nunito', sans-serif",
                  }}>{emoji} {s}</button>
                ))}
              </div>
            </div>

            {/* Occasion picker */}
            <div style={{ background: "#fff", borderRadius: 18, border: "2px solid #F0E6FF", padding: 16, marginBottom: 12 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: COLORS.dark, marginBottom: 10 }}>🎉 What's the occasion?</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[["😎","Casual"],["💼","Work"],["🥂","Night Out"],["🏃","Sporty"],["💐","Date"],["✈️","Travel"],["🎓","Formal"]].map(([emoji, o]) => (
                  <button key={o} onClick={() => setGenOccasion(o)} style={{
                    padding: "8px 14px", borderRadius: 12, border: `2px solid ${genOccasion === o ? COLORS.blue : "#eee"}`,
                    background: genOccasion === o ? COLORS.blue + "18" : "#fafafa",
                    color: genOccasion === o ? COLORS.blue : "#777",
                    fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Nunito', sans-serif",
                  }}>{emoji} {o}</button>
                ))}
              </div>
            </div>

            {/* Must-include picker */}
            {wardrobe.length > 0 && (
              <div style={{ background: "#fff", borderRadius: 18, border: "2px solid #F0E6FF", padding: 16, marginBottom: 18 }}>
                <div style={{ fontWeight: 800, fontSize: 13, color: COLORS.dark, marginBottom: 4 }}>👆 Must include a specific piece? <span style={{ color: "#bbb", fontWeight: 600 }}>(optional)</span></div>
                <div style={{ fontSize: 11, color: "#aaa", marginBottom: 10 }}>Tap an item to lock it into the outfit</div>
                <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                  <div
                    onClick={() => setGenMustId("")}
                    style={{
                      flexShrink: 0, width: 56, height: 56, borderRadius: 14,
                      border: `2px solid ${!genMustId ? COLORS.pink : "#eee"}`,
                      background: !genMustId ? COLORS.pink + "18" : "#fafafa",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 20, cursor: "pointer",
                    }}
                  >🚫</div>
                  {wardrobe.map(item => (
                    <div key={item.id} onClick={() => setGenMustId(item.id === genMustId ? "" : item.id)} style={{
                      flexShrink: 0, width: 56, height: 56, borderRadius: 14,
                      border: `2.5px solid ${genMustId === item.id ? COLORS.pink : "#eee"}`,
                      boxShadow: genMustId === item.id ? `0 0 0 3px ${COLORS.pink}33` : "none",
                      overflow: "hidden", background: "#F9F4FF", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24,
                      transition: "all 0.15s",
                    }}>
                      {item.image ? <img src={item.image} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : item.emoji}
                    </div>
                  ))}
                </div>
                {genMustId && (
                  <div style={{ marginTop: 8, fontSize: 12, color: COLORS.pink, fontWeight: 700 }}>
                    ✅ {wardrobe.find(i => i.id === genMustId)?.name} will be included
                  </div>
                )}
              </div>
            )}

            {/* Generate button */}
            <button
              onClick={() => generateOutfit({ season: genSeason || "Any", occasion: genOccasion || "Casual", mustIncludeId: genMustId })}
              disabled={wardrobe.length < 2 || aiLoading}
              style={{
                width: "100%", padding: "14px", borderRadius: 16, border: "none",
                background: wardrobe.length < 2 ? "#ccc" : "linear-gradient(135deg, #FF6B9D, #C77DFF)",
                color: "#fff", fontWeight: 900, fontSize: 16, cursor: wardrobe.length < 2 ? "not-allowed" : "pointer",
                marginBottom: 20, fontFamily: "'Nunito', sans-serif",
              }}
            >
              {aiLoading
                ? <>
                    <LoadingDots />&nbsp;
                    {genStep === "searching" ? "🔍 Finding style references..." : "🎨 Styling your outfit..."}
                  </>
                : "✨ Generate Outfit"}
            </button>

            {/* Result */}
            {aiOutfit && (
              <div style={{ background: "#fff", borderRadius: 20, border: `2px solid ${COLORS.mint}`, padding: 18, marginBottom: 20 }}>
                <div style={{ fontWeight: 900, fontSize: 17, color: COLORS.dark, marginBottom: 4 }}>🌟 {aiOutfit.outfitName}</div>
                {aiOutfit.styleReason && (
                  <div style={{ background: "#F0FFF4", border: "1.5px solid #6BCB77", borderRadius: 10, padding: "7px 11px", fontSize: 12, color: "#2d7a3a", fontWeight: 700, marginBottom: 8 }}>
                    ✅ {aiOutfit.styleReason}
                  </div>
                )}
                {aiOutfit.tip && <div style={{ color: "#888", fontSize: 12, marginBottom: 12 }}>💡 {aiOutfit.tip}</div>}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                  {aiOutfit.items.map(item => (
                    <div key={item.id} style={{ textAlign: "center" }}>
                      <div style={{ width: 64, height: 64, borderRadius: 14, overflow: "hidden", background: "#F9F4FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
                        {item.image ? <img src={item.image} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : item.emoji}
                      </div>
                      <div style={{ fontSize: 10, color: "#aaa", marginTop: 3, maxWidth: 64, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={saveAiOutfit} style={{
                    flex: 1, padding: "10px", borderRadius: 14, border: "none",
                    background: COLORS.dark, color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer",
                  }}>💾 Save Outfit</button>
                  <button onClick={() => generateOutfit({ season: genSeason || "Any", occasion: genOccasion || "Casual", mustIncludeId: genMustId })} style={{
                    padding: "10px 14px", borderRadius: 14, border: `2px solid ${COLORS.pink}`,
                    background: "#fff", color: COLORS.pink, fontWeight: 700, fontSize: 13, cursor: "pointer",
                  }}>🔄 Retry</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== CREATE TAB ===== */}
        {tab === "create" && (
          <>
            <div style={{ background: "#fff", borderRadius: 20, border: "2px solid #F0E6FF", padding: 18, marginBottom: 16 }}>
              <div style={{ fontWeight: 800, fontSize: 14, color: COLORS.dark, marginBottom: 10 }}>✏️ Build Your Outfit</div>
              <input
                value={outfitName}
                onChange={e => setOutfitName(e.target.value)}
                placeholder="Outfit name (e.g. Summer Vibes 🌸)"
                style={{
                  width: "100%", padding: "10px 14px", borderRadius: 12,
                  border: `2px solid ${outfitName ? COLORS.pink : "#eee"}`, outline: "none",
                  fontSize: 14, fontWeight: 700, color: COLORS.dark, marginBottom: 8,
                  transition: "border 0.18s",
                }}
              />
              <textarea
                value={outfitNote}
                onChange={e => setOutfitNote(e.target.value)}
                placeholder="Notes or occasion (optional)"
                rows={2}
                style={{
                  width: "100%", padding: "10px 14px", borderRadius: 12,
                  border: "2px solid #eee", outline: "none", resize: "none",
                  fontSize: 13, color: "#666",
                }}
              />
            </div>

            {outfitBuilderItems.length > 0 && (
              <div style={{ background: `${COLORS.yellow}22`, borderRadius: 16, padding: 12, marginBottom: 14, border: `2px solid ${COLORS.yellow}` }}>
                <div style={{ fontWeight: 700, fontSize: 12, color: COLORS.dark, marginBottom: 8 }}>Selected ({outfitBuilderItems.length})</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {outfitBuilderItems.map(item => (
                    <div key={item.id} style={{ width: 48, height: 48, borderRadius: 10, overflow: "hidden", background: "#F9F4FF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                      {item.image ? <img src={item.image} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : item.emoji}
                    </div>
                  ))}
                </div>
                <button
                  onClick={saveManualOutfit}
                  disabled={!outfitName.trim()}
                  style={{
                    marginTop: 10, width: "100%", padding: "10px", borderRadius: 14, border: "none",
                    background: outfitName.trim() ? COLORS.dark : "#ccc",
                    color: "#fff", fontWeight: 800, fontSize: 14, cursor: outfitName.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  💾 Save This Outfit
                </button>
              </div>
            )}

            {wardrobe.length === 0 ? (
              <div style={{ textAlign: "center", color: "#ccc", padding: 30 }}>
                <div style={{ fontSize: 40 }}>👗</div>
                <div style={{ fontWeight: 700, marginTop: 8 }}>No items yet!</div>
                <div style={{ fontSize: 12 }}>Add clothes in the Wardrobe tab first</div>
              </div>
            ) : (
              <>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#aaa", marginBottom: 10 }}>Tap items to add to outfit:</div>
                <div className="card-grid">
                  {wardrobe.map(item => (
                    <ClothingCard
                      key={item.id}
                      item={item}
                      selected={!!outfitBuilderItems.find(i => i.id === item.id)}
                      onSelect={toggleOutfitItem}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* ===== SAVED TAB ===== */}
        {tab === "saved" && (
          <>
            {outfits.length === 0 ? (
              <div style={{ textAlign: "center", color: "#ccc", padding: 40 }}>
                <div style={{ fontSize: 48 }}>💾</div>
                <div style={{ fontWeight: 700, marginTop: 8 }}>No saved outfits yet</div>
                <div style={{ fontSize: 12 }}>Generate or build outfits to save them here</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {outfits.map(outfit => (
                  <OutfitCard key={outfit.id} outfit={outfit} onDelete={(id) => setOutfits(prev => prev.filter(o => o.id !== id))} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
