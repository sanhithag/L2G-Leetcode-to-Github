let extractedCode = "";
let currentUrl = location.href;

/*
 * Inject pageScript.js
 */
function injectPageScript() {

    try {

        const script =
            document.createElement(
                "script"
            );

        script.src =
            chrome.runtime.getURL(
                "pageScript.js"
            );

        (
            document.head ||
            document.documentElement
        ).appendChild(
            script
        );

        script.onload = () => {
            script.remove();
        };

    }
    catch (err) {

        console.log(
            "Extension context invalidated. Refresh page."
        );

    }
}

/*
 * Language Detection
 */
function getCurrentLanguage() {

    const languages = [

        "Python3",
        "Python",
        "Java",
        "C++",
        "C",
        "JavaScript",
        "TypeScript",
        "Go",
        "Rust",
        "C#",
        "Kotlin",
        "Swift",
        "PHP",
        "Ruby",
        "Scala"

    ];

    const languageElement =
        Array.from(
            document.querySelectorAll(
                "button"
            )
        ).find(
            el =>
                languages.includes(
                    el.textContent.trim()
                )
        );

    return (
        languageElement
            ?.textContent
            .trim()
        || "Unknown"
    );
}

function getLanguageExtension(
    language
) {

    const map = {

        "Python3": ".py",
        "Python": ".py",

        "Java": ".java",

        "C++": ".cpp",
        "C": ".c",

        "JavaScript": ".js",
        "TypeScript": ".ts",

        "Go": ".go",

        "Rust": ".rs",

        "C#": ".cs",

        "Kotlin": ".kt",

        "Swift": ".swift",

        "PHP": ".php",

        "Ruby": ".rb",

        "Scala": ".scala"

    };

    return map[language] || ".txt";
}

/*
 * Save problem info
 */
function saveProblemData() {

    const titleElement =
        document.querySelector(
            ".text-title-large.font-semibold.text-text-primary"
        );

    if (!titleElement) {
        return;
    }

    const difficultyElement =
        Array.from(
            document.querySelectorAll("*")
        ).find(
            el =>
                typeof el.className === "string" &&
                el.className.includes(
                    "text-difficulty-"
                )
        );

    if (!difficultyElement) {
        return;
    }

    const difficulty =
        difficultyElement
            .textContent
            .trim();

    const rawTitle =
        titleElement
            .innerText
            .trim();

    const match =
        rawTitle.match(
            /^(\d+)\.\s*(.*)$/
        );

    let number = "";
    let title = rawTitle;

    if (match) {

        number = match[1];
        title = match[2];

    }

    const language =
        getCurrentLanguage();

    const extension =
        getLanguageExtension(
            language
        );

    const cleanTitle =
    title
        .replace(
            /[^a-zA-Z0-9]/g,
            "_"
        )
        .replace(
            /_+/g,
            "_"
        )
        .replace(
            /^_|_$/g,
            ""
        );

    const filename =
        number.padStart(4, "0")
        + "_"
        + cleanTitle
        + extension;

    const problemData = {

        number,
        title,
        rawTitle,
        difficulty,
        language,
        filename,
        code:
            extractedCode

    };

    chrome.storage.local.set({
        problemData
    });

    console.log(
        "PROBLEM SAVED:",
        problemData
    );
}

/*
 * Receive code
 */
window.addEventListener(
    "message",
    (event) => {

        if (
            event.source !== window
        ) {
            return;
        }

        if (
            !event.data ||
            event.data.type !==
            "LEETCODE_CODE"
        ) {
            return;
        }

        extractedCode =
            event.data.code || "";

        console.log(
            "CODE RECEIVED:",
            extractedCode.length
        );

        setTimeout(
            saveProblemData,
            500
        );
    }
);

/*
 * Detect URL changes
 */
setInterval(() => {

    if (
        location.href !== currentUrl
    ) {

        currentUrl =
            location.href;

        extractedCode = "";

        console.log(
            "NEW PROBLEM:",
            currentUrl
        );

        setTimeout(() => {

    injectPageScript();

    setTimeout(
        saveProblemData,
        1000
        );

}, 2000);
    }

}, 500);

/*
 * Initial page load
 */
injectPageScript();
setTimeout(
    saveProblemData,
    3000
);