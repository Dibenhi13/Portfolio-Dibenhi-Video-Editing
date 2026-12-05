
/* =========================================
   DIBENHI GARZA — PORTFOLIO
   GSAP & ScrollTrigger Animations
   Minimal Cinematic Motion
   Hover to Play & Inline Video Gallery
========================================= */

document.addEventListener("DOMContentLoaded", () => {


    /* =====================================
       01. GSAP INITIALIZATION
    ===================================== */

    if (!window.gsap || !window.ScrollTrigger) {

        console.warn(
            "GSAP or ScrollTrigger could not be loaded."
        );

        return;

    }

    gsap.registerPlugin(ScrollTrigger);


    /* =====================================
       02. ACCESSIBILITY & STATE
    ===================================== */

    const motionPreference = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const media = gsap.matchMedia();

    let galleryContext = null;
    let refreshFrame = null;


    /* =====================================
       03. HELPER FUNCTIONS
    ===================================== */

    function refreshScrollTrigger() {

        if (refreshFrame !== null) {

            cancelAnimationFrame(refreshFrame);

        }

        refreshFrame = requestAnimationFrame(() => {

            ScrollTrigger.refresh();

            refreshFrame = null;

        });

    }


    function clearGalleryAnimations() {

        if (galleryContext) {

            galleryContext.revert();

            galleryContext = null;

        }

    }


    function getVisibleGroups() {

        return gsap.utils
            .toArray(".project-group")
            .filter(group => !group.hidden);

    }


    function isVisible(element) {

        if (!element || !element.isConnected) {

            return false;

        }

        if (element.closest("[hidden]")) {

            return false;

        }

        return element.getClientRects().length > 0;

    }


    function isInViewport(element) {

        if (!isVisible(element)) return false;

        const rect =
            element.getBoundingClientRect();

        return (
            rect.bottom > 0 &&
            rect.top < window.innerHeight
        );

    }


    /* =====================================
       04. REUSABLE FADE ANIMATION
    ===================================== */

    function fadeElement(element, duration = 0.25) {

        if (motionPreference.matches) return;

        if (!isInViewport(element)) return;


        gsap.killTweensOf(element, "opacity");


        gsap.fromTo(

            element,

            {
                opacity: 0
            },

            {
                opacity: 1,

                duration: duration,

                ease: "power1.out",

                overwrite: "auto",

                clearProps: "opacity"
            }

        );

    }


    /* =====================================
       05. PROJECT GALLERY ANIMATIONS
    ===================================== */

    function animateGallery(instant = false) {

        clearGalleryAnimations();


        if (motionPreference.matches) {

            refreshScrollTrigger();

            return;

        }


        const visibleGroups =
            getVisibleGroups();


        galleryContext = gsap.context(() => {

            visibleGroups.forEach(group => {

                const cards = Array.from(
                    group.querySelectorAll(".project-card")
                );

                if (!cards.length) return;


                /* =================================
                   CATEGORY TRANSITION
                ================================= */

                const visibleCards = instant
                    ? cards.filter(isInViewport)
                    : [];


                if (visibleCards.length) {

                    gsap.fromTo(

                        visibleCards,

                        {
                            opacity: 0,

                            y: 12
                        },

                        {
                            opacity: 1,

                            y: 0,

                            duration: 0.45,

                            stagger: 0.055,

                            ease: "power2.out",

                            overwrite: "auto",

                            clearProps: "opacity,transform"
                        }

                    );

                }


                /* =================================
                   SCROLL REVEAL
                ================================= */

                cards.forEach(card => {

                    /*
                       Cards already animated during a
                       category change do not need
                       another entrance animation.
                    */

                    if (visibleCards.includes(card)) {

                        return;

                    }


                    /*
                       Avoid animating cards that are
                       already above the viewport.
                    */

                    if (
                        card.getBoundingClientRect().bottom <= 0
                    ) {

                        return;

                    }


                    gsap.from(card, {

                        opacity: 0,

                        y: 18,

                        duration: 0.6,

                        ease: "power2.out",

                        immediateRender: false,

                        clearProps: "opacity,transform",

                        scrollTrigger: {

                            trigger: card,

                            start: "top 96%",

                            once: true

                        }

                    });

                });

            });

        });

        refreshScrollTrigger();

    }


    /* =====================================
       06. MAIN RESPONSIVE ANIMATIONS
    ===================================== */

    media.add(

        "(prefers-reduced-motion: no-preference)",

        () => {


            /* =================================
               07. HERO ENTRANCE
            ================================= */

            const heroTimeline = gsap.timeline({

                defaults: {

                    ease: "power3.out"

                }

            });


            heroTimeline


                /* Fullscreen background video */

                .from(".hero-background", {

                    opacity: 0,

                    duration: 1,

                    clearProps: "opacity"

                })


                /* Navigation */

                .from(".navbar", {

                    opacity: 0,

                    duration: 0.6,

                    clearProps: "opacity"

                }, "-=0.8")


                /* Introduction */

                .from(".hero-name", {

                    opacity: 0,

                    y: 10,

                    duration: 0.55,

                    clearProps: "opacity,transform"

                }, "-=0.4")


                /* VIDEO EDITOR heading */

                .from(".hero-title .title-line", {

                    opacity: 0,

                    y: 25,

                    duration: 0.8,

                    stagger: 0.1,

                    clearProps: "opacity,transform"

                }, "-=0.35")


                /* Description */

                .from(".hero-description", {

                    opacity: 0,

                    y: 12,

                    duration: 0.55,

                    clearProps: "opacity,transform"

                }, "-=0.4")


                /* Explore my work link */

                .from(".hero-links", {

                    opacity: 0,

                    y: 8,

                    duration: 0.5,

                    clearProps: "opacity,transform"

                }, "-=0.35")


                /* Availability & video controls */

                .from(".hero-footer", {

                    opacity: 0,

                    duration: 0.6,

                    clearProps: "opacity"

                }, "-=0.3");


            /* =================================
               08. GENERAL SECTION REVEALS
            ================================= */

            const revealElements =
                gsap.utils.toArray(".reveal");


            revealElements.forEach(element => {


                /* Avoid duplicate animations */

                if (

                    element.closest(".hero") ||

                    element.closest(".project-group") ||

                    element.closest(".services-grid") ||

                    element.closest(".featured-platforms") ||

                    element.closest(".tools-container")

                ) {

                    return;

                }


                gsap.from(element, {

                    opacity: 0,

                    y: 18,

                    duration: 0.65,

                    ease: "power2.out",

                    immediateRender: false,

                    clearProps: "opacity,transform",

                    scrollTrigger: {

                        trigger: element,

                        start: "top 95%",

                        once: true

                    }

                });

            });


            /* =================================
               09. SECTION METADATA
            ================================= */

            gsap.utils
                .toArray(".section-meta")
                .forEach(meta => {

                    gsap.from(meta, {

                        opacity: 0,

                        duration: 0.45,

                        ease: "power1.out",

                        immediateRender: false,

                        clearProps: "opacity",

                        scrollTrigger: {

                            trigger: meta,

                            start: "top 98%",

                            once: true

                        }

                    });

                });


            /* =================================
               10. WORK FILTER BUTTONS
            ================================= */

            const workFilters =
                document.querySelector(".work-filters");


            if (workFilters) {

                const buttons =
                    workFilters.querySelectorAll(
                        ".filter-button"
                    );


                gsap.from(buttons, {

                    opacity: 0,

                    y: 8,

                    duration: 0.45,

                    stagger: 0.055,

                    ease: "power2.out",

                    immediateRender: false,

                    clearProps: "opacity,transform",

                    scrollTrigger: {

                        trigger: workFilters,

                        start: "top 95%",

                        once: true

                    }

                });

            }


            /* =================================
               11. INITIAL PROJECT GALLERY
            ================================= */

            animateGallery();


            /* =================================
               12. FEATURED PLATFORM LOGOS
            ================================= */

            const featuredPlatforms =
                document.querySelector(
                    ".featured-platforms"
                );


            if (featuredPlatforms) {

                const platformLogos =
                    featuredPlatforms.querySelectorAll(
                        ".platform-logo"
                    );


                gsap.from(platformLogos, {

                    opacity: 0,

                    y: 18,

                    duration: 0.65,

                    stagger: 0.12,

                    ease: "power2.out",

                    immediateRender: false,

                    clearProps: "opacity,transform",

                    scrollTrigger: {

                        trigger: featuredPlatforms,

                        start: "top 92%",

                        once: true

                    }

                });

            }


            /* =================================
               13. WHAT I DO — SERVICE CARDS
            ================================= */

            const servicesGrid =
                document.querySelector(".services-grid");


            if (servicesGrid) {

                const serviceCards =
                    servicesGrid.querySelectorAll(
                        ".service-card"
                    );


                gsap.from(serviceCards, {

                    opacity: 0,

                    y: 20,

                    duration: 0.65,

                    stagger: 0.09,

                    ease: "power2.out",

                    immediateRender: false,

                    clearProps: "opacity,transform",

                    scrollTrigger: {

                        trigger: servicesGrid,

                        start: "top 92%",

                        once: true

                    }

                });

            }


            /* =================================
               14. MY TOOLKIT
            ================================= */

            const toolsContainer =
                document.querySelector(
                    ".tools-container"
                );


            if (toolsContainer) {

                const toolkitTitle =
                    toolsContainer.querySelector("h3");

                const tools =
                    toolsContainer.querySelectorAll(".tool");


                const toolsTimeline = gsap.timeline({

                    scrollTrigger: {

                        trigger: toolsContainer,

                        start: "top 92%",

                        once: true

                    }

                });


                if (toolkitTitle) {

                    toolsTimeline.from(toolkitTitle, {

                        opacity: 0,

                        y: 10,

                        duration: 0.45,

                        ease: "power2.out",

                        immediateRender: false,

                        clearProps: "opacity,transform"

                    });

                }


                if (tools.length) {

                    toolsTimeline.from(tools, {

                        opacity: 0,

                        y: 10,

                        duration: 0.45,

                        stagger: 0.07,

                        ease: "power2.out",

                        immediateRender: false,

                        clearProps: "opacity,transform"

                    }, "-=0.15");

                }

            }


            /* =================================
               15. SOCIAL LINKS
            ================================= */

            const socialLinks =
                document.querySelector(".social-links");


            if (socialLinks) {

                gsap.from(

                    socialLinks.querySelectorAll("a"),

                    {

                        opacity: 0,

                        y: 8,

                        duration: 0.45,

                        stagger: 0.07,

                        ease: "power2.out",

                        immediateRender: false,

                        clearProps: "opacity,transform",

                        scrollTrigger: {

                            trigger: socialLinks,

                            start: "top 96%",

                            once: true

                        }

                    }

                );

            }


            /* =================================
               CLEANUP
            ================================= */

            return () => {

                clearGalleryAnimations();

            };

        }

    );


    /* =====================================
       16. CATEGORY FILTER TRANSITION
    ===================================== */

    document.addEventListener(

        "portfolio:filter-change",

        () => {

            /*
               main.js handles category visibility.
               animations.js handles the transition.
            */

            animateGallery(true);

        }

    );


    /* =====================================
       17. INLINE VIDEO TRANSITION
    ===================================== */

    document.addEventListener(

        "portfolio:video-play",

        event => {

            const {
                card,
                player
            } = event.detail || {};


            if (!card) return;


            if (motionPreference.matches) {

                refreshScrollTrigger();

                return;

            }


            /* Fade in the active video player */

            if (player && card.contains(player)) {

                fadeElement(player, 0.22);

            }


            /* Error message for unavailable videos */

            const errorBox =
                card.querySelector(".video-error");

            if (errorBox) {

                fadeElement(errorBox, 0.22);

            }


            /* Close video button */

            const resetButton =
                card.querySelector(".reset-video-button");

            if (resetButton) {

                fadeElement(resetButton, 0.25);

            }

            refreshScrollTrigger();

        }

    );


    /* =====================================
       18. RETURN TO VIDEO PREVIEW
    ===================================== */

    document.addEventListener(

        "portfolio:video-reset",

        event => {

            const { card } = event.detail || {};

            if (!card) return;


            if (motionPreference.matches) {

                refreshScrollTrigger();

                return;

            }


            /*
               No thumbnails are used anymore.
               Restore the actual video preview.
            */

            const preview =
                card.querySelector(".project-preview");


            const placeholder =
                card.querySelector(".project-placeholder");


            const playButton =
                card.querySelector(".play-button");


            /* Restore video preview */

            if (
                preview &&
                card.classList.contains("has-preview")
            ) {

                fadeElement(preview, 0.25);

            }


            /* Loading or unavailable state */

            else if (placeholder) {

                fadeElement(placeholder, 0.25);

            }


            /* Restore small play button */

            if (playButton) {

                fadeElement(playButton, 0.2);

            }


            refreshScrollTrigger();

        }

    );


    /* =====================================
       19. REDUCED MOTION CHANGES
    ===================================== */

    motionPreference.addEventListener(

        "change",

        event => {

            if (event.matches) {

                clearGalleryAnimations();


                const animatedPlayers =
                    document.querySelectorAll(

                        ".project-preview, " +

                        ".project-placeholder, " +

                        ".inline-player, " +

                        ".reset-video-button, " +

                        ".play-button, " +

                        ".video-error"

                    );


                gsap.killTweensOf(animatedPlayers);


                gsap.set(animatedPlayers, {

                    clearProps: "opacity"

                });

            }


            refreshScrollTrigger();

        }

    );


    /* =====================================
       20. REFRESH AFTER PAGE LOAD
    ===================================== */

    window.addEventListener(

        "load",

        refreshScrollTrigger,

        {
            once: true
        }

    );


    /* =====================================
       21. GOOGLE FONTS
    ===================================== */

    if (document.fonts) {

        document.fonts.ready.then(() => {

            refreshScrollTrigger();

        });

    }


    /* =====================================
       22. IMAGE LOADING
    ===================================== */

    /*
       Images are still used for the profile
       photograph and featured platform logos.
    */

    document.querySelectorAll("img").forEach(image => {

        if (!image.complete) {

            image.addEventListener(

                "load",

                refreshScrollTrigger,

                {
                    once: true
                }

            );

            image.addEventListener(

                "error",

                refreshScrollTrigger,

                {
                    once: true
                }

            );

        }

    });


    /* =====================================
       23. DYNAMIC VIDEO LOADING
    ===================================== */

    /*
       Event delegation for dynamically
       generated video elements.
    */

    document.addEventListener(

        "loadedmetadata",

        event => {

            const video = event.target;


            if (
                video instanceof HTMLVideoElement &&
                video.closest(".project-media")
            ) {

                refreshScrollTrigger();

            }

        },

        true

    );


    /* =====================================
       24. KEYBOARD ACCESSIBILITY
    ===================================== */

    document.addEventListener(

        "focusin",

        event => {

            const element = event.target;


            const card =
                element.closest(".project-card");


            if (!card) return;


            /*
               Make sure keyboard users can see
               the focused project.
            */

            if (
                Number(gsap.getProperty(card, "opacity")) < 1
            ) {

                gsap.killTweensOf(card);

                gsap.set(card, {

                    clearProps: "opacity,transform"

                });

            }

        }

    );


    /* =====================================
       25. INITIAL REFRESH
    ===================================== */

    refreshScrollTrigger();


    console.log(
        "Portfolio animations initialized successfully."
    );

});
