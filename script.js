// Аудио файлы (используем публичные ссылки на гимны)
const audioFiles = {
    international: "https://www.dropbox.com/scl/fi/qz8hjlkcumw8l77itk3z0/Internationale.mp3?rlkey=example&raw=1",
    marseillaise: "https://www.dropbox.com/scl/fi/abcdefg/Marseillaise.mp3?rlkey=example&raw=1"
};

// Резервные ссылки на случай, если основные не работают
const backupAudioFiles = {
    international: "https://upload.wikimedia.org/wikipedia/commons/4/49/Internationale_instrumental.ogg",
    marseillaise: "https://upload.wikimedia.org/wikipedia/commons/2/2e/La_Marseillaise.ogg"
};

let currentTrack = 0;
const tracks = ['international', 'marseillaise'];
let isPlaying = true;
let audio;

function initializeAudio() {
    audio = document.getElementById('audioPlayer');
    
    // Пытаемся использовать основные ссылки, если не работают - резервные
    const tryPlay = (url, backupUrl, trackName) => {
        fetch(url)
            .then(response => {
                if (response.ok) {
                    playAudio(url, trackName);
                } else {
                    throw new Error('Основная ссылка не доступна');
                }
            })
            .catch(() => {
                console.log(`Используем резервную ссылку для ${trackName}`);
                playAudio(backupUrl, trackName);
            });
    };
    
    tryPlay(audioFiles.international, backupAudioFiles.international, 'international');
    
    audio.addEventListener('ended', playNextTrack);
}

function playAudio(url, trackName) {
    const audioSource = document.getElementById('audioSource');
    audioSource.src = url;
    audio.load();
    
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.catch(() => {
            // Автовоспроизведение заблокировано, показываем кнопку для ручного запуска
            showPlayButton();
        });
    }
}

function playNextTrack() {
    currentTrack = (currentTrack + 1) % tracks.length;
    const nextTrack = tracks[currentTrack];
    
    if (nextTrack === 'international') {
        playAudio(backupAudioFiles.international, 'international');
    } else {
        playAudio(backupAudioFiles.marseillaise, 'marseillaise');
    }
}

function toggleMusic() {
    if (!audio) return;
    
    if (isPlaying) {
        audio.pause();
        isPlaying = false;
    } else {
        audio.play().catch(e => console.log("Автовоспроизведение заблокировано"));
        isPlaying = true;
    }
}

function toggleAudio() {
    if (!audio) return;
    playNextTrack();
}

function playInternational() {
    if (!audio) return;
    currentTrack = 0;
    playAudio(backupAudioFiles.international, 'international');
    isPlaying = true;
}

function playMarseillaise() {
    if (!audio) return;
    currentTrack = 1;
    playAudio(backupAudioFiles.marseillaise, 'marseillaise');
    isPlaying = true;
}

function showTab(tabName) {
    // Скрыть все вкладки
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Показать выбранную вкладку
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

function showPlayButton() {
    const mainTab = document.getElementById('main-tab');
    const playButton = document.createElement('button');
    playButton.className = 'music-btn';
    playButton.innerHTML = '▶️ ВОСПРОИЗВЕСТИ ГИМНЫ';
    playButton.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1000;
        padding: 20px 40px;
        font-size: 1.5rem;
        background: linear-gradient(45deg, #ffd700, #ffed4e);
        border: 3px solid #8b0000;
        color: #8b0000;
        cursor: pointer;
    `;
    playButton.onclick = function() {
        if (audio) {
            audio.play();
            isPlaying = true;
        }
        this.remove();
    };
    mainTab.appendChild(playButton);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    initializeAudio();
    showTab('main');
    
    // Добавляем эффект мигания для заголовка
    const title = document.querySelector('h1');
    setInterval(() => {
        title.style.textShadow = title.style.textShadow === '3px 3px 0 #ffd700' 
            ? '3px 3px 0 #000' 
            : '3px 3px 0 #ffd700';
    }, 1000);
});

// Резервный аудио плеер на случай проблем с основным
window.addEventListener('load', function() {
    setTimeout(() => {
        if (audio && audio.readyState === 0) {
            console.log('Используем резервное воспроизведение');
            playAudio(backupAudioFiles.international, 'international');
        }
    }, 1000);
});
