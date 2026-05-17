// ==========================================
// TEMA VE MENÜ KONTROLLERİ
// ==========================================
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const targetTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", targetTheme);
}

function showSection(sectionId) {
  document
    .querySelectorAll(".section")
    .forEach((s) => s.classList.remove("active"));
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.remove("active"));

  document.getElementById(sectionId).classList.add("active");
  document.getElementById("btn-" + sectionId).classList.add("active");
}

// ==========================================
// YALAN DEDEKTÖRÜ VE MODAL İŞLEMLERİ
// ==========================================
let currentGptPrompt = "";

function analyzeLie() {
  const userInput = document.getElementById("lie-input").value;

  if (!userInput.trim()) {
    alert("Lütfen analiz edilecek bir metin veya link girin.");
    return;
  }

  // Modal içerisindeki alıntı kısmına kullanıcının metnini yazdır
  document.getElementById("modal-user-input").innerText = `"${userInput}"`;

  // ChatGPT'ye gönderilecek asıl profesyonel prompt
  currentGptPrompt = `Lütfen aşağıdaki metni veya linki bir doğrulama uzmanı (fact-checker) gibi analiz et.\n\nCevabında şu üç ana başlığa odaklan:\n1. Güvenilirlik Değerlendirmesi: Bu içeriğin güvenilir bir kaynaktan gelme olasılığı nedir?\n2. Kritik Analiz: İçerikteki iddiaları destekleyen kanıtlar nelerdir? Duygusal dil veya manipülatif teknikler kullanılmış mı?\n3. Tavsiye: Bu içeriği paylaşmadan önce kullanıcının atması gereken doğrulama adımları neler olmalıdır?\n\nAnaliz edilecek içerik: "${userInput}"`;

  // Modalı göster
  document.getElementById("gpt-modal").classList.add("show");
}

function closeModal() {
  document.getElementById("gpt-modal").classList.remove("show");
}

function goToChatGPT() {
  const encodedPrompt = encodeURIComponent(currentGptPrompt);
  const chatGptUrl = `https://chatgpt.com/?q=${encodedPrompt}`;

  window.open(chatGptUrl, "_blank");
  closeModal();
}

function copyPrompt() {
  navigator.clipboard
    .writeText(currentGptPrompt)
    .then(() => {
      const copyBtn = document.getElementById("btn-copy");

      copyBtn.innerHTML = "✅ Kopyalandı!";
      copyBtn.style.color = "var(--success)";
      copyBtn.style.borderColor = "var(--success)";
      copyBtn.style.backgroundColor = "transparent";

      setTimeout(() => {
        copyBtn.innerHTML = "📋 Kopyala";
        copyBtn.style.color = "";
        copyBtn.style.borderColor = "";
        copyBtn.style.backgroundColor = "";
      }, 2000);
    })
    .catch((err) => {
      console.error("Kopyalama başarısız oldu: ", err);
      alert(
        "Kopyalama işlemi başarısız oldu, lütfen manuel olarak seçip kopyalayın.",
      );
    });
}

// ==========================================
// İNTERAKTİF PAYLAŞIM FRENİ (CHECKLIST)
// ==========================================
const brakeQuestions = [
  {
    text: "1. Bu içerik başkalarına veya sana ait kişisel bilgiler (adres, telefon vb.) içeriyor mu?",
    safeAnswer: "Hayır",
    unsafeAnswer: "Evet",
    explanation:
      "Kişisel verilerin izinsiz paylaşımı suçtur ve kimlik hırsızlığına, siber zorbalığa veya fiziksel tehlikelere yol açabilir.",
  },
  {
    text: "2. Bu paylaşım nefret söylemi, hakaret veya birilerini hedef gösterme amacı taşıyor mu?",
    safeAnswer: "Hayır",
    unsafeAnswer: "Evet",
    explanation:
      "Dijital ortamdaki sözler gerçek hayatta derin yaralar açabilir. Linç kültürünün bir parçası olma.",
  },
  {
    text: "3. Bu içeriğin kaynağını başka güvenilir sitelerden teyit ettin mi?",
    safeAnswer: "Evet",
    unsafeAnswer: "Hayır",
    explanation:
      "Doğrulanmamış bilgiler toplumda panik ve kutuplaşma yaratır. Kaynağı belirsizse zinciri sen kır.",
  },
  {
    text: "4. Bu içeriği sadece seni aşırı öfkelendirdiği veya korkuttuğu için mi paylaşmak istiyorsun?",
    safeAnswer: "Hayır",
    unsafeAnswer: "Evet",
    explanation:
      "Dezenformasyon yayanlar, daha fazla etkileşim almak için duygularını manipüle eder. Sakinleş ve mantığınla karar ver.",
  },
  {
    text: "5. Görseller yapay zeka ile üretilmiş veya manipüle edilmiş olabilir mi? (Mantıksız hatalar, garip eller vb.)",
    safeAnswer: "Hayır",
    unsafeAnswer: "Evet",
    explanation:
      "Yapay zeka (AI) araçları günümüzde çok gerçekçi sahte görseller üretebiliyor. Şüpheleniyorsan AI Filtresi aracımızı kullan.",
  },
];

let currentBrakeAnswers = {};

function loadBrakeQuestions() {
  const container = document.getElementById("brake-questions-container");
  container.innerHTML = "";
  currentBrakeAnswers = {};
  document.getElementById("share-result-container").style.display = "none";

  brakeQuestions.forEach((q, index) => {
    const div = document.createElement("div");
    div.className = "brake-question-card";

    div.innerHTML = `
            <div class="brake-question-text">${q.text}</div>
            <div class="brake-options">
                <button class="brake-btn" onclick="answerBrake(${index}, 'Evet', this)">Evet</button>
                <button class="brake-btn" onclick="answerBrake(${index}, 'Hayır', this)">Hayır</button>
            </div>
            <div class="brake-explanation" id="explanation-${index}">
                <strong>⚠️ NEDEN TEHLİKELİ?</strong> <br> ${q.explanation}
            </div>
        `;
    container.appendChild(div);
  });
}

