document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultScreen = document.getElementById('result-screen');
    const modeSelection = document.getElementById('mode-selection');
    const bookSelection = document.getElementById('book-selection');
    const unitSelection = document.getElementById('unit-selection');

    // Back Buttons
    const backToModeFromBookBtn = document.getElementById('back-to-mode-from-book');
    const backToBookBtn = document.getElementById('back-to-book');

    const restartBtn = document.getElementById('restart-btn');
    const gameHomeBtn = document.getElementById('game-home-btn');
    const resultHomeBtn = document.getElementById('result-home-btn');
    const scoreDisplay = document.getElementById('score');
    const questionCountDisplay = document.getElementById('question-count');
    const totalQuestionsDisplay = document.getElementById('total-questions');
    const playSoundBtn = document.getElementById('play-sound-btn');
    const optionsContainer = document.getElementById('options-container');
    const unitGridContainer = document.getElementById('unit-grid-container');
    const finalScoreDisplay = document.getElementById('final-score');
    const starsContainer = document.getElementById('stars-container');
    const feedbackText = document.getElementById('feedback-text');

    const toggleLangBtn = document.getElementById('toggle-lang-btn');
    const nextBtn = document.getElementById('next-btn');
    const musicToggleBtn = document.getElementById('music-toggle-btn');
    const bgm = document.getElementById('bgm');

    // Game State
    let score = 0;
    let currentQuestionIndex = 0;
    let totalQuestions = 10;
    let currentWordObj = null;
    let isAnswering = false;
    let gameWords = [];
    let currentMode = null; // 'unit' or 'mixed'
    let currentBook = null;
    let currentUnit = null; // unit number or 'all'
    let currentAccent = 'US'; // Default to US
    let isShowingTranslation = false; // Toggle state
    let currentOptionsData = []; // Store current options for toggling
    let isMusicPlaying = false;

    // Flatten logic for new words.js structure compatibility
    let flatVocabularyList = [];
    // Just in case users go back to old structure or mixed, try to handle both or just new one.
    // The user explicitly changed words.js to nested structure.
    if (typeof vocabularyList !== 'undefined' && Array.isArray(vocabularyList)) {
        vocabularyList.forEach(unitObj => {
            // Check if it's the new structure with 'words' array
            if (unitObj.words && Array.isArray(unitObj.words)) {
                unitObj.words.forEach(wordObj => {
                    flatVocabularyList.push({
                        book: unitObj.book,
                        unit: unitObj.unit,
                        word: wordObj.word,
                        translation: wordObj.translation
                    });
                });
            } else {
                // Fallback for old structure (flat objects) or mixed usage
                // If unitObj has 'word' property directly, it's an old item
                if (unitObj.word) {
                    flatVocabularyList.push(unitObj);
                }
            }
        });
    }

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

    // Music Toggle Listener
    if (musicToggleBtn && bgm) {
        bgm.volume = 0.3; // Set default volume

        // Function to update UI
        const updateMusicUI = (playing) => {
            if (playing) {
                musicToggleBtn.textContent = "🎵";
                musicToggleBtn.style.opacity = "1";
            } else {
                musicToggleBtn.textContent = "🔇";
                musicToggleBtn.style.opacity = "0.7";
            }
        };

        // Initialize UI
        updateMusicUI(false);

        musicToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent body click from triggering immediately
            if (bgm.paused) {
                bgm.play().then(() => {
                    isMusicPlaying = true;
                    updateMusicUI(true);
                }).catch(err => console.log("Audio play failed:", err));
            } else {
                bgm.pause();
                isMusicPlaying = false;
                updateMusicUI(false);
            }
        });

        // Try to auto-play on first interaction if not playing
        document.body.addEventListener('click', () => {
            if (!isMusicPlaying && bgm.paused) {
                bgm.play().then(() => {
                    isMusicPlaying = true;
                    updateMusicUI(true);
                }).catch(() => { });
            }
        }, { once: true });
    }

    // Mode Selection Event Listeners
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = e.currentTarget.dataset.mode;
            selectMode(mode);
        });
    });

    // Back Buttons
    if (backToModeFromBookBtn) {
        backToModeFromBookBtn.addEventListener('click', () => {
            bookSelection.classList.add('hidden');
            modeSelection.classList.remove('hidden');
        });
    }

    if (backToBookBtn) {
        backToBookBtn.addEventListener('click', () => {
            unitSelection.classList.add('hidden');
            bookSelection.classList.remove('hidden');
        });
    }

    // Restart and Home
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

        // Stop music when mode is selected
        if (bgm && !bgm.paused) {
            bgm.pause();
            isMusicPlaying = false;
            // Update UI manually
            if (musicToggleBtn) {
                musicToggleBtn.textContent = "🔇";
                musicToggleBtn.style.opacity = "0.7";
            }
        }

        if (mode === 'unit') {
            // Generate Book Selection Dynamically
            const bookGridContainer = document.getElementById('book-grid-container');
            bookGridContainer.innerHTML = ''; // Clear existing

            // Get unique books from vocabularyList (works on both structures if properties exist)
            const uniqueBooks = [...new Set(vocabularyList.map(item => item.book))].sort((a, b) => a - b);

            uniqueBooks.forEach(bookNum => {
                // Find unit range for this book
                const unitsInBook = [...new Set(vocabularyList
                    .filter(item => item.book === bookNum)
                    .map(item => item.unit))]
                    .sort((a, b) => a - b);

                const minUnit = Math.min(...unitsInBook);
                const maxUnit = Math.max(...unitsInBook);

                const btn = document.createElement('button');
                btn.className = 'book-btn';
                btn.dataset.book = bookNum;

                const title = document.createElement('div');
                title.textContent = `Book ${bookNum}`;

                const subtitle = document.createElement('div');
                subtitle.style.fontSize = "0.9rem";
                subtitle.style.fontWeight = "normal";
                subtitle.style.color = "#666";
                subtitle.textContent = `Unit ${minUnit} - ${maxUnit}`;

                btn.appendChild(title);
                btn.appendChild(subtitle);

                btn.addEventListener('click', () => selectBook(bookNum));
                bookGridContainer.appendChild(btn);
            });

            // Show Book selection
            modeSelection.classList.add('hidden');
            bookSelection.classList.remove('hidden');
        } else if (mode === 'mixed') {
            // Start game with all units
            startGame('all');
        }
    }

    function selectBook(book) {
        console.log('Book selected:', book);
        currentBook = parseInt(book);

        // Filter units for this book - Use vocabularyList for metadata
        const unitsInBook = [...new Set(vocabularyList
            .filter(item => item.book === currentBook)
            .map(item => item.unit))]
            .sort((a, b) => a - b);

        // Generate Unit Buttons
        unitGridContainer.innerHTML = '';
        unitsInBook.forEach(unitNum => {
            const btn = document.createElement('button');
            btn.className = 'unit-btn';
            btn.textContent = `Unit ${unitNum}`;
            btn.dataset.unit = unitNum;
            btn.addEventListener('click', () => {
                startGame(unitNum);
            });
            unitGridContainer.appendChild(btn);
        });

        // Show Unit selection
        bookSelection.classList.add('hidden');
        unitSelection.classList.remove('hidden');
    }

    function goHome() {
        // Reset selections
        modeSelection.classList.remove('hidden');
        bookSelection.classList.add('hidden');
        unitSelection.classList.add('hidden');
        currentMode = null;
        currentUnit = null;
        currentBook = null;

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
        toggleLangBtn.disabled = true; // Disable initially

        // Filter words based on unit - Use flatVocabularyList
        let filteredWords = [];
        if (unit === 'all') {
            // Mixed mode: use all words
            filteredWords = [...flatVocabularyList];
        } else {
            // Unit mode: use specific unit
            const unitId = parseInt(unit);
            // Must also match currentBook if we want to be strict
            if (currentBook) {
                filteredWords = flatVocabularyList.filter(w => w.unit === unitId && w.book === currentBook);
            } else {
                filteredWords = flatVocabularyList.filter(w => w.unit === unitId);
            }
        }

        // Shuffle and pick words for this round
        const shuffledAll = filteredWords.sort(() => 0.5 - Math.random());

        if (unit === 'all') {
            // Mixed mode: limit to 20 questions
            gameWords = shuffledAll.slice(0, 20);
        } else {
            // Unit mode: use all words in the unit
            gameWords = shuffledAll;
        }

        totalQuestions = gameWords.length;

        if (totalQuestions === 0) {
            alert("此單元暫無單字！");
            return;
        }

        // Explicitly hide selection menus
        modeSelection.classList.add('hidden');
        bookSelection.classList.add('hidden');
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

        // Reset translation toggle state for new question
        isShowingTranslation = false;
        toggleLangBtn.textContent = "顯示中文";

        updateStats();
        isAnswering = true;
        nextBtn.classList.add('hidden'); // Hide next button
        currentWordObj = gameWords[currentQuestionIndex];

        // Disable toggle button for new question
        toggleLangBtn.disabled = true;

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
        // Use flatVocabularyList for distractors
        if (currentMode === 'unit' && currentUnit !== 'all') {
            // In unit mode, only use words from the same unit/book
            const unitId = parseInt(currentUnit);
            distractorPool = flatVocabularyList.filter(w => w.unit === unitId && w.word !== correctObj.word);
            if (currentBook) {
                distractorPool = distractorPool.filter(w => w.book === currentBook);
            }
        } else {
            // In mixed mode, use all words except the correct one
            distractorPool = flatVocabularyList.filter(w => w.word !== correctObj.word);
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
                // Check against both word and translation to be safe
                if (b.textContent === currentWordObj.word || b.textContent === currentWordObj.translation) {
                    b.classList.add('correct');
                }
            });
        }

        // Show Next Button
        nextBtn.classList.remove('hidden');

        // Enable toggle button
        toggleLangBtn.disabled = false;
    }

    function speakWord(text) {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);

            // Get available voices
            const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();

            // Select voice based on accent
            let selectedVoice = null;
            if (currentAccent === 'US') {
                selectedVoice = availableVoices.find(voice => voice.lang === 'en-US' && !voice.name.includes('UK'));
            } else {
                selectedVoice = availableVoices.find(voice => voice.lang === 'en-GB' || voice.name.includes('UK') || voice.name.includes('British'));
            }

            // Fallback
            if (!selectedVoice) {
                selectedVoice = availableVoices.find(voice => voice.lang.includes('en'));
            }

            if (selectedVoice) {
                utterance.voice = selectedVoice;
            }

            utterance.lang = currentAccent === 'US' ? 'en-US' : 'en-GB';
            utterance.rate = 0.8; // Slightly slower for clarity
            window.speechSynthesis.speak(utterance);

            // Visual feedback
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
