/* ==========================================================
   SCROLL ANIMATION
========================================================== */

import { sceneRefs } from "./three-background.js";

const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================
   WAIT UNTIL MODEL IS READY
========================================================== */

function waitForScene() {

    if (
        sceneRefs.camera &&
        sceneRefs.torusGroup
    ) {

        initScroll();

        return;

    }

    requestAnimationFrame(waitForScene);

}

waitForScene();

/* ==========================================================
   SCROLL
========================================================== */

function initScroll() {

    const hero = sceneRefs.torusGroup;
    const camera = sceneRefs.camera;

    /* -------------------------------------------------- */
    /* SERVICES */
    /* -------------------------------------------------- */

    gsap.timeline({

        scrollTrigger:{

            trigger:"#services",

            start:"top bottom",

            end:"bottom center",

            scrub:1.2

        }

    })

    .to(hero.position,{

        x:-0.4,
        y:0.3,
        z:0,

        ease:"none"

    },0)

    .to(hero.rotation,{

        y:Math.PI*0.25,

        ease:"none"

    },0)

    .to(hero.scale,{

        x:1.05,
        y:1.05,
        z:1.05

    },0);

    /* -------------------------------------------------- */
    /* WORK */
    /* -------------------------------------------------- */

    gsap.timeline({

        scrollTrigger:{

            trigger:"#work",

            start:"top bottom",

            end:"bottom center",

            scrub:1.3

        }

    })

    .to(hero.position,{

        x:-1.5,
        y:-0.5,

        ease:"none"

    },0)

    .to(hero.rotation,{

        y:Math.PI,

        ease:"none"

    },0)

    .to(hero.scale,{

        x:1.4,
        y:1.4,
        z:1.4

    },0)

    .to(camera.position,{

        z:6.2,

        ease:"none"

    },0);

    /* -------------------------------------------------- */
    /* EXPERIENCE */
    /* -------------------------------------------------- */

    gsap.timeline({

        scrollTrigger:{

            trigger:"#experience",

            start:"top bottom",

            end:"bottom center",

            scrub:1.2

        }

    })

    .to(hero.position,{

        x:1.2,
        y:-0.6,

        ease:"none"

    },0)

    .to(hero.rotation,{

        y:Math.PI*1.8,

        ease:"none"

    },0)

    .to(hero.scale,{

        x:1.2,
        y:1.2,
        z:1.2

    },0);

    /* -------------------------------------------------- */
    /* ABOUT */
    /* -------------------------------------------------- */

    gsap.timeline({

        scrollTrigger:{

            trigger:"#about",

            start:"top bottom",

            end:"bottom center",

            scrub:1.2

        }

    })

    .to(hero.position,{

        x:1.8,
        y:0.2,

        ease:"none"

    },0)

    .to(hero.rotation,{

        y:Math.PI*2.5,

        ease:"none"

    },0)

    .to(hero.scale,{

        x:0.95,
        y:0.95,
        z:0.95

    },0)

    .to(camera.position,{

        z:7,

        ease:"none"

    },0);

    /* -------------------------------------------------- */
    /* CONTACT */
    /* -------------------------------------------------- */

    gsap.timeline({

        scrollTrigger:{

            trigger:"#contact",

            start:"top bottom",

            end:"bottom center",

            scrub:1.2

        }

    })

    .to(hero.position,{

        x:0,
        y:0,
        z:0,

        ease:"none"

    },0)

    .to(hero.rotation,{

        y:Math.PI*3,

        ease:"none"

    },0)

    .to(hero.scale,{

        x:1,
        y:1,
        z:1

    },0)

    .to(camera.position,{

        z:7,

        ease:"none"

    },0);

    ScrollTrigger.refresh();

}