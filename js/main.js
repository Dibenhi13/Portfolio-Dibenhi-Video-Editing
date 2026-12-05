
/* =========================================
   DIBENHI GARZA — PORTFOLIO
   Main JavaScript
   Navigation / Filters / Hover to Play
   Inline Video / Social Media Metrics
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       01. DOM ELEMENTS
    ===================================== */

    const header = document.getElementById("header");
    const heroSection = document.getElementById("home");

    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    const showreel = document.getElementById("showreel-video");
    const soundToggle = document.getElementById("sound-toggle");
    const playbackToggle = document.getElementById("playback-toggle");

    const filterButtons = document.querySelectorAll(".filter-button");
    const projectGroups = document.querySelectorAll(".project-group");
    const projectCards = document.querySelectorAll(".project-media");

    const motionPreference = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const hoverPreference = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );


    /* =====================================
       02. STATE
    ===================================== */

    let activeProject = null;
    let activePreview = null;

    let currentFilter = "short-form";

    let showreelVisible = false;
    let manuallyPaused = false;
    let playbackRequested = false;

    const projectSources = new WeakMap();


    /* =====================================
       03. TRANSPARENT NAVBAR
    ===================================== */

    function updateNavbar() {

        if (!header || !heroSection) return;

        const heroBottom =
            heroSection.getBoundingClientRect().bottom;

        const headerHeight = header.offsetHeight;

        header.classList.toggle(
            "scrolled",
            heroBottom <= headerHeight + 10
        );

    }

    window.addEventListener(
        "scroll",
        updateNavbar,
        { passive: true }
    );

    window.addEventListener("resize", updateNavbar);

    updateNavbar();


    /* =====================================
       04. MOBILE MENU
    ===================================== */

    function setMenu(isOpen) {

        if (!menuToggle || !navLinks) return;

        menuToggle.classList.toggle("active", isOpen);

        navLinks.classList.toggle("active", isOpen);

        header?.classList.toggle("menu-open", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );

    }


    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            setMenu(
                !navLinks.classList.contains("active")
            );

        });


        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                setMenu(false);

            });

        });


        document.addEventListener("click", event => {

            if (header && !header.contains(event.target)) {

                setMenu(false);

            }

        });


        document.addEventListener("keydown", event => {

            if (
                event.key === "Escape" &&
                navLinks.classList.contains("active")
            ) {

                setMenu(false);

                menuToggle.focus();

            }

        });


        window.addEventListener("resize", () => {

            if (window.innerWidth >= 768) {

                setMenu(false);

            }

        });

    }


    /* =====================================
       05. SHOWREEL CONTROLS
    ===================================== */

    function updatePlaybackButton() {

        if (!showreel || !playbackToggle) return;

        playbackToggle.textContent =
            showreel.paused ? "Play" : "Pause";

        playbackToggle.setAttribute(
            "aria-label",
            showreel.paused
                ? "Play showreel"
                : "Pause showreel"
        );

    }


    function updateSoundButton() {

        if (!showreel || !soundToggle) return;

        soundToggle.textContent =
            showreel.muted ? "Sound Off" : "Sound On";

        soundToggle.setAttribute(
            "aria-pressed",
            String(!showreel.muted)
        );

        soundToggle.setAttribute(
            "aria-label",
            showreel.muted
                ? "Enable showreel sound"
                : "Mute showreel"
        );

    }


    /* =====================================
       06. SHOWREEL PLAYBACK
    ===================================== */

    function playShowreel() {

        if (!showreel) return;

        if (manuallyPaused) return;

        if (!showreelVisible) return;

        if (document.hidden) return;

        if (activeProject || activePreview) return;

        if (
            motionPreference.matches &&
            !playbackRequested
        ) return;

        showreel.play().catch(() => {

            updatePlaybackButton();

        });

    }


    function pauseShowreel() {

        if (!showreel) return;

        showreel.pause();

        updatePlaybackButton();

    }


    /* =====================================
       07. INITIALIZE SHOWREEL
    ===================================== */

    if (showreel) {

        showreel.muted = true;
        showreel.defaultMuted = true;
        showreel.loop = true;
        showreel.playsInline = true;
        showreel.autoplay = false;

        showreel.pause();


        showreel.addEventListener(
            "play",
            updatePlaybackButton
        );

        showreel.addEventListener(
            "pause",
            updatePlaybackButton
        );

        showreel.addEventListener(
            "volumechange",
            updateSoundButton
        );


        /* Sound toggle */

        soundToggle?.addEventListener("click", () => {

            showreel.muted = !showreel.muted;

            updateSoundButton();

        });


        /* Playback toggle */

        playbackToggle?.addEventListener("click", () => {

            if (showreel.paused) {

                manuallyPaused = false;
                playbackRequested = true;

                stopActiveProject();
                stopActivePreview();

                showreel.play().catch(() => {

                    updatePlaybackButton();

                });

            } else {

                manuallyPaused = true;

                pauseShowreel();

            }

        });


        /* Autoplay when visible */

        if ("IntersectionObserver" in window) {

            const showreelObserver =
                new IntersectionObserver(
                    entries => {

                        entries.forEach(entry => {

                            showreelVisible =
                                entry.isIntersecting &&
                                entry.intersectionRatio >= 0.25;

                            if (showreelVisible) {

                                playShowreel();

                            } else {

                                pauseShowreel();

                            }

                        });

                    },
                    {
                        threshold: [0, 0.25]
                    }
                );

            showreelObserver.observe(showreel);

        } else {

            showreelVisible = true;

            playShowreel();

        }


        /* Showreel errors */

        function handleShowreelError() {

            console.warn(
                "Showreel could not be loaded. Check the file path."
            );

            if (playbackToggle) {

                playbackToggle.disabled = true;

            }

            if (soundToggle) {

                soundToggle.disabled = true;

            }

        }

        showreel.addEventListener(
            "error",
            handleShowreelError
        );

        showreel.querySelectorAll("source").forEach(source => {

            source.addEventListener(
                "error",
                handleShowreelError
            );

        });

        updatePlaybackButton();

        updateSoundButton();

    }


    /* =====================================
       08. VIDEO SOURCE DETECTION
    ===================================== */

    function getVideoSource(url) {

        const parsedURL = new URL(
            url,
            document.baseURI
        );

        const hostname = parsedURL.hostname;
        const pathname = parsedURL.pathname;

        if (
            !["http:", "https:"].includes(
                parsedURL.protocol
            )
        ) {

            throw new Error("Invalid video URL");

        }


        /* =================================
           INSTAGRAM
        ================================= */

        if (
            hostname === "instagram.com" ||
            hostname.endsWith(".instagram.com")
        ) {

            const match = pathname.match(
                /\/(reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/
            );

            if (match) {

                const type =
                    match[1] === "reels"
                        ? "reel"
                        : match[1];

                const embedURL =
                    `https://www.instagram.com/${type}/${match[2]}/embed/`;

                return {

                    type: "instagram",

                    src: embedURL,

                    preview: embedURL,

                    original: parsedURL.href

                };

            }

        }


        /* =================================
           YOUTUBE & YOUTUBE SHORTS
        ================================= */

        if (
            hostname === "youtube.com" ||
            hostname.endsWith(".youtube.com") ||
            hostname === "youtu.be" ||
            hostname === "www.youtube-nocookie.com"
        ) {

            let videoID;

            if (hostname === "youtu.be") {

                videoID = pathname.split("/")[1];

            } else if (pathname.includes("/shorts/")) {

                videoID = pathname
                    .split("/shorts/")[1]
                    .split("/")[0];

            } else if (pathname.includes("/embed/")) {

                videoID = pathname
                    .split("/embed/")[1]
                    .split("/")[0];

            } else {

                videoID =
                    parsedURL.searchParams.get("v");

            }


            if (
                videoID &&
                /^[a-zA-Z0-9_-]{11}$/.test(videoID)
            ) {

                const embedURL =
                    `https://www.youtube-nocookie.com/embed/${videoID}`;

                return {

                    type: "youtube",

                    src:
                        `${embedURL}?autoplay=1&rel=0&fs=0&playsinline=1`,

                    preview:
                        `${embedURL}?autoplay=0&rel=0&fs=0&playsinline=1`,

                    original: parsedURL.href

                };

            }

        }


        /* =================================
           VIMEO
        ================================= */

        if (
            hostname === "vimeo.com" ||
            hostname.endsWith(".vimeo.com")
        ) {

            const pathParts =
                pathname.split("/").filter(Boolean);

            const videoID =
                pathParts.find(part => /^\d+$/.test(part));

            if (videoID) {

                const embedURL = new URL(
                    `https://player.vimeo.com/video/${videoID}`
                );

                embedURL.searchParams.set(
                    "fullscreen",
                    "0"
                );

                embedURL.searchParams.set(
                    "playsinline",
                    "1"
                );

                const possibleHash =
                    pathParts[pathParts.indexOf(videoID) + 1];

                const privateHash =
                    parsedURL.searchParams.get("h") ||
                    (
                        possibleHash &&
                        /^[a-f0-9]+$/i.test(possibleHash)
                            ? possibleHash
                            : null
                    );

                if (privateHash) {

                    embedURL.searchParams.set(
                        "h",
                        privateHash
                    );

                }

                embedURL.searchParams.set("autoplay", "0");

                const previewURL = embedURL.href;

                embedURL.searchParams.set("autoplay", "1");

                return {

                    type: "vimeo",

                    src: embedURL.href,

                    preview: previewURL,

                    original: parsedURL.href

                };

            }

        }


        /* =================================
           LOCAL & HOSTED VIDEO FILES
        ================================= */

        if (/\.(mp4|webm|ogv)$/i.test(pathname)) {

            return {

                type: "local",

                src: parsedURL.href,

                original: parsedURL.href

            };

        }


        /* =================================
           OTHER PLATFORMS
        ================================= */

        return {

            type: "external",

            original: parsedURL.href

        };

    }


    /* =====================================
       09. ORIGINAL PUBLICATION LINKS
    ===================================== */

    function createExternalLink(url, text) {

        const link = document.createElement("a");

        link.href = url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.className = "inline-video-link";

        link.textContent = text;

        return link;

    }


    function addOriginalLink(card, source) {

        if (!source || source.type === "local") return;

        const projectInfo = card
            .closest(".project-card")
            ?.querySelector(".project-info");

        if (!projectInfo) return;

        projectInfo
            .querySelector(".inline-video-link")
            ?.remove();


        let label = "View original post ↗";


        if (source.type === "instagram") {

            label = "View on Instagram ↗";

        }

        if (source.type === "youtube") {

            label = "View on YouTube ↗";

        }

        if (source.type === "vimeo") {

            label = "View on Vimeo ↗";

        }


        const link = createExternalLink(
            source.original,
            label
        );

        projectInfo.appendChild(link);

    }


    /* =====================================
       10. SOCIAL MEDIA METRICS
    ===================================== */

    function addProjectMetrics(card, source) {

        const views =
            (card.dataset.views || "").trim();

        const projectInfo = card
            .closest(".project-card")
            ?.querySelector(".project-info");

        if (!projectInfo) return;

        projectInfo
            .querySelector(".project-metrics")
            ?.remove();

        if (!views) return;

        if (!source || source.type === "local") return;


        const metrics =
            document.createElement("div");

        metrics.className = "project-metrics";


        /* Views icon */

        const eyeIcon =
            document.createElement("i");

        eyeIcon.setAttribute(
            "data-lucide",
            "eye"
        );

        eyeIcon.setAttribute(
            "aria-hidden",
            "true"
        );


        /* Views amount */

        const viewsText =
            document.createElement("span");

        const normalizedViews =
            views.replace(/\s+views$/i, "");

        viewsText.textContent =
            `${normalizedViews} views`;


        metrics.appendChild(eyeIcon);

        metrics.appendChild(viewsText);

        projectInfo.appendChild(metrics);

    }


    /* =====================================
       11. PROJECT PLACEHOLDERS
    ===================================== */

    function setPlaceholder(card, message) {

        const placeholder =
            card.querySelector(".project-placeholder");

        if (placeholder) {

            placeholder.textContent = message;

            if (message) {

                placeholder.removeAttribute("aria-hidden");

            } else {

                placeholder.setAttribute(
                    "aria-hidden",
                    "true"
                );

            }

        }

    }


    /* =====================================
       12. CREATE VIDEO ELEMENT
    ===================================== */

    function createLocalVideo(source, title, card) {

        const video = document.createElement("video");

        video.controls = false;

        video.autoplay = false;

        video.muted = true;

        video.defaultMuted = true;

        video.loop = false;

        video.playsInline = true;

        video.preload = "auto";

        video.disablePictureInPicture = true;

        video.disableRemotePlayback = true;

        video.setAttribute("playsinline", "");

        video.setAttribute(
            "controlslist",
            "nofullscreen noremoteplayback"
        );

        video.setAttribute(
            "aria-label",
            title
        );


        /* Prevent overlapping audio */

        video.addEventListener("play", () => {

            pauseShowreel();

        });


        /* Handle loading errors */

        video.addEventListener("error", () => {

            if (!card.contains(video)) return;

            if (card.classList.contains("is-playing")) {

                showVideoError(
                    card,
                    "This video could not be loaded."
                );

            } else {

                stopPreview(card);

                card.querySelector(".project-preview")?.remove();

                card.classList.remove("has-preview");

                setPlaceholder(
                    card,
                    "Video unavailable"
                );

                playShowreel();

            }

        });


        video.src = source.src;

        return video;

    }


    /* =====================================
       13. CREATE EMBEDDED PLAYER
    ===================================== */

    function createIframe(source, title, preview = false) {

        const iframe =
            document.createElement("iframe");

        iframe.src =
            preview
                ? source.preview
                : source.src;

        iframe.title = title;

        iframe.loading =
            preview ? "lazy" : "eager";

        iframe.allow =
            "autoplay; encrypted-media";

        iframe.allowFullscreen = false;

        iframe.removeAttribute("allowfullscreen");

        iframe.referrerPolicy =
            "strict-origin-when-cross-origin";


        if (preview) {

            iframe.tabIndex = -1;

            iframe.setAttribute(
                "aria-hidden",
                "true"
            );

        }

        return iframe;

    }


    /* =====================================
       14. CREATE PROJECT PREVIEW
    ===================================== */

    function createPreview(card) {

        if (!card) return null;

        if (card.classList.contains("is-playing")) {

            return null;

        }


        /* Avoid duplicate players */

        const existingPreview =
            card.querySelector(".project-preview");

        if (existingPreview) {

            return existingPreview;

        }


        const source = projectSources.get(card);

        const title =
            card.dataset.title || "Project video";

        if (!source) return null;

        if (source.type === "external") return null;


        const preview =
            document.createElement("div");

        preview.className = "project-preview";


        /* MP4 / WEBM */

        if (source.type === "local") {

            const video = createLocalVideo(
                source,
                title,
                card
            );

            preview.appendChild(video);

            card.prepend(preview);

            video.addEventListener(
                "loadeddata",
                () => {

                    if (card.contains(video)) {

                        card.classList.add("has-preview");

                    }

                },
                { once: true }
            );

            if (video.readyState >= 2) {

                card.classList.add("has-preview");

            }

        }


        /* Instagram / YouTube / Vimeo */

        else if (source.preview) {

            const iframe = createIframe(
                source,
                title,
                true
            );

            preview.appendChild(iframe);

            card.prepend(preview);

            card.classList.add("has-preview");

        } else {

            return null;

        }


        return preview;

    }


    /* =====================================
       15. STOP VIDEO PREVIEW
    ===================================== */

    function stopPreview(card) {

        if (!card) return;

        const video =
            card.querySelector(".project-preview video");

        if (video) {

            video.pause();

            video.muted = true;

            video.loop = false;

        }

        card.classList.remove("is-previewing");


        if (activePreview === card) {

            activePreview = null;

        }

    }


    function stopActivePreview() {

        if (activePreview) {

            stopPreview(activePreview);

        }

    }


    /* =====================================
       16. HOVER TO PLAY
    ===================================== */

    function startPreview(card) {

        if (!hoverPreference.matches) return;

        if (motionPreference.matches) return;

        if (document.hidden) return;

        if (activeProject) return;

        if (card.closest(".project-group")?.hidden) return;

        if (card.classList.contains("is-playing")) return;


        const source = projectSources.get(card);


        /* Hover playback only for direct videos */

        if (!source || source.type !== "local") return;


        const preview = createPreview(card);

        const video =
            preview?.querySelector("video");

        if (!video) return;


        /* Stop previous preview */

        stopActivePreview();

        pauseShowreel();


        activePreview = card;

        card.classList.add("is-previewing");

        video.muted = true;

        video.controls = false;

        video.loop = true;


        video.play().catch(() => {

            if (
                activePreview === card &&
                card.classList.contains("is-previewing")
            ) {

                stopPreview(card);

                playShowreel();

            }

        });

    }


    /* =====================================
       17. REMOVE EMBEDDED PREVIEW
    ===================================== */

    function removeEmbeddedPreview(card) {

        const preview =
            card.querySelector(".project-preview");

        if (!preview) return;

        if (preview.querySelector("iframe")) {

            preview.remove();

            card.classList.remove("has-preview");

        }

    }


    /* =====================================
       18. RESET PROJECT
    ===================================== */

    function resetProject(
        card,
        restoreFocus = false,
        restorePreview = true
    ) {

        if (!card) return;

        const player =
            card.querySelector(".inline-player");

        const video =
            player?.querySelector("video");


        /* Restore local video as preview */

        if (video) {

            video.pause();

            video.muted = true;

            video.controls = false;

            video.loop = false;

            try {

                video.currentTime = 0;

            } catch (error) {

                // Metadata may not be loaded.

            }


            let preview =
                card.querySelector(".project-preview");

            if (!preview) {

                preview =
                    document.createElement("div");

                preview.className = "project-preview";

                card.prepend(preview);

            }

            preview.appendChild(video);

            card.classList.add("has-preview");

        }


        /* Remove active player */

        player?.remove();

        card.querySelector(".reset-video-button")?.remove();

        card.querySelector(".video-error")?.remove();


        card.classList.remove(
            "is-playing",
            "is-previewing"
        );


        if (activeProject === card) {

            activeProject = null;

        }


        /* Restore embedded preview when needed */

        if (
            restorePreview &&
            !card.closest(".project-group")?.hidden
        ) {

            createPreview(card);

        }


        /* Keyboard accessibility */

        if (restoreFocus) {

            card.querySelector(".play-button")?.focus({
                preventScroll: true
            });

        }


        /* Notify animations.js */

        document.dispatchEvent(

            new CustomEvent(
                "portfolio:video-reset",
                {
                    detail: { card }
                }
            )

        );

    }


    function stopActiveProject(restorePreview = true) {

        if (activeProject) {

            resetProject(
                activeProject,
                false,
                restorePreview
            );

        }

    }


    /* =====================================
       19. RESET BUTTON
    ===================================== */

    function createResetButton(card) {

        const button =
            document.createElement("button");

        button.type = "button";

        button.className = "reset-video-button";

        button.textContent = "✕";

        button.title = "Return to preview";

        button.setAttribute(
            "aria-label",
            "Close player and restore preview"
        );


        button.addEventListener("click", event => {

            event.stopPropagation();

            resetProject(card, true);

            playShowreel();

        });

        return button;

    }


    /* =====================================
       20. VIDEO ERROR
    ===================================== */

    function showVideoError(card, message, url = null) {

        const player =
            card.querySelector(".inline-player");

        const video =
            player?.querySelector("video");

        if (video) {

            video.pause();

        }

        player?.remove();

        card.querySelector(".video-error")?.remove();

        card.classList.add("is-playing");


        const errorBox =
            document.createElement("div");

        errorBox.className = "video-error";

        errorBox.setAttribute("role", "status");


        const text =
            document.createElement("p");

        text.textContent = message;

        errorBox.appendChild(text);


        if (url) {

            errorBox.appendChild(

                createExternalLink(
                    url,
                    "View original video ↗"
                )

            );

        }

        card.appendChild(errorBox);

    }


    /* =====================================
       21. PLAY PROJECT INLINE
    ===================================== */

    function playProject(card) {

        if (!card) return;

        if (card.classList.contains("is-playing")) return;

        if (card.classList.contains("is-empty")) return;


        const source = projectSources.get(card);

        const title =
            card.dataset.title || "Project video";

        if (!source) return;


        /* Stop previous videos */

        stopActivePreview();

        stopActiveProject();

        pauseShowreel();


        /* Prepare player */

        const player =
            document.createElement("div");

        player.className = "inline-player";


        let localVideo = null;


        /* =================================
           LOCAL VIDEO
        ================================= */

        if (source.type === "local") {

            const preview = createPreview(card);

            localVideo =
                preview?.querySelector("video");

            if (!localVideo) {

                localVideo = createLocalVideo(
                    source,
                    title,
                    card
                );

            }

            localVideo.pause();

            localVideo.controls = true;

            localVideo.loop = false;

            localVideo.muted = false;


            /* Move video instead of loading it again */

            player.appendChild(localVideo);

        }


        /* =================================
           EMBEDDED VIDEOS
        ================================= */

        else if (

            source.type === "instagram" ||

            source.type === "youtube" ||

            source.type === "vimeo"

        ) {

            removeEmbeddedPreview(card);

            const iframe = createIframe(
                source,
                title
            );

            player.appendChild(iframe);

        }


        /* =================================
           ACTIVE STATE
        ================================= */

        activeProject = card;

        card.classList.add("is-playing");


        const resetButton =
            createResetButton(card);


        /* External platform */

        if (source.type === "external") {

            showVideoError(
                card,
                "This video is available on an external platform.",
                source.original
            );

        } else {

            card.appendChild(player);

        }


        card.appendChild(resetButton);


        /* Start video with sound */

        if (localVideo) {

            localVideo.play().catch(() => {

                // Native controls remain available
                // if autoplay with sound is blocked.

            });

        }


        /* Notify animations.js */

        document.dispatchEvent(

            new CustomEvent(
                "portfolio:video-play",
                {
                    detail: {

                        card,

                        player,

                        source

                    }
                }
            )

        );


        resetButton.focus({
            preventScroll: true
        });

    }


    /* =====================================
       22. INITIALIZE PROJECT CARDS
    ===================================== */

    projectCards.forEach(card => {

        const videoURL =
            (card.dataset.video || "").trim();


        /* Empty project */

        if (!videoURL) {

            card.classList.add("is-empty");

            setPlaceholder(
                card,
                "Coming soon"
            );

            const playButton =
                card.querySelector(".play-button");

            if (playButton) {

                playButton.disabled = true;

            }

            return;

        }


        try {

            const source = getVideoSource(videoURL);

            projectSources.set(card, source);


            /* Add real metrics */

            addProjectMetrics(card, source);


            /* Permanent original post link */

            addOriginalLink(card, source);


            /* Initial loading message */

            if (source.type === "external") {

                setPlaceholder(
                    card,
                    "View original video"
                );

            } else {

                setPlaceholder(
                    card,
                    "Loading video..."
                );

            }

        } catch (error) {

            console.warn(
                "Invalid project video URL:",
                videoURL
            );

            card.classList.add("is-empty");

            setPlaceholder(
                card,
                "Video unavailable"
            );

            const playButton =
                card.querySelector(".play-button");

            if (playButton) {

                playButton.disabled = true;

            }

            return;

        }


        /* Mouse hover */

        card.addEventListener("mouseenter", () => {

            startPreview(card);

        });


        /* Stop preview */

        card.addEventListener("mouseleave", () => {

            stopPreview(card);

            playShowreel();

        });


        /* Click / mobile tap */

        card.addEventListener("click", event => {

            if (
                card.classList.contains("is-playing")
            ) return;

            if (
                event.target.closest(
                    "video, iframe, a, .reset-video-button"
                )
            ) return;

            playProject(card);

        });

    });


    /* =====================================
       23. LAZY LOADING
    ===================================== */

    let previewObserver = null;


    if ("IntersectionObserver" in window) {

        previewObserver =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        const card = entry.target;

                        if (!entry.isIntersecting) return;

                        if (
                            card.closest(".project-group")?.hidden
                        ) return;

                        createPreview(card);

                    });

                },
                {
                    rootMargin: "200px 0px",
                    threshold: 0
                }
            );

        projectCards.forEach(card => {

            if (!card.classList.contains("is-empty")) {

                previewObserver.observe(card);

            }

        });

    }


    /* =====================================
       24. LOAD VISIBLE CATEGORY
    ===================================== */

    function loadVisibleProjects() {

        projectCards.forEach(card => {

            const group =
                card.closest(".project-group");

            if (group?.hidden) return;

            if (card.classList.contains("is-empty")) return;


            if (previewObserver) {

                /*
                   Observe again after changing categories.
                */

                previewObserver.unobserve(card);

                previewObserver.observe(card);

            } else {

                createPreview(card);

            }

        });

    }


    /* =====================================
       25. CATEGORY FILTERS
    ===================================== */

    function filterProjects(category, animate = true) {

        const validCategory =

            category === "all" ||

            Array.from(projectGroups).some(group => {

                return group.dataset.category === category;

            });

        if (!validCategory) return;


        /* Stop all active playback */

        stopActivePreview();

        stopActiveProject(false);


        currentFilter = category;


        /* Update buttons */

        filterButtons.forEach(button => {

            const isActive =
                button.dataset.filter === category;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });


        /* Update project groups */

        projectGroups.forEach(group => {

            const isVisible =

                category === "all" ||

                group.dataset.category === category;

            group.hidden = !isVisible;


            /* Stop hidden videos */

            if (!isVisible) {

                group
                    .querySelectorAll(".project-media")
                    .forEach(card => {

                        stopPreview(card);

                        removeEmbeddedPreview(card);

                    });

            }

        });


        /* Visible groups */

        const visibleGroups =
            Array.from(projectGroups).filter(group => {

                return !group.hidden;

            });


        /* Load previews */

        loadVisibleProjects();


        /* Notify animations.js */

        if (animate) {

            document.dispatchEvent(

                new CustomEvent(
                    "portfolio:filter-change",
                    {
                        detail: {

                            category: currentFilter,

                            groups: visibleGroups

                        }
                    }
                )

            );

        }


        playShowreel();

    }


    /* =====================================
       26. FILTER BUTTON EVENTS
    ===================================== */

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            const category =
                button.dataset.filter;

            if (category === currentFilter) return;

            filterProjects(category);

        });

    });


    /* Initial category */

    if (filterButtons.length && projectGroups.length) {

        const initialFilter =

            document.querySelector(".filter-button.active")
                ?.dataset.filter ||

            "short-form";

        filterProjects(initialFilter, false);

    }


    /* =====================================
       27. STOP VIDEOS OUTSIDE VIEWPORT
    ===================================== */

    if ("IntersectionObserver" in window) {

        const projectObserver =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) return;

                        const card = entry.target;


                        /* Stop hover preview */

                        if (activePreview === card) {

                            stopPreview(card);

                        }


                        /* Stop active player */

                        if (activeProject === card) {

                            resetProject(
                                card,
                                false,
                                false
                            );

                        }

                        playShowreel();

                    });

                },
                {
                    threshold: 0
                }
            );

        projectCards.forEach(card => {

            projectObserver.observe(card);

        });

    }


    /* =====================================
       28. BROWSER TAB VISIBILITY
    ===================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                pauseShowreel();

                stopActivePreview();

                stopActiveProject(false);


                /* Stop embedded previews */

                projectCards.forEach(card => {

                    removeEmbeddedPreview(card);

                });

            } else {

                loadVisibleProjects();

                playShowreel();

            }

        }
    );


    /* =====================================
       29. REDUCED MOTION
    ===================================== */

    motionPreference.addEventListener(
        "change",
        event => {

            if (event.matches) {

                playbackRequested = false;

                pauseShowreel();

                stopActivePreview();

            } else {

                playShowreel();

            }

        }
    );


    /* =====================================
       30. HOVER PREFERENCE CHANGES
    ===================================== */

    hoverPreference.addEventListener(
        "change",
        event => {

            if (!event.matches) {

                stopActivePreview();

                playShowreel();

            }

        }
    );


    /* =====================================
       31. KEYBOARD CONTROLS
    ===================================== */

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            activeProject
        ) {

            resetProject(
                activeProject,
                true
            );

            playShowreel();

        }

    });


    /* =====================================
       32. LUCIDE ICONS
    ===================================== */

    if (

        window.lucide &&

        typeof window.lucide.createIcons === "function"

    ) {

        window.lucide.createIcons();

    } else {

        console.warn(
            "Lucide Icons could not be loaded."
        );

    }


    /* =====================================
       33. CURRENT YEAR
    ===================================== */

    const currentYear =
        document.getElementById("current-year");

    if (currentYear) {

        currentYear.textContent =
            new Date().getFullYear();

    }


    /* =====================================
       34. INITIALIZATION COMPLETE
    ===================================== */

    console.log(
        "Portfolio initialized successfully."
    );

});
