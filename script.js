document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultScreen = document.getElementById('result-screen');
    const modeSelection = document.getElementById('mode-selection');
    const unitSelection = document.getElementById('unit-selection');
    const backToModeBtn = document.getElementById('back-to-mode');
    const restartBtn = document.getElementById('restart-btn');
    const gameHomeBtn = document.getElementById('game-home-btn');
    const resultHomeBtn = document.getElementById('result-home-btn');
    const scoreDisplay = document.getElementById('score');
    const questionCountDisplay = document.getElementById('question-count');
    const totalQuestionsDisplay = document.getElementById('total-questions');
    const playSoundBtn = document.getElementById('play-sound-btn');
    const optionsContainer = document.getElementById('options-container');
    const finalScoreDisplay = document.getElementById('final-score');
    const starsContainer = document.getElementById('stars-container');
    const feedbackText = document.getElementById('feedback-text');

    const toggleLangBtn = document.getElementById('toggle-lang-btn');
    const nextBtn = document.getElementById('next-btn');

    // Game State
    let score = 0;
    let currentQuestionIndex = 0;
    let totalQuestions = 10;
    let currentWordObj = null;
    let isAnswering = false;
    let gameWords = [];
    let currentMode = null; // 'unit' or 'mixed'
    let currentUnit = null; // unit number or 'all'
    let currentAccent = 'US'; // Default to US
    let isShowingTranslation = false; // Toggle state
    let currentOptionsData = []; // Store current options for toggling

    // Preload voices
    let voices = [];
    function loadVoices() {
        voices = window.speechSynthesis.getVoices();
    }
    loadVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Pronunciation Toggle Listener
    document.querySelectorAll('input[name="accent"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentAccent = e.target.value;
        });
    });

    // Mode Selection Event Listeners
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = e.currentTarget.dataset.mode;
            selectMode(mode);
        });
    });

    // Unit Selection Event Listeners
    document.querySelectorAll('.unit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const unit = e.currentTarget.dataset.unit;
            console.log('Unit selected:', unit);
            startGame(unit);
        });
    });

    // Back to Mode Selection
    backToModeBtn.addEventListener('click', () => {
        modeSelection.classList.remove('hidden');
        unitSelection.classList.add('hidden');
    });

    // Other Event Listeners
    restartBtn.addEventListener('click', () => {
        if (currentMode === 'unit') {
            startGame(currentUnit);
        } else {
            startGame('all');
        }
    });

    gameHomeBtn.addEventListener('click', goHome);
    resultHomeBtn.addEventListener('click', goHome);

    playSoundBtn.addEventListener('click', () => {
        if (currentWordObj) speakWord(currentWordObj.word);
    });

    // Toggle Language Button
    toggleLangBtn.addEventListener('click', () => {
        isShowingTranslation = !isShowingTranslation;
        toggleLangBtn.textContent = isShowingTranslation ? "顯示英文" : "顯示中文";

        // Update button text
        const buttons = optionsContainer.querySelectorAll('.option-btn');
        buttons.forEach((btn, index) => {
            if (currentOptionsData[index]) {
                btn.textContent = isShowingTranslation ? currentOptionsData[index].translation : currentOptionsData[index].word;
            }
        });
    });

    // Next Question Button
    nextBtn.addEventListener('click', () => {
        currentQuestionIndex++;
        nextQuestion();
    });

    function selectMode(mode) {
        console.log('Mode selected:', mode);
        currentMode = mode;

        if (mode === 'unit') {
            // Show unit selection
            modeSelection.classList.add('hidden');
            unitSelection.classList.remove('hidden');
        } else if (mode === 'mixed') {
            // Start game with all units
            startGame('all');
        }
    }

    function goHome() {
        // Reset selections
        modeSelection.classList.remove('hidden');
        unitSelection.classList.add('hidden');
        currentMode = null;
        currentUnit = null;

        showScreen(startScreen);
    }

    function startGame(unit) {
        console.log('Starting game with unit:', unit);
        currentUnit = unit;
        score = 0;
        currentQuestionIndex = 0;
        isAnswering = true;
        isShowingTranslation = false; // Reset to English
        toggleLangBtn.textContent = "顯示中文";

        // Filter words based on unit
        let filteredWords = [];
        if (unit === 'all') {
            // Mixed mode: use all words
            filteredWords = [...vocabularyList];
        } else {
            // Unit mode: use specific unit
            const unitId = parseInt(unit);
            filteredWords = vocabularyList.filter(w => w.unit === unitId);
        }

        // Shuffle and pick words for this round
        const shuffledAll = filteredWords.sort(() => 0.5 - Math.random());

        if (unit === 'all') {
            // Mixed mode: limit to 20 questions
            gameWords = shuffledAll.slice(0, 20);
        } else {
            // Unit mode: use all words in the unit (12 words per unit)
            gameWords = shuffledAll;
        }

        totalQuestions = gameWords.length;

        if (totalQuestions === 0) {
            alert("此單元暫無單字！");
            return;
        }

        // Explicitly hide selection menus
        modeSelection.classList.add('hidden');
        unitSelection.classList.add('hidden');

        updateStats();

        // Force screen switch
        console.log('Switching to game screen...');
        showScreen(gameScreen);

        nextQuestion();
    }

    function showScreen(screen) {
        // Hide all screens
        [startScreen, gameScreen, resultScreen].forEach(s => {
            s.style.display = 'none';
            s.classList.remove('active');
            s.classList.add('hidden');
        });

        // Show target screen
        screen.style.display = 'flex';
        screen.classList.remove('hidden');
        // Force reflow
        void screen.offsetWidth;
        screen.classList.add('active');
    }

    function updateStats() {
        scoreDisplay.textContent = score;
        questionCountDisplay.textContent = currentQuestionIndex + 1;
        totalQuestionsDisplay.textContent = totalQuestions;
    }

    function nextQuestion() {
        if (currentQuestionIndex >= totalQuestions) {
            endGame();
            return;
        }

        updateStats();
        isAnswering = true;
        nextBtn.classList.add('hidden'); // Hide next button
        currentWordObj = gameWords[currentQuestionIndex];

        // Generate Options
        generateOptions(currentWordObj);

        // Play sound automatically after a short delay
        setTimeout(() => {
            speakWord(currentWordObj.word);
        }, 500);
    }

    function generateOptions(correctObj) {
        optionsContainer.innerHTML = '';

        // Determine the pool of words to pick distractors from
        let distractorPool;
        if (currentMode === 'unit' && currentUnit !== 'all') {
            // In unit mode, only use words from the same unit
            const unitId = parseInt(currentUnit);
            distractorPool = vocabularyList.filter(w => w.unit === unitId && w.word !== correctObj.word);
        } else {
            // In mixed mode, use all words except the correct one
            distractorPool = vocabularyList.filter(w => w.word !== correctObj.word);
        }

        // Pick 3 distractors from the pool
        const distractors = distractorPool
            .sort(() => 0.5 - Math.random())
            .slice(0, 3);

        const options = [correctObj, ...distractors];
        // Shuffle options
        options.sort(() => 0.5 - Math.random());

        currentOptionsData = options; // Save for toggling

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            // Set text based on current toggle state
            btn.textContent = isShowingTranslation ? opt.translation : opt.word;
            btn.addEventListener('click', () => checkAnswer(btn, opt));
            optionsContainer.appendChild(btn);
        });
    }

    function checkAnswer(btn, selectedObj) {
        if (!isAnswering) return;
        isAnswering = false;

        const isCorrect = selectedObj.word === currentWordObj.word;

        if (isCorrect) {
            btn.classList.add('correct');
            score += 10;
            scoreDisplay.textContent = score;
            playTone(600, 'sine', 0.1); // Correct sound
            setTimeout(() => playTone(800, 'sine', 0.2), 100);
        } else {
            btn.classList.add('wrong');
            playTone(200, 'sawtooth', 0.3); // Wrong sound

            // Highlight the correct answer
            const buttons = optionsContainer.querySelectorAll('.option-btn');
            buttons.forEach(b => {
                // Check against both word and translation to be safe, or use index
                // Here we check if the button text matches the correct word or translation
                // But safer to check against currentOptionsData logic if we had index
                // Let's just iterate and find the one that matches the correct object
                // Actually, we can just check if the text content matches
                if (b.textContent === currentWordObj.word || b.textContent === currentWordObj.translation) {
                    b.classList.add('correct');
                }
            });
        }

        // Show Next Button instead of auto-advancing
        nextBtn.classList.remove('hidden');
    }

    function speakWord(text) {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);

            // Get available voices (use global variable if populated, otherwise try getVoices again)
            const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();

            // Select voice based on accent
            let selectedVoice = null;
            if (currentAccent === 'US') {
                selectedVoice = availableVoices.find(voice => voice.lang === 'en-US' && !voice.name.includes('UK'));
            } else {
                selectedVoice = availableVoices.find(voice => voice.lang === 'en-GB' || voice.name.includes('UK') || voice.name.includes('British'));
            }

            // Fallback if specific accent not found, try to find any English voice
            if (!selectedVoice) {
                selectedVoice = availableVoices.find(voice => voice.lang.includes('en'));
            }

            if (selectedVoice) {
                utterance.voice = selectedVoice;
            }

            utterance.lang = currentAccent === 'US' ? 'en-US' : 'en-GB';
            utterance.rate = 0.8; // Slightly slower for clarity
            window.speechSynthesis.speak(utterance);

            // Visual feedback on speaker icon
            playSoundBtn.style.transform = "scale(1.2)";
            setTimeout(() => playSoundBtn.style.transform = "scale(1)", 200);
        }
    }

    // Simple Sound Synth
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    function playTone(freq, type, duration) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    }

    function endGame() {
        finalScoreDisplay.textContent = score;

        // Calculate Stars
        let stars = "";
        let feedback = "";
        const percentage = (score / (totalQuestions * 10)) * 100;

        if (percentage >= 90) {
            stars = "⭐⭐⭐";
            feedback = "太厲害了！英語小天才！";
        } else if (percentage >= 60) {
            stars = "⭐⭐";
            feedback = "做得好！繼續保持！";
        } else {
            stars = "⭐";
            feedback = "再加油，多練習幾次！";
        }

        starsContainer.textContent = stars;
        feedbackText.textContent = feedback;
        showScreen(resultScreen);
    }
});
