const YOUTUBE_CATEGORIES = [
  { id: "Music", name: "音楽" },
  { id: "Gaming", name: "ゲーム" },
  { id: "Film & Animation", name: "映画とアニメ" },
  { id: "Entertainment", name: "エンターテインメント" },
  { id: "People & Blogs", name: "人物とブログ" },
  { id: "Comedy", name: "コメディ" },
  { id: "News & Politics", name: "ニュースと政治" },
  { id: "Howto & Style", name: "ノウハウとスタイル" },
  { id: "Education", name: "教育" },
  { id: "Science & Technology", name: "科学と技術" },
  { id: "Pets & Animals", name: "ペットと動物" },
  { id: "Sports", name: "スポーツ" },
  { id: "Autos & Vehicles", name: "自動車と乗り物" },
  { id: "Travel & Events", name: "旅行とイベント" }
];

document.addEventListener("DOMContentLoaded", async () => {
  const masterToggle = document.getElementById("master-toggle");
  const authTokenInput = document.getElementById("authToken");
  const container = document.getElementById("category-container");

  const savedData = await chrome.storage.local.get(["masterEnabled", "categorySettings", "authToken"]);
  
  const masterEnabled = savedData.masterEnabled !== undefined ? savedData.masterEnabled : true;
  const categorySettings = savedData.categorySettings || {};
  authTokenInput.value = savedData.authToken || "";

  masterToggle.checked = masterEnabled;

  masterToggle.addEventListener("change", () => {
    chrome.storage.local.set({ masterEnabled: masterToggle.checked });
  });

  authTokenInput.addEventListener("input", () => {
    chrome.storage.local.set({ authToken: authTokenInput.value });
  });

  YOUTUBE_CATEGORIES.forEach(cat => {
    const isChecked = categorySettings[cat.id] !== undefined ? categorySettings[cat.id] : true;

    const card = document.createElement("div");
    card.className = "card";

    const label = document.createElement("span");
    label.className = "label-title";
    label.textContent = cat.name;

    const switchLabel = document.createElement("label");
    switchLabel.className = "switch";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = isChecked;

    input.addEventListener("change", async () => {
      const current = await chrome.storage.local.get(["categorySettings"]);
      const updated = current.categorySettings || {};
      updated[cat.id] = input.checked;
      await chrome.storage.local.set({ categorySettings: updated });
    });

    const slider = document.createElement("span");
    slider.className = "slider";

    switchLabel.appendChild(input);
    switchLabel.appendChild(slider);
    card.appendChild(label);
    card.appendChild(switchLabel);
    container.appendChild(card);
  });
});