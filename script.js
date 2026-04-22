// Web Radio Script

document.addEventListener('DOMContentLoaded', () => {
    // --- Live Stream Monitor Logic (Runs on all pages) ---
    const updateLiveStatus = () => {
        // Get current time in WIB (UTC+7)
        const now = new Date();
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const wibTime = new Date(utc + (3600000 * 7));
        
        const hours = wibTime.getHours();
        const minutes = wibTime.getMinutes();
        const currentTime = hours + (minutes / 60);

        // YouTube Live Schedule: 08:00 - 10:00 (Pagi)
        const isYTPageLive = currentTime >= 8 && currentTime < 10;
        
        // TikTok Live Schedule: 12:00 - 14:00 (Siang)
        const isTTPageLive = currentTime >= 12 && currentTime < 14;

        // Update UI for index.html
        const ytStatus = document.getElementById('yt-status');
        const ttStatus = document.getElementById('tt-status');
        const ytCard = document.getElementById('yt-live-card');
        const ttCard = document.getElementById('tt-live-card');

        if (ytStatus && ytCard) {
            if (isYTPageLive) {
                ytStatus.textContent = 'LIVE NOW';
                ytStatus.className = 'px-2 py-1 rounded text-xs font-bold bg-red-600 text-white animate-pulse';
                ytCard.classList.add('border-red-500', 'shadow-red-100');
            } else {
                ytStatus.textContent = 'OFFLINE';
                ytStatus.className = 'px-2 py-1 rounded text-xs font-bold bg-gray-100 text-gray-500';
                ytCard.classList.remove('border-red-500', 'shadow-red-100');
            }
        }

        if (ttStatus && ttCard) {
            if (isTTPageLive) {
                ttStatus.textContent = 'LIVE NOW';
                ttStatus.className = 'px-2 py-1 rounded text-xs font-bold bg-black text-white animate-pulse';
                ttCard.classList.add('border-black', 'shadow-gray-200');
            } else {
                ttStatus.textContent = 'OFFLINE';
                ttStatus.className = 'px-2 py-1 rounded text-xs font-bold bg-gray-100 text-gray-500';
                ttCard.classList.remove('border-black', 'shadow-gray-200');
            }
        }

        // Update UI for radio.html
        const ytMini = document.getElementById('yt-mini-status');
        const ttMini = document.getElementById('tt-mini-status');

        if (ytMini) {
            if (isYTPageLive) ytMini.classList.replace('hidden', 'flex');
            else ytMini.classList.replace('flex', 'hidden');
        }

        if (ttMini) {
            if (isTTPageLive) ttMini.classList.replace('hidden', 'flex');
            else ttMini.classList.replace('flex', 'hidden');
        }
    };

    updateLiveStatus();
    setInterval(updateLiveStatus, 60000);

    // --- Radio Player Logic (Only on radio.html) ---
    const radioPlayer = document.getElementById('radio-player');
    const playPauseBtn = document.getElementById('play-pause');
    
    if (!radioPlayer || !playPauseBtn) return;

    const playIcon = document.getElementById('play-icon');
    const volumeSlider = document.getElementById('volume-slider');
    const nowPlayingText = document.getElementById('now-playing');
    const streamStatus = document.getElementById('stream-status');
    const albumArt = document.getElementById('album-art');

    let isPlaying = false;
    const finalUrls = [
        'https://stream.zeno.fm/f5s7h8v1p0hvv',
        'https://stream.zenolive.com/f5s7h8v1p0hvv',
        'http://sound.tegalkota.go.id:8000/sebayu',
        'http://sound.tegalkota.go.id:8000/sebayu/;stream.mp3',
        'http://103.111.83.19:9400/stream',
        'https://22283.live.streamtheworld.com:443/PRAMBORS_FM.mp3'
    ];
    let currentUrlIndex = 0;

    const togglePlay = () => {
        if (isPlaying) {
            radioPlayer.pause();
            radioPlayer.src = "";
            playIcon.classList.remove('fa-pause');
            playIcon.classList.add('fa-play');
            playIcon.style.marginLeft = '4px'; 
            nowPlayingText.textContent = 'Berhenti...';
            albumArt.classList.remove('animate-pulse-slow');
            isPlaying = false;
        } else {
            currentUrlIndex = 0;
            playRadio();
        }
    };

    const playRadio = () => {
        const url = finalUrls[currentUrlIndex];
        nowPlayingText.textContent = 'Menghubungkan...';
        nowPlayingText.classList.add('animate-pulse');
        streamStatus.textContent = `Mencoba sumber ${currentUrlIndex + 1} dari ${finalUrls.length}...`;
        
        radioPlayer.src = url;
        radioPlayer.load();
        
        setTimeout(() => {
            radioPlayer.play().then(() => {
                playIcon.classList.remove('fa-play');
                playIcon.classList.add('fa-pause');
                playIcon.style.marginLeft = '0px'; 
                nowPlayingText.textContent = 'Sedang Memutar...';
                nowPlayingText.classList.remove('animate-pulse');
                streamStatus.textContent = currentUrlIndex === 3 ? "Memutar sumber cadangan (Prambors)" : "Koneksi Berhasil";
                albumArt.classList.add('animate-pulse-slow');
                isPlaying = true;
                
                const fallbackBtn = document.getElementById('radio-garden-fallback');
                if (fallbackBtn) fallbackBtn.classList.add('hidden');
            }).catch(err => {
                currentUrlIndex++;
                if (currentUrlIndex < finalUrls.length) {
                    playRadio();
                } else {
                    currentUrlIndex = 0;
                    nowPlayingText.textContent = 'Offline';
                    nowPlayingText.classList.remove('animate-pulse');
                    streamStatus.textContent = 'Coba sumber alternatif di bawah.';
                    const fallbackBtn = document.getElementById('radio-garden-fallback');
                    if (fallbackBtn) {
                        fallbackBtn.classList.remove('hidden');
                        fallbackBtn.classList.add('flex');
                    }
                    isPlaying = false;
                    playIcon.classList.remove('fa-pause');
                    playIcon.classList.add('fa-play');
                }
            });
        }, 100);
    };

    playPauseBtn.addEventListener('click', togglePlay);

    volumeSlider.addEventListener('input', (e) => {
        radioPlayer.volume = e.target.value / 100;
    });

    radioPlayer.volume = volumeSlider.value / 100;

    radioPlayer.addEventListener('waiting', () => {
        nowPlayingText.textContent = 'Memuat Buffering...';
    });

    radioPlayer.addEventListener('playing', () => {
        nowPlayingText.textContent = 'Sedang Memutar...';
    });

    radioPlayer.addEventListener('error', () => {
        nowPlayingText.textContent = 'Error koneksi...';
        isPlaying = false;
        playIcon.classList.remove('fa-pause');
        playIcon.classList.add('fa-play');
    });

    // --- Live Chat Logic ---
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    if (chatForm && chatInput && chatMessages) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = chatInput.value.trim();
            if (message) {
                // Create message element
                const messageDiv = document.createElement('div');
                messageDiv.className = 'flex flex-col items-end';
                
                const now = new Date();
                const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
                
                messageDiv.innerHTML = `
                    <div class="flex items-center justify-between mb-1 w-full">
                        <span class="text-[10px] text-gray-400">${timeStr}</span>
                        <span class="text-xs font-bold text-red-500">Anda</span>
                    </div>
                    <div class="bg-red-500 text-white p-3 rounded-2xl rounded-tr-none text-sm shadow-sm max-w-[90%]">
                        ${message}
                    </div>
                `;
                
                chatMessages.appendChild(messageDiv);
                chatInput.value = '';
                
                // Scroll to bottom
                chatMessages.scrollTop = chatMessages.scrollHeight;

                // Simple auto-reply simulation
                setTimeout(() => {
                    const replyDiv = document.createElement('div');
                    replyDiv.className = 'flex flex-col';
                    replyDiv.innerHTML = `
                        <div class="flex items-center justify-between mb-1">
                            <span class="text-xs font-bold text-sky-600">Admin Sebayu</span>
                            <span class="text-[10px] text-gray-400">${timeStr}</span>
                        </div>
                        <div class="bg-sky-500 text-white p-3 rounded-2xl rounded-tl-none text-sm shadow-sm">
                            Halo! Terima kasih salamnya. Tetap pantengin Sebayu FM ya!
                        </div>
                    `;
                    chatMessages.appendChild(replyDiv);
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                }, 2000);
            }
        });
    }

    // --- Schedule Logic ---
    window.showSchedule = (day) => {
        const scheduleList = document.getElementById('schedule-list');
        const dayTitle = document.getElementById('current-day-title');
        const tabs = document.querySelectorAll('.day-tab');

        // Update Tabs UI
        tabs.forEach(tab => {
            if (tab.textContent.toLowerCase().includes(day.toLowerCase())) {
                tab.classList.remove('bg-white', 'text-sky-600', 'border-sky-600');
                tab.classList.add('bg-sky-600', 'text-white');
            } else {
                tab.classList.remove('bg-sky-600', 'text-white');
                tab.classList.add('bg-white', 'text-sky-600', 'border-sky-600');
            }
        });

        // Update Title
        const dayName = day.charAt(0).toUpperCase() + day.slice(1);
        dayTitle.textContent = `Siaran Hari ${dayName === 'Jumat' ? "Jum'at" : dayName}`;

        // Schedule Data
        const schedules = {
            senin: [
                { time: '06.00 - 09.00', program: 'Hello Dangdut', announcer: 'Niki' },
                { time: '09.00 - 12.00', program: 'Nostalgi', announcer: 'Ifal' },
                { time: '12.00 - 15.00', program: 'Goyang Pesisir', announcer: 'Lastri' },
                { time: '15.00 - 18.00', program: 'Gaya Remaja', announcer: 'Nisa' },
                { time: '18.00 - 21.00', program: 'Indo Top Fourty', announcer: 'Lia' },
                { time: '21.00 - 23.00', program: 'Slowrock', announcer: 'Vandha' }
            ],
            selasa: [
                { time: '06.00 - 09.00', program: 'Hello Dangdut', announcer: 'Niki' },
                { time: '09.00 - 12.00', program: 'Nostalgi', announcer: 'Ifal' },
                { time: '12.00 - 15.00', program: 'Goyang Pesisir', announcer: 'Puput & Lastri' },
                { time: '15.00 - 18.00', program: 'Gaya Remaja', announcer: 'Chilya' },
                { time: '18.00 - 21.00', program: 'Indo Top Fourty', announcer: 'Cici' },
                { time: '21.00 - 23.00', program: 'Dangdut', announcer: 'Bram' }
            ],
            rabu: [
                { time: '06.00 - 09.00', program: 'Hello Dangdut', announcer: 'Niki' },
                { time: '09.00 - 12.00', program: 'Nostalgi', announcer: 'Ifal' },
                { time: '12.00 - 15.00', program: 'Goyang Pesisir', announcer: 'Lastri' },
                { time: '15.00 - 18.00', program: 'Gaya Remaja', announcer: 'Chilya' },
                { time: '18.00 - 21.00', program: 'Indo Top Fourty', announcer: 'Cici' },
                { time: '21.00 - 23.00', program: 'Dangdut', announcer: 'Bram' }
            ],
            kamis: [
                { time: '06.00 - 09.00', program: 'Hello Dangdut', announcer: 'Niki' },
                { time: '09.00 - 12.00', program: 'Nostalgi', announcer: 'Ifal' },
                { time: '12.00 - 15.00', program: 'Goyang Pesisir', announcer: 'Puput & Lastri' },
                { time: '15.00 - 18.00', program: 'Gaya Remaja', announcer: 'Nisa' },
                { time: '18.00 - 21.00', program: 'Indo Top Fourty', announcer: 'Chilya' },
                { time: '21.00 - 23.00', program: 'Kamis Misteri', announcer: 'Galih' }
            ],
            jumat: [
                { time: '06.00 - 09.00', program: 'Hello Dangdut', announcer: 'Niki' },
                { time: '09.00 - 12.00', program: 'Nostalgi', announcer: 'Cici' },
                { time: '12.00 - 15.00', program: 'Goyang Pesisir', announcer: 'Lastri & Ifal' },
                { time: '15.00 - 18.00', program: 'Gaya Remaja', announcer: 'Nisa' },
                { time: '18.00 - 21.00', program: 'Indo Top Fourty', announcer: 'Lia' },
                { time: '21.00 - 23.00', program: 'Dangdut', announcer: 'Bram' }
            ],

        // Fallback for missing days in this example
        const data = schedules[day] || schedules.senin;

        // Render Schedule
        scheduleList.innerHTML = data.map(item => `
            <div class="schedule-item grid grid-cols-3 gap-4 items-center py-2 text-lg">
                <div class="font-bold text-gray-900 text-right pr-4">${item.time}</div>
                <div class="font-bold text-gray-900 text-center">${item.program}</div>
                <div class="font-bold text-gray-900 text-left pl-4">${item.announcer}</div>
            </div>
        `).join('');
    };
});
