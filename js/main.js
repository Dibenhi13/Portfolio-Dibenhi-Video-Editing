
/* =========================================
   DIBENHI GARZA — PORTFOLIO
   Main JavaScript
   Hybrid Video Gallery / Hover to Play
   Navigation / Filters / Social Metrics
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
    let showreelFailed = false;

    let previewObserver = null;

    const projectSources = new WeakMap();


    /* =====================================
       03. HELPER FUNCTIONS
    ===================================== */

    function emitEvent(name, detail) {

        document.dispatchEvent(
            new CustomEvent(name, { detail })
        );

    }


    function isProjectVisible(card) {

        return (
            card.isConnected &&
            !card.closest("[hidden]")
        );

    }


    function safeURL(value) {

        if (!value || !value.trim()) return null;

        try {

            const url = new URL(
                value.trim(),
                document.baseURI
            );

            if (
                !["http:", "https:"].includes(url.protocol)
            ) {

                return null;

            }

            return url;

        } catch {

            return null;

        }

    }


    function isDomain(hostname, domain) {

        return (
            hostname === domain ||
            hostname.endsWith(`.${domain}`)
        );

    }


    /* =====================================
       04. TRANSPARENT NAVBAR
    ===================================== */

    function updateNavbar() {

        if (!header || !heroSection) return;

        const heroBottom =
            heroSection.getBoundingClientRect().bottom;

        header.classList.toggle(
            "scrolled",
            heroBottom <= header.offsetHeight + 10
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
       05. MOBILE MENU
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


        window.addEventListener("resize", () => {

            if (window.innerWidth >= 768) {

                setMenu(false);

            }

        });

    }


    /* =====================================
       06. SHOWREEL CONTROLS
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
       07. SHOWREEL PLAYBACK
    ===================================== */

    function playShowreel() {

        if (!showreel || showreelFailed) return;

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
       08. INITIALIZE SHOWREEL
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


        /* Play / Pause toggle */

        playbackToggle?.addEventListener("click", () => {

            if (showreel.paused) {

                manuallyPaused = false;
                playbackRequested = true;

                stopActivePreview();
                stopActiveProject();

                playShowreel();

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


        /* Loading errors */

        function handleShowreelError() {

            showreelFailed = true;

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
       09. PLATFORM DETECTION
    ===================================== */

    function getPlatform(url) {

        const hostname = url.hostname.toLowerCase();

        if (isDomain(hostname, "instagram.com")) {

            return "instagram";

        }

        if (
            isDomain(hostname, "youtube.com") ||
            isDomain(hostname, "youtube-nocookie.com") ||
            hostname === "youtu.be"
        ) {

            return "youtube";

        }

        if (isDomain(hostname, "vimeo.com")) {

            return "vimeo";

        }

        if (isDomain(hostname, "tiktok.com")) {

            return "tiktok";

        }

        if (
            isDomain(hostname, "facebook.com") ||
            hostname === "fb.watch"
        ) {

            return "facebook";

        }

        if (isDomain(hostname, "linkedin.com")) {

            return "linkedin";

        }

        return "external";

    }


    /* =====================================
       10. VIDEO SOURCE DETECTION
    ===================================== */

    function getVideoSource(value) {

        const url = safeURL(value);

        if (!url) return null;

        const pathname = url.pathname;

        const platform = getPlatform(url);


        /* =================================
           DIRECT VIDEO FILES
        ================================= */

        if (/\.(mp4|webm|ogv|ogg|m4v)$/i.test(pathname)) {

            return {

                type: "local",

                src: url.href

            };

        }


        /* =================================
           INSTAGRAM
        ================================= */

        if (platform === "instagram") {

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

                    original: url.href

                };

            }

        }


        /* =================================
           YOUTUBE & YOUTUBE SHORTS
        ================================= */

        if (platform === "youtube") {

            let videoID = null;

            if (url.hostname === "youtu.be") {

                videoID = pathname.split("/")[1];

            } else if (
                pathname.startsWith("/shorts/") ||
                pathname.startsWith("/embed/") ||
                pathname.startsWith("/live/")
            ) {

                videoID = pathname.split("/")[2];

            } else {

                videoID = url.searchParams.get("v");

            }


            if (
                videoID &&
                /^[a-zA-Z0-9_-]{11}$/.test(videoID)
            ) {

                const embedURL =
                    `https://www.youtube-nocookie.com/embed/${videoID}`;

                const parameters =
                    "rel=0&fs=0&playsinline=1";

                return {

                    type: "youtube",

                    src:
                        `${embedURL}?autoplay=1&${parameters}`,

                    preview:
                        `${embedURL}?autoplay=0&${parameters}`,

                    original: url.href

                };

            }

        }


        /* =================================
           VIMEO
        ================================= */

        if (platform === "vimeo") {

            const parts =
                pathname.split("/").filter(Boolean);

            const videoID =
                parts.find(part => /^\d+$/.test(part));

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


                /* Preserve private video hash */

                const possibleHash =
                    parts[parts.indexOf(videoID) + 1];

                const privateHash =
                    url.searchParams.get("h") ||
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


                embedURL.searchParams.set(
                    "autoplay",
                    "0"
                );

                const previewURL = embedURL.href;


                embedURL.searchParams.set(
                    "autoplay",
                    "1"
                );

                return {

                    type: "vimeo",

                    src: embedURL.href,

                    preview: previewURL,

                    original: url.href

                };

            }

        }


        /* =================================
           OTHER EXTERNAL PLATFORMS
        ================================= */

        return {

            type: "external",

            platform,

            original: url.href

        };

    }


    /* =====================================
       11. HYBRID PROJECT CONFIGURATION
    ===================================== */

    function getProjectConfig(card) {

        const videoValue =
            (card.dataset.video || "").trim();

        const linkValue =
            (card.dataset.link || "").trim();

        const title =
            card.dataset.title || "Project video";

        const views =
            (card.dataset.views || "").trim();


        /* Analyze both independent sources */

        const videoSource =
            getVideoSource(videoValue);

        const linkSource =
            getVideoSource(linkValue);


        /*
           Priority 1: direct video file.
           Priority 2: embedded video.
           Priority 3: external publication.
        */

        let source = null;

        if (videoSource?.type === "local") {

            source = videoSource;

        } else if (
            videoSource &&
            videoSource.type !== "external"
        ) {

            source = videoSource;

        } else if (linkSource) {

            source = linkSource;

        } else if (videoSource) {

            source = videoSource;

        }


        /*
           The publication link is independent
           from the selected video source.

           This also supports the previous HTML
           where social URLs were in data-video.
        */

        const originalURL =

            safeURL(linkValue) ||

            (
                videoSource?.type !== "local"
                    ? safeURL(videoValue)
                    : null
            );


        return {

            title,

            views,

            source,

            linkSource,

            originalURL,

            platform:
                originalURL
                    ? getPlatform(originalURL)
                    : null

        };

    }


    /* =====================================
       12. ORIGINAL PUBLICATION LINK
    ===================================== */

    function getPlatformLabel(platform) {

        const labels = {

            instagram: "Instagram",

            youtube: "YouTube",

            vimeo: "Vimeo",

            tiktok: "TikTok",

            facebook: "Facebook",

            linkedin: "LinkedIn"

        };

        return labels[platform] || null;

    }


    function createExternalLink(url, text) {

        const link = document.createElement("a");

        link.href = url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.className = "inline-video-link";

        link.textContent = text;

        return link;

    }


    function addOriginalLink(card, config) {

        const projectInfo = card
            .closest(".project-card")
            ?.querySelector(".project-info");

        if (!projectInfo) return;


        projectInfo
            .querySelector(".inline-video-link")
            ?.remove();


        if (!config.originalURL) return;


        const platformName =
            getPlatformLabel(config.platform);

        const label = platformName

            ? `View on ${platformName} ↗`

            : "View original post ↗";


        const link = createExternalLink(

            config.originalURL.href,

            label

        );

        projectInfo.appendChild(link);

    }


    /* =====================================
       13. SOCIAL MEDIA METRICS
    ===================================== */

    function addProjectMetrics(card, config) {

        const projectInfo = card
            .closest(".project-card")
            ?.querySelector(".project-info");

        if (!projectInfo) return;


        projectInfo
            .querySelector(".project-metrics")
            ?.remove();


        /*
           Metrics belong to the publication,
           not to the MP4 playback source.
        */

        if (!config.views || !config.originalURL) {

            return;

        }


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
            config.views.replace(/\s+views$/i, "");

        viewsText.textContent =
            `${normalizedViews} views`;


        metrics.appendChild(eyeIcon);

        metrics.appendChild(viewsText);

        projectInfo.appendChild(metrics);

    }


    /* =====================================
       14. PROJECT PLACEHOLDERS
    ===================================== */

    function setPlaceholder(card, message) {

        const placeholder =
            card.querySelector(".project-placeholder");

        if (!placeholder) return;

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


    function setEmptyProject(card, message) {

        card.classList.add("is-empty");

        setPlaceholder(card, message);

        const playButton =
            card.querySelector(".play-button");

        if (playButton) {

            playButton.disabled = true;

        }

    }


    /* =====================================
       15. CREATE LOCAL VIDEO
    ===================================== */

    function createLocalVideo(source, title, card) {

        const video = document.createElement("video");

        video.controls = false;
        video.autoplay = false;

        video.muted = true;
        video.defaultMuted = true;

        video.loop = false;
        video.playsInline = true;

        video.preload = "metadata";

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


        /* Show video when its first frame is ready */

        video.addEventListener("loadeddata", () => {

            if (!card.contains(video)) return;

            card.classList.add("has-preview");

        });


        /* Handle unavailable local videos */

        video.addEventListener("error", () => {

            if (!card.contains(video)) return;

            handleLocalVideoError(card);

        });


        /*
           Request a first frame near the beginning
           when metadata alone has not supplied one.
        */

        video.addEventListener(
            "loadedmetadata",
            () => {

                if (!card.contains(video)) return;

                if (
                    !card.classList.contains("is-playing") &&
                    activePreview !== card &&
                    video.readyState < 2 &&
                    video.duration > 0
                ) {

                    try {

                        video.currentTime = Math.min(
                            0.1,
                            video.duration / 2
                        );

                    } catch {

                        // Browser may restrict seeking.

                    }

                }

            },
            { once: true }
        );


        video.src = source.src;

        return video;

    }


    /* =====================================
       16. CREATE EMBEDDED PLAYER
    ===================================== */

    function createIframe(source, title, preview = false) {

        const iframe =
            document.createElement("iframe");

        iframe.src =
            preview ? source.preview : source.src;

        iframe.title =
            preview ? `${title} preview` : title;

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

            iframe.setAttribute(
                "inert",
                ""
            );

        }

        return iframe;

    }


    /* =====================================
       17. CREATE PROJECT PREVIEW
    ===================================== */

    function createPreview(card) {

        if (!card || !isProjectVisible(card)) return null;

        if (card.classList.contains("is-playing")) {

            return null;

        }


        const existingPreview =
            card.querySelector(".project-preview");

        if (existingPreview) {

            return existingPreview;

        }


        const config =
            projectSources.get(card);

        const source = config?.source;

        if (!source) return null;

        if (source.type === "external") return null;


        const preview =
            document.createElement("div");

        preview.className = "project-preview";

        preview.setAttribute("aria-hidden", "true");


        /* =================================
           LOCAL VIDEO PREVIEW
        ================================= */

        if (source.type === "local") {

            const video = createLocalVideo(

                source,

                config.title,

                card

            );

            video.tabIndex = -1;

            preview.appendChild(video);

            card.prepend(preview);


            if (video.readyState >= 2) {

                card.classList.add("has-preview");

            }

        }


        /* =================================
           SOCIAL PLATFORM PREVIEW
        ================================= */

        else if (source.preview) {

            const iframe = createIframe(

                source,

                config.title,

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
       18. REMOVE PROJECT PREVIEW
    ===================================== */

    function removePreview(card) {

        const preview =
            card.querySelector(".project-preview");

        if (!preview) return;


        const video =
            preview.querySelector("video");

        if (video) {

            video.pause();

            preview.remove();

            video.removeAttribute("src");

            video.load();

        } else {

            preview.remove();

        }

        card.classList.remove("has-preview");

    }


    function removeEmbeddedPreview(card) {

        const preview =
            card.querySelector(".project-preview");

        if (preview?.querySelector("iframe")) {

            removePreview(card);

        }

    }


    /* =====================================
       19. STOP HOVER PREVIEW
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
       20. HOVER TO PLAY
    ===================================== */

    function startPreview(card) {

        if (!hoverPreference.matches) return;

        if (motionPreference.matches) return;

        if (document.hidden) return;

        if (activeProject) return;

        if (!isProjectVisible(card)) return;

        if (card.classList.contains("is-empty")) return;

        if (card.classList.contains("is-playing")) return;


        const config =
            projectSources.get(card);


        /*
           Hover to Play is only available
           for direct video files.
        */

        if (config?.source?.type !== "local") {

            return;

        }


        const preview = createPreview(card);

        const video =
            preview?.querySelector("video");

        if (!video) return;


        stopActivePreview();

        pauseShowreel();


        activePreview = card;

        card.classList.add("is-previewing");


        video.muted = true;

        video.controls = false;

        video.loop = true;


        video.play().catch(() => {

            if (activePreview === card) {

                stopPreview(card);

                playShowreel();

            }

        });

    }


    /* =====================================
       21. HANDLE LOCAL VIDEO ERROR
    ===================================== */

    function handleLocalVideoError(card) {

        const config =
            projectSources.get(card);

        if (!config) return;


        const wasPlaying =
            activeProject === card;


        stopPreview(card);

        removePreview(card);


        const player =
            card.querySelector(".inline-player");

        const video =
            player?.querySelector("video");

        if (video) {

            video.pause();

        }


        player?.remove();

        card.classList.remove("has-preview");


        /*
           If the local file fails, use the
           original social publication instead.
        */

        if (
            config.linkSource &&
            config.linkSource.type !== "local"
        ) {

            config.source = config.linkSource;


            if (wasPlaying) {

                card.querySelector(
                    ".reset-video-button"
                )?.remove();

                card.classList.remove("is-playing");

                activeProject = null;

                playProject(card);

            } else {

                setPlaceholder(
                    card,
                    "Loading original video..."
                );

                createPreview(card);

                playShowreel();

            }

            return;

        }


        /* No alternative source available */

        config.source = null;

        if (wasPlaying) {

            showVideoError(

                card,

                "This video could not be loaded.",

                config.originalURL?.href

            );

        } else {

            setEmptyProject(
                card,
                "Video unavailable"
            );

            playShowreel();

        }

    }


    /* =====================================
       22. RESET PROJECT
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


        /* Return the MP4 to its preview */

        if (video) {

            video.pause();

            video.muted = true;

            video.controls = false;

            video.loop = false;

            video.tabIndex = -1;


            try {

                video.currentTime = 0;

            } catch {

                // Video metadata may not be ready.

            }


            let preview =
                card.querySelector(".project-preview");


            if (!preview) {

                preview =
                    document.createElement("div");

                preview.className = "project-preview";

                preview.setAttribute(
                    "aria-hidden",
                    "true"
                );

                card.prepend(preview);

            }


            preview.appendChild(video);

            card.classList.toggle(
                "has-preview",
                video.readyState >= 2
            );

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


        const config =
            projectSources.get(card);


        if (!config?.source) {

            setEmptyProject(
                card,
                "Video unavailable"
            );

        } else if (
            restorePreview &&
            isProjectVisible(card)
        ) {

            createPreview(card);

        } else if (
            !restorePreview &&
            config.source.type !== "local"
        ) {

            removeEmbeddedPreview(card);

            setPlaceholder(
                card,
                "Play video"
            );

        }


        /* Restore keyboard focus */

        if (restoreFocus) {

            const focusTarget = config?.source

                ? card.querySelector(".play-button")

                : card.closest(".project-card")
                    ?.querySelector(".inline-video-link");

            focusTarget?.focus({
                preventScroll: true
            });

        }


        /* Notify GSAP */

        emitEvent(

            "portfolio:video-reset",

            { card }

        );

    }


    function stopActiveProject(
        restorePreview = true
    ) {

        if (activeProject) {

            resetProject(

                activeProject,

                false,

                restorePreview

            );

        }

    }


    /* =====================================
       23. RESET VIDEO BUTTON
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
       24. VIDEO ERROR / EXTERNAL SOURCE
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

        errorBox.setAttribute(
            "role",
            "status"
        );


        const text =
            document.createElement("p");

        text.textContent = message;

        errorBox.appendChild(text);


        if (url) {

            const externalURL = safeURL(url);

            if (externalURL) {

                const platformName = getPlatformLabel(
                    getPlatform(externalURL)
                );

                const label = platformName

                    ? `View on ${platformName} ↗`

                    : "View original video ↗";


                errorBox.appendChild(

                    createExternalLink(

                        externalURL.href,

                        label

                    )

                );

            }

        }


        card.appendChild(errorBox);

    }


    /* =====================================
       25. PLAY PROJECT INLINE
    ===================================== */

    function playProject(card) {

        if (!card) return;

        if (card.classList.contains("is-playing")) return;

        if (card.classList.contains("is-empty")) return;

        if (!isProjectVisible(card)) return;


        const config =
            projectSources.get(card);

        const source =
            config?.source;

        if (!source) return;


        /* Stop previous playback */

        stopActivePreview();

        stopActiveProject(false);

        pauseShowreel();


        /* Create the active player */

        const player =
            document.createElement("div");

        player.className = "inline-player";

        let localVideo = null;


        /* =================================
           LOCAL MP4 / WEBM
        ================================= */

        if (source.type === "local") {

            const preview = createPreview(card);


            /*
               Reuse the existing video element.
               Avoid loading a second video.
            */

            localVideo =
                preview?.querySelector("video");

            if (!localVideo) {

                localVideo = createLocalVideo(

                    source,

                    config.title,

                    card

                );

            }


            localVideo.pause();

            localVideo.controls = true;

            localVideo.loop = false;

            localVideo.muted = false;

            localVideo.removeAttribute("tabindex");


            /* Start the full video from the beginning */

            try {

                localVideo.currentTime = 0;

            } catch {

                // Metadata may not be available yet.

            }


            player.appendChild(localVideo);

            preview?.remove();

        }


        /* =================================
           INSTAGRAM / YOUTUBE / VIMEO
        ================================= */

        else if (source.src && source.preview) {

            removeEmbeddedPreview(card);

            const iframe = createIframe(

                source,

                config.title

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


        /* External platforms without an embed */

        if (source.type === "external") {

            showVideoError(

                card,

                "Watch this video on its original platform.",

                config.originalURL?.href ||
                source.original

            );

        } else {

            card.appendChild(player);

        }


        card.appendChild(resetButton);


        /* Start the local video with sound */

        if (localVideo) {

            localVideo.play().catch(() => {

                /*
                   Native controls remain available
                   if playback is blocked.
                */

            });

        }


        /* Notify animations.js */

        emitEvent(

            "portfolio:video-play",

            {

                card,

                player,

                source

            }

        );


        resetButton.focus({

            preventScroll: true

        });

    }


    /* =====================================
       26. INITIALIZE PROJECT CARDS
    ===================================== */

    projectCards.forEach(card => {

        const config =
            getProjectConfig(card);

        projectSources.set(card, config);


        /* Metrics and links are independent */

        addProjectMetrics(card, config);

        addOriginalLink(card, config);


        /* Empty projects */

        if (!config.source) {

            const hasValue =

                (card.dataset.video || "").trim() ||

                (card.dataset.link || "").trim();


            setEmptyProject(

                card,

                hasValue
                    ? "Video unavailable"
                    : "Coming soon"

            );

            return;

        }


        /* Initial placeholder */

        if (config.source.type === "external") {

            const platformName =
                getPlatformLabel(config.platform);

            setPlaceholder(

                card,

                platformName
                    ? `View on ${platformName}`
                    : "View original video"

            );

        } else {

            setPlaceholder(

                card,

                "Loading video..."

            );

        }


        /* Hover interaction */

        card.addEventListener("mouseenter", () => {

            startPreview(card);

        });


        card.addEventListener("mouseleave", () => {

            stopPreview(card);

            playShowreel();

        });


        /* Click / Mobile tap / Keyboard */

        card.addEventListener("click", event => {

            if (
                card.classList.contains("is-playing")
            ) return;


            if (
                event.target.closest(
                    "a, .reset-video-button"
                )
            ) return;


            playProject(card);

        });

    });


    /* =====================================
       27. LAZY LOADING
    ===================================== */

    if ("IntersectionObserver" in window) {

        previewObserver =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        const card = entry.target;

                        if (!entry.isIntersecting) return;

                        if (document.hidden) return;

                        if (!isProjectVisible(card)) return;

                        createPreview(card);

                    });

                },
                {
                    rootMargin: "200px 0px",

                    threshold: 0
                }
            );

    }


    function loadVisibleProjects() {

        if (document.hidden) return;


        projectCards.forEach(card => {

            if (!isProjectVisible(card)) return;

            if (card.classList.contains("is-empty")) return;


            if (previewObserver) {

                previewObserver.unobserve(card);

                previewObserver.observe(card);

            } else {

                createPreview(card);

            }

        });

    }


    /* =====================================
       28. CATEGORY FILTERS
    ===================================== */

    function filterProjects(category, animate = true) {

        const validCategory =

            category === "all" ||

            Array.from(projectGroups).some(group => {

                return group.dataset.category === category;

            });


        if (!validCategory) return;


        /* Stop active playback */

        stopActivePreview();

        stopActiveProject(false);


        currentFilter = category;


        /* Update selected filter */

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


        /* Show or hide project groups */

        projectGroups.forEach(group => {

            const isVisible =

                category === "all" ||

                group.dataset.category === category;

            group.hidden = !isVisible;


            if (!isVisible) {

                group.querySelectorAll(".project-media")
                    .forEach(card => {

                        stopPreview(card);

                        previewObserver?.unobserve(card);

                        removePreview(card);

                        const config =
                            projectSources.get(card);

                        if (
                            config?.source &&
                            config.source.type !== "external"
                        ) {

                            setPlaceholder(
                                card,
                                "Loading video..."
                            );

                        }

                    });

            }

        });


        const visibleGroups =
            Array.from(projectGroups).filter(group => {

                return !group.hidden;

            });


        /* Load the new category */

        loadVisibleProjects();


        /* Notify GSAP */

        if (animate) {

            emitEvent(

                "portfolio:filter-change",

                {

                    category: currentFilter,

                    groups: visibleGroups

                }

            );

        }


        playShowreel();

    }


    /* =====================================
       29. FILTER BUTTON EVENTS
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

    } else {

        loadVisibleProjects();

    }


    /* =====================================
       30. STOP VIDEOS OUTSIDE VIEWPORT
    ===================================== */

    if ("IntersectionObserver" in window) {

        const projectObserver =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        const card = entry.target;


                        if (entry.isIntersecting) {

                            if (
                                !document.hidden &&
                                isProjectVisible(card)
                            ) {

                                createPreview(card);

                            }

                            return;

                        }


                        /* Stop hover playback */

                        if (activePreview === card) {

                            stopPreview(card);

                        }


                        /* Stop active video */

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
       31. BROWSER TAB VISIBILITY
    ===================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                pauseShowreel();

                stopActivePreview();

                stopActiveProject(false);


                /* Stop external embedded previews */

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
       32. REDUCED MOTION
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
       33. HOVER PREFERENCE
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
       34. KEYBOARD CONTROLS
    ===================================== */

    document.addEventListener("keydown", event => {

        if (event.key !== "Escape") return;


        /* Close active project */

        if (activeProject) {

            resetProject(activeProject, true);

            playShowreel();

            return;

        }


        /* Stop hover preview */

        if (activePreview) {

            stopActivePreview();

            playShowreel();

            return;

        }


        /* Close mobile menu */

        if (navLinks?.classList.contains("active")) {

            setMenu(false);

            menuToggle?.focus();

        }

    });


    /* =====================================
       35. LUCIDE ICONS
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
       36. CURRENT YEAR
    ===================================== */

    const currentYear =
        document.getElementById("current-year");

    if (currentYear) {

        currentYear.textContent =
            new Date().getFullYear();

    }


    /* =====================================
       37. INITIALIZATION COMPLETE
    ===================================== */

    console.log(

        "Portfolio initialized successfully.",

        "Hybrid video gallery enabled."

    );

});
