const searchButton = document.getElementById('search-button');
const searchInput = document.getElementById('song-search');
const resultsContainer = document.getElementById('results-container');

// MusicBrainz API Base URL for searching recordings (tracks)
const MUSICBRAINZ_API_BASE = 'https://musicbrainz.org/ws/2/recording/';

/**
 * Handles the search logic when the button is clicked.
 */
searchButton.addEventListener('click', async () => {
    const query = searchInput.value.trim();
    if (query === "") {
        alert("Please enter a song title or artist!");
        return;
    }

    // Clear previous results and show a loading message
    resultsContainer.innerHTML = '<p style="text-align: center; color: #888;">Searching for sweet tunes...</p>';

    try {
        // MusicBrainz requires a 'User-Agent' for identification
        const url = `${MUSICBRAINZ_API_BASE}?query=${encodeURIComponent(query)}&fmt=json&limit=10`;

        const response = await fetch(url, {
            headers: {
                // IMPORTANT: Change 'test@example.com' to your actual email for MusicBrainz compliance!
                'User-Agent': 'CuteMusicBoxSite/1.0 (contact: test@example.com)' 
            }
        });
        
        const data = await response.json();
        
        displayResults(data.recordings);

    } catch (error) {
        console.error("Error fetching data from MusicBrainz:", error);
        resultsContainer.innerHTML = '<p style="text-align: center; color: red;">🥺 Oops! Could not fetch songs. Try again?</p>';
    }
});

/**
 * Renders the music cards based on the API results.
 * @param {Array} recordings - Array of recording objects from MusicBrainz.
 */
function displayResults(recordings) {
    resultsContainer.innerHTML = ''; // Clear the loading message/old results

    if (!recordings || recordings.length === 0) {
        resultsContainer.innerHTML = '<p style="text-align: center; color: var(--primary-color); font-weight: 700;">Sorry, no songs found! Try a different search term.</p>';
        return;
    }

    recordings.forEach(recording => {
        // Extracting data safely
        const title = recording.title || 'Unknown Title';
        const artist = recording['artist-credit'] ? recording['artist-credit'].map(ac => ac.name).join(' & ') : 'Unknown Artist';
        const albumInfo = recording['release-group'] ? recording['release-group'].title : 'Single / Unknown Album';

        // Use a clean-up function to safely pass data to HTML attributes
        const cleanTitle = title.replace(/"/g, '&quot;');
        const cleanArtist = artist.replace(/"/g, '&quot;');

        // Create the HTML for a single music card
        const cardHtml = `
            <div class="music-card result-card">
                <div class="album-art">
                    <span class="emoji-placeholder">🎧</span>
                </div>
                <div class="track-info">
                    <p class="track-title">${title}</p>
                    <p class="artist-name">${artist} (${albumInfo})</p>
                </div>
                <div class="card-actions">
                    <button class="action-button play-button" 
                            data-title="${cleanTitle}" 
                            data-artist="${cleanArtist}">
                        ▶️ Play
                    </button>
                    <button class="action-button add-song-button" 
                            data-title="${cleanTitle}" 
                            data-artist="${cleanArtist}">
                        ➕ Add
                    </button>
                </div>
            </div>
        `;
        
        resultsContainer.insertAdjacentHTML('beforeend', cardHtml);
    });

    // Attach listeners to the new buttons
    attachButtonListeners();
}

/**
 * Attaches event listeners to the dynamically created buttons.
 */
function attachButtonListeners() {
    // 1. Add Song Button Listener
    document.querySelectorAll('.add-song-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const title = e.target.getAttribute('data-title');
            const artist = e.target.getAttribute('data-artist');
            
            alert(`🎉 Added "${title}" by ${artist} to your list!`);
            
            // Disable the button to prevent duplicate adds
            e.target.innerText = '✅ Added';
            e.target.disabled = true;
        });
    });

    // 2. Play Button Listener
    document.querySelectorAll('.play-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const title = e.target.getAttribute('data-title');
            const artist = e.target.getAttribute('data-artist');
            
            // In a real application, this would update the mini-player footer
            alert(`▶️ Now playing: "${title}" by ${artist}... (Check the mini-player at the bottom!)`);
        });
    });
}