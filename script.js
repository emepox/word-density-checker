const textInput = document.getElementById("text-input");
const analyzeBtn = document.getElementById("analyze-btn");
const minCountInput = document.getElementById("min-count");
const tabs = document.querySelectorAll(".tab");
const resultsDiv = document.getElementById("results");
const filterCommon = document.getElementById("filter-common-textarea");
const filterOut = document.getElementById("filter-out-textarea");

let currentNgram = 1;
let data = {};

let originalCommonWords = new Set([
  "i", "me", "you", "he", "she", "it", "we", "they",
  "mine", "hers", "them",
  "my", "yours", "her", "his", "its", "ours", "theirs",
  "the", "those", "that", "this", "a", "an",
   "and", "to", "as", "in", "so", "of", "for", "on", "if", "then", "with", "which", "from", "at",
   "is", "were", "are", "had", "was", "could", "can",
   "not", "yes", "no", "or", 
   "what", "but", "by", "out",
]);

let currentCommonWords = new Set(originalCommonWords);
let currentUserWords = new Set();

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-záéíóúüñ\s]/gi, "")
    .split(/\s+/)
    .filter(Boolean);
}

function getFilteredOutWords() {
  return new Set([...currentCommonWords, ...currentUserWords]);
}

function getNgrams(words, n) {
  let ngrams = [];
  for (let i = 0; i <= words.length - n; i++) {
    ngrams.push(words.slice(i, i + n).join(" "));
  }
  return ngrams;
}

function countWords(words) {
  const counts = new Map();
  const filteredOut = getFilteredOutWords();
  words.forEach(w => {
    if (!filteredOut.has(w)) {
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  });
  return counts;
}

function updateSetsFromTextareas() {
  currentCommonWords = new Set(
    filterCommon.value
      .toLowerCase()
      .split(",")
      .map(w => w.trim())
      .filter(Boolean)
  );

  currentUserWords = new Set(
    filterOut.value
      .toLowerCase()
      .split(",")
      .map(w => w.trim())
      .filter(Boolean)
  );
}

function analyze() {
  updateSetsFromTextareas();

  const words = tokenize(textInput.value);

  data = {};
  for (let n = 1; n <= 3; n++) {
    const ngrams = getNgrams(words, n);
    data[n] = countWords(ngrams);
  }
  render();
}

function render() {
  resultsDiv.innerHTML = "";
  const minCount = parseInt(minCountInput.value, 10);
  const counts = [...data[currentNgram].entries()]
    .filter(([_, count]) => count >= minCount)
    .sort((a, b) => b[1] - a[1]);

  counts.forEach(([word, count]) => {
    const item = document.createElement("div");
    item.className = "word-item";
    item.innerHTML = `<span>${word} (${count})</span>`;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "x";

    removeBtn.onclick = () => {
      if (originalCommonWords.has(word)) {
        currentCommonWords.add(word);
        filterCommon.value = [...currentCommonWords].join(", ");
      } else {
        currentUserWords.add(word);
        filterOut.value = [...currentUserWords].join(", ");
      }

      const words = tokenize(textInput.value);
      data[currentNgram] = countWords(getNgrams(words, currentNgram));

      render();
    };

    item.appendChild(removeBtn);
    resultsDiv.appendChild(item);
  });
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentNgram = parseInt(tab.dataset.ngram, 10);
    render();
  });
});

analyzeBtn.addEventListener("click", analyze);

window.addEventListener("DOMContentLoaded", () => {
  filterCommon.value = [...currentCommonWords].join(", ");
});

[filterCommon, filterOut].forEach(el => {
  el.addEventListener("input", () => {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  });
});