function answerBrake(qIndex, answer, btnElement) {
  const question = brakeQuestions[qIndex];
  const buttons = btnElement.parentElement.querySelectorAll(".brake-btn");
  const explanation = document.getElementById(`explanation-${qIndex}`);

  buttons.forEach((btn) => btn.classList.remove("selected", "safe", "unsafe"));

  btnElement.classList.add("selected");

  if (answer === question.safeAnswer) {
    btnElement.classList.add("safe");
    explanation.classList.remove("show");
  } else {
    btnElement.classList.add("unsafe");
    explanation.classList.add("show");
  }

  currentBrakeAnswers[qIndex] = answer;
  checkBrakeStatus();
}

function checkBrakeStatus() {
  if (Object.keys(currentBrakeAnswers).length === brakeQuestions.length) {
    let isAllSafe = true;

    for (let i = 0; i < brakeQuestions.length; i++) {
      if (currentBrakeAnswers[i] !== brakeQuestions[i].safeAnswer) {
        isAllSafe = false;
        break;
      }
    }

    const resultContainer = document.getElementById("share-result-container");
    const finalMessage = document.getElementById("share-final-message");
    const finalBtn = document.getElementById("final-share-btn");

    resultContainer.style.display = "block";

    if (isAllSafe) {
      finalMessage.innerHTML =
        "<span style='color: var(--success); font-weight: bold;'>✅ Harika! Tüm testleri geçtin. Bu içeriği paylaşman güvenli görünüyor.</span>";
      finalBtn.disabled = false;
    } else {
      finalMessage.innerHTML =
        "<span style='color: var(--danger); font-weight: bold;'>🛑 Dur! Bazı kırmızı çizgileri aştın. Yukarıdaki uyarıları dikkate alarak bu içeriği paylaşmaktan vazgeçmelisin.</span>";
      finalBtn.disabled = true;
    }
  }
}

function resetBrake() {
  loadBrakeQuestions();
}

// ==========================================
// BİLİNÇ TESTİ (QUIZ) İŞLEMLERİ
// ==========================================
const quizData = [
  {
    question: "Bir haberin doğruluğunu teyit etmek için İLK neye bakmalısın?",
    options: [
      "Haberin kaç beğeni aldığına",
      "Haberin kaynağına ve güvenilirliğine",
      "Başlığın ne kadar ilgi çekici olduğuna",
    ],
    correct: 1,
  },
  {
    question: "Deepfake (Derin Kurgu) nedir?",
    options: [
      "Derin sularda yaşayan bir deniz canlısı",
      "Yeni bir sosyal medya filtresi",
      "Yapay zeka ile üretilmiş sahte video veya sesler",
    ],
    correct: 2,
  },
  {
    question: "Şok edici bir haber gördüğünde en doğru tepki nedir?",
    options: [
      "Hemen paylaşmak",
      "Paylaşım freni yapıp başka kaynaklardan araştırmak",
      "Yorumlarda tartışmak",
    ],
    correct: 1,
  },
];

let currentQuestion = 0;
let score = 0;

function loadQuiz() {
  const questionText = document.getElementById("question-text");
  const optionsContainer = document.getElementById("options-container");
  const nextBtn = document.getElementById("next-btn");

  nextBtn.style.display = "none";
  optionsContainer.innerHTML = "";
  optionsContainer.classList.remove("answered");

  const currentQuizData = quizData[currentQuestion];
  questionText.innerText = `${currentQuestion + 1}. ${currentQuizData.question}`;

  currentQuizData.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.innerText = option;
    button.classList.add("btn-option");
    button.onclick = (e) => selectOption(e, index);
    optionsContainer.appendChild(button);
  });
}

function selectOption(e, selectedIndex) {
  const optionsContainer = document.getElementById("options-container");
  const correctIndex = quizData[currentQuestion].correct;
  const nextBtn = document.getElementById("next-btn");

  optionsContainer.classList.add("answered");

  if (selectedIndex === correctIndex) {
    score++;
    e.target.classList.add("correct");
  } else {
    e.target.classList.add("wrong");
    optionsContainer.children[correctIndex].classList.add("correct");
  }

  currentQuestion++;

  if (currentQuestion < quizData.length) {
    nextBtn.style.display = "block";
    nextBtn.innerText = "Sonraki Soru";
  } else {
    nextBtn.style.display = "block";
    nextBtn.innerText = "Sonuçları Gör";
    nextBtn.onclick = showResult;
  }
}

function showResult() {
  document.getElementById("quiz-container").style.display = "none";
  document.getElementById("result-container").style.display = "block";
  const scoreText = document.getElementById("score-text");
  scoreText.innerText = `Test bitti! Toplam skorun: ${quizData.length} soruda ${score} doğru.`;
}

function resetQuiz() {
  currentQuestion = 0;
  score = 0;
  document.getElementById("quiz-container").style.display = "block";
  document.getElementById("result-container").style.display = "none";
  document.getElementById("next-btn").onclick = loadQuiz;
  loadQuiz();
}

// ==========================================
// SAYFA BAŞLATILDIĞINDA ÇALIŞACAKLAR
// ==========================================
window.onload = () => {
  loadQuiz();
  loadBrakeQuestions();
};
